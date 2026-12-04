import { describe, expect, it, vi } from "vitest";
import { repoFromRemote, waitForDeploy } from "../scripts/deploy/deployStatus.ts";

describe("repoFromRemote", () => {
  it("nhận https có và không có .git", () => {
    expect(repoFromRemote("https://github.com/a/b.git")).toBe("a/b");
    expect(repoFromRemote("https://github.com/a/b")).toBe("a/b");
  });
  it("nhận dạng ssh", () => {
    expect(repoFromRemote("git@github.com:a/b.git")).toBe("a/b");
  });
  it("không phải GitHub → null", () => {
    expect(repoFromRemote("https://gitlab.com/a/b.git")).toBeNull();
    expect(repoFromRemote("không phải url")).toBeNull();
  });
});

type Reply = { status?: number; headers?: Record<string, string>; body: unknown };
const json = (r: Reply): Response =>
  new Response(JSON.stringify(r.body), { status: r.status ?? 200, headers: r.headers });

const DEPLOYS = "https://api.github.com/repos/a/b/deployments?sha=abc&per_page=10";
const STATUSES = "https://api.github.com/repos/a/b/deployments/1/statuses";
const dep = (id: number, environment: string) => ({
  id,
  environment,
  statuses_url: `https://api.github.com/repos/a/b/deployments/${id}/statuses`,
});

/** fetch giả: mỗi URL có một hàng đợi câu trả lời; hết hàng thì lặp lại câu cuối. */
function fakeFetch(script: Record<string, Reply[]>) {
  const calls: { url: string; init?: RequestInit }[] = [];
  const queues = Object.fromEntries(Object.entries(script).map(([k, v]) => [k, [...v]]));
  const fn = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    calls.push({ url, init });
    const q = queues[url];
    if (!q) throw new Error(`URL ngoài kịch bản: ${url}`);
    return json(q.length > 1 ? q.shift()! : q[0]);
  });
  return { fn: fn as unknown as typeof fetch, calls };
}

const base = (fetchFn: typeof fetch, sleep = vi.fn(async () => {})) => ({
  repo: "a/b",
  sha: "abc",
  fetchFn,
  sleep,
  intervalMs: 10,
  timeoutMs: 50,
});

