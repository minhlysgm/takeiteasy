/**
 * Logic thuần của `npm run deploy:wait`: hỏi GitHub Deployments API xem Vercel deploy một commit xong chưa.
 * Không đụng mạng / đồng hồ thật — `fetchFn` và `sleep` được truyền vào để test chạy tức thì.
 * Thời gian chờ tính bằng tổng `intervalMs` đã ngủ (không dùng Date.now()).
 */

export type DeployEnv = "production" | "preview";
export type DeployOutcome =
  | { kind: "success"; url: string; environment: string }
  | { kind: "failed"; state: string } // state của GitHub: "failure" | "error"
  | { kind: "timeout"; sawDeployment: boolean } // sawDeployment: có lần nào thấy Vercel tạo deployment cho commit không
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
  let sawDeployment = false;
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
      sawDeployment = true;
      const res = await fetchFn(found.statuses_url, { headers });
      if (!res.ok) return apiError(res);
      const statuses = (await res.json()) as GhStatus[]; // mới nhất trước
      const latest = statuses[0];
      if (latest?.state === "failure" || latest?.state === "error") return { kind: "failed", state: latest.state };
      if (latest?.state === "success") {
        const url = latest.environment_url || statuses.find((s) => s.environment_url)?.environment_url;
        if (url) return { kind: "success", url, environment: found.environment };
      }
      // Deploy mới hơn trong cùng môi trường xong thì GitHub đánh dấu deploy cũ là "inactive" — nhưng nó từng thành công.
      if (latest?.state === "inactive") {
        const ok = statuses.find((s) => s.state === "success" && s.environment_url);
        if (ok?.environment_url) return { kind: "success", url: ok.environment_url, environment: found.environment };
      }
    }

    if (slept >= timeoutMs) return { kind: "timeout", sawDeployment };
    await sleep(intervalMs);
    slept += intervalMs;
  }
}

/** Cái `wait.ts` cần làm: mã thoát + dòng in ra stdout (chỉ khi thành công: URL trần) + dòng in ra stderr. */
export interface OutcomeReport {
  code: number; // 0 xong · 1 deploy hỏng · 2 hết giờ chờ · 3 lỗi hỏi GitHub
  stdout?: string;
  stderr?: string;
}

export function describeOutcome(outcome: DeployOutcome): OutcomeReport {
  switch (outcome.kind) {
    case "success":
      return { code: 0, stdout: outcome.url, stderr: `Deploy xong (${outcome.environment}).` };
    case "failed":
      return { code: 1, stderr: `Vercel báo deploy hỏng (${outcome.state}). Xem log trên Vercel.` };
    case "timeout":
      return {
        code: 2,
        stderr: outcome.sawDeployment
          ? "Chờ 10 phút chưa thấy deploy xong."
          : "Chờ 10 phút không thấy Vercel tạo deployment cho commit này.",
      };
    case "api-error":
      if (outcome.rateLimited) {
        return { code: 3, stderr: "GitHub hết lượt hỏi (60/giờ khi không đăng nhập). Chờ một lúc hoặc đặt GITHUB_TOKEN." };
      }
      if (outcome.status === 404) {
        return { code: 3, stderr: "Không đọc được repo — nếu repo đã chuyển private thì cần GITHUB_TOKEN." };
      }
      return { code: 3, stderr: `GitHub trả lỗi ${outcome.status}.` };
  }
}
