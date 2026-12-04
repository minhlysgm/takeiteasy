/**
 * Logic thuần của `npm run deploy:wait`: hỏi GitHub Deployments API xem Vercel deploy một commit xong chưa.
 * Không đụng mạng / đồng hồ thật — `fetchFn` và `sleep` được truyền vào để test chạy tức thì.
 * Thời gian chờ tính bằng tổng `intervalMs` đã ngủ (không dùng Date.now()).
 */

export type DeployEnv = "production" | "preview";
export type DeployOutcome =
  | { kind: "success"; url: string; environment: string }
  | { kind: "failed"; state: string } // state của GitHub: "failure" | "error"
  | { kind: "timeout" }
  | { kind: "api-error"; status: number; rateLimited: boolean };

export interface WaitOptions {
  repo: string; // "owner/name"
  sha: string;
  env?: DeployEnv; // bỏ trống = nhận môi trường nào cũng được
  token?: string; // có thì gửi header Authorization: Bearer
  fetchFn: typeof fetch;
  sleep: (ms: number) => Promise<void>;
  intervalMs?: number; // mặc định 30_000
  timeoutMs?: number; // mặc định 600_000
}

interface GhDeployment {
  id: number;
  environment: string;
  statuses_url: string;
}
interface GhStatus {
  state: string;
  environment_url?: string;
}

/** "https://github.com/o/n(.git)" hoặc "git@github.com:o/n.git" → "o/n"; không phải GitHub → null. */
export function repoFromRemote(remoteUrl: string): string | null {
  const m = remoteUrl.trim().match(/github\.com[/:]([^/\s]+)\/([^/\s]+?)(?:\.git)?\/?$/);
  return m ? `${m[1]}/${m[2]}` : null;
}

const apiError = (res: Response): DeployOutcome => ({
  kind: "api-error",
  status: res.status,
  rateLimited: (res.status === 403 || res.status === 429) && res.headers.get("x-ratelimit-remaining") === "0",
});

export async function waitForDeploy(opts: WaitOptions): Promise<DeployOutcome> {
  const { repo, sha, env, token, fetchFn, sleep } = opts;
  const intervalMs = opts.intervalMs ?? 30_000;
  const timeoutMs = opts.timeoutMs ?? 600_000;
  const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  let found: GhDeployment | null = null;
  let slept = 0;

  for (;;) {
    if (!found) {
      const res = await fetchFn(`https://api.github.com/repos/${repo}/deployments?sha=${sha}&per_page=10`, { headers });
      if (!res.ok) return apiError(res);
      const list = (await res.json()) as GhDeployment[];
      // Vercel đặt environment là "Production" / "Preview" → so không phân biệt hoa thường
      found = list.find((d) => !env || d.environment.toLowerCase().startsWith(env)) ?? null;
    }

    if (found) {
      const res = await fetchFn(found.statuses_url, { headers });
      if (!res.ok) return apiError(res);
      const statuses = (await res.json()) as GhStatus[]; // mới nhất trước
      const latest = statuses[0];
      if (latest?.state === "failure" || latest?.state === "error") return { kind: "failed", state: latest.state };
      if (latest?.state === "success") {
        const url = latest.environment_url || statuses.find((s) => s.environment_url)?.environment_url;
        if (url) return { kind: "success", url, environment: found.environment };
      }
    }

    if (slept >= timeoutMs) return { kind: "timeout" };
    await sleep(intervalMs);
    slept += intervalMs;
  }
}