describe("waitForDeploy", () => {
  it("status success → { kind: 'success', url } lấy từ environment_url", async () => {
    const { fn } = fakeFetch({
      [DEPLOYS]: [{ body: [dep(1, "Production")] }],
      [STATUSES]: [{ body: [{ state: "success", environment_url: "https://x.vercel.app" }] }],
    });
    expect(await waitForDeploy(base(fn))).toEqual({
      kind: "success",
      url: "https://x.vercel.app",
      environment: "Production",
    });
  });

  it("status failure → { kind: 'failed', state: 'failure' }", async () => {
    const { fn } = fakeFetch({
      [DEPLOYS]: [{ body: [dep(1, "Production")] }],
      [STATUSES]: [{ body: [{ state: "failure" }] }],
    });
    expect(await waitForDeploy(base(fn))).toEqual({ kind: "failed", state: "failure" });
  });

  it("status error → { kind: 'failed', state: 'error' }", async () => {
    const { fn } = fakeFetch({
      [DEPLOYS]: [{ body: [dep(1, "Production")] }],
      [STATUSES]: [{ body: [{ state: "error" }] }],
    });
    expect(await waitForDeploy(base(fn))).toEqual({ kind: "failed", state: "error" });
  });

  it("mãi pending → { kind: 'timeout' } sau đúng timeoutMs / intervalMs lần ngủ", async () => {
    const { fn } = fakeFetch({
      [DEPLOYS]: [{ body: [dep(1, "Production")] }],
      [STATUSES]: [{ body: [{ state: "pending" }] }],
    });
    const sleep = vi.fn(async () => {});
    expect(await waitForDeploy(base(fn, sleep))).toEqual({ kind: "timeout" });
    expect(sleep).toHaveBeenCalledTimes(5);
    expect(sleep).toHaveBeenCalledWith(10);
  });

  it("chưa có deployment nào → chờ tiếp, lần sau có thì trả success", async () => {
    const { fn } = fakeFetch({
      [DEPLOYS]: [{ body: [] }, { body: [dep(1, "Production")] }],
      [STATUSES]: [{ body: [{ state: "success", environment_url: "https://x.vercel.app" }] }],
    });
    const sleep = vi.fn(async () => {});
    const out = await waitForDeploy(base(fn, sleep));
    expect(out.kind).toBe("success");
    expect(sleep).toHaveBeenCalledTimes(1);
  });

  it("403 kèm header x-ratelimit-remaining: 0 → api-error, rateLimited: true", async () => {
    const { fn } = fakeFetch({
      [DEPLOYS]: [{ status: 403, headers: { "x-ratelimit-remaining": "0" }, body: { message: "rate limit" } }],
    });
    expect(await waitForDeploy(base(fn))).toEqual({ kind: "api-error", status: 403, rateLimited: true });
  });

  it("404 → api-error, status 404, rateLimited: false", async () => {
    const { fn } = fakeFetch({ [DEPLOYS]: [{ status: 404, body: { message: "Not Found" } }] });
    expect(await waitForDeploy(base(fn))).toEqual({ kind: "api-error", status: 404, rateLimited: false });
  });

  it("env: 'production' bỏ qua deployment Preview cùng sha", async () => {
    const { fn, calls } = fakeFetch({
      [DEPLOYS]: [{ body: [dep(2, "Preview"), dep(1, "Production")] }],
      [STATUSES]: [{ body: [{ state: "success", environment_url: "https://prod.vercel.app" }] }],
      "https://api.github.com/repos/a/b/deployments/2/statuses": [
        { body: [{ state: "success", environment_url: "https://preview.vercel.app" }] },
      ],
    });
    const out = await waitForDeploy({ ...base(fn), env: "production" });
    expect(out).toEqual({ kind: "success", url: "https://prod.vercel.app", environment: "Production" });
    expect(calls.map((c) => c.url)).not.toContain("https://api.github.com/repos/a/b/deployments/2/statuses");
  });

  it("đã thấy deployment thì mỗi vòng chỉ gọi 1 request (chỉ statuses_url)", async () => {
    const { fn, calls } = fakeFetch({
      [DEPLOYS]: [{ body: [dep(1, "Production")] }],
      [STATUSES]: [
        { body: [{ state: "pending" }] },
        { body: [{ state: "in_progress" }] },
        { body: [{ state: "success", environment_url: "https://x.vercel.app" }] },
      ],
    });
    const out = await waitForDeploy(base(fn));
    expect(out.kind).toBe("success");
    expect(calls.map((c) => c.url)).toEqual([DEPLOYS, STATUSES, STATUSES, STATUSES]);
  });

  it("có token thì gửi header Authorization", async () => {
    const { fn, calls } = fakeFetch({
      [DEPLOYS]: [{ body: [dep(1, "Production")] }],
      [STATUSES]: [{ body: [{ state: "success", environment_url: "https://x.vercel.app" }] }],
    });
    await waitForDeploy({ ...base(fn), token: "tok123" });
    for (const c of calls) {
      expect((c.init?.headers as Record<string, string>).Authorization).toBe("Bearer tok123");
    }
    const { fn: fn2, calls: calls2 } = fakeFetch({
      [DEPLOYS]: [{ body: [dep(1, "Production")] }],
      [STATUSES]: [{ body: [{ state: "success", environment_url: "https://x.vercel.app" }] }],
    });
    await waitForDeploy(base(fn2));
    expect((calls2[0].init?.headers as Record<string, string>).Authorization).toBeUndefined();
  });
});
