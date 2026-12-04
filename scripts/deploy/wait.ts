/**
 * Chờ Vercel deploy xong một commit rồi in URL. Chạy: `npm run deploy:wait -- [sha] [--env production|preview]`
 *
 * sha mặc định = HEAD; repo lấy từ `git remote get-url origin`; token (không bắt buộc) từ GITHUB_TOKEN.
 * Thành công: dòng stdout CUỐI CÙNG là URL trần (lệnh sau lấy bằng `tail -1`). Tiến độ in ra stderr.
 * Mã thoát: 0 xong · 1 deploy hỏng · 2 hết giờ chờ (kể cả "không thấy deployment nào")
 *           · 3 lỗi hỏi GitHub · 4 commit chưa được push lên GitHub · 64 dùng sai (tuỳ chọn / lỗi git).
 */
import { execFileSync } from "node:child_process";
import { describeOutcome, repoFromRemote, waitForDeploy } from "./deployStatus.ts";
import type { DeployEnv } from "./deployStatus.ts";

const log = (msg: string) => console.error(msg);

function fail(code: number, msg: string): never {
  log(msg);
  process.exit(code);
}

/** Chạy git; hỏng (không có origin, sha sai, không phải repo git…) thì báo tiếng Việt và thoát 64. */
function git(what: string, ...args: string[]): string {
  try {
    return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  } catch (e) {
    const detail = e instanceof Error ? e.message.split("\n")[0] : String(e);
    return fail(64, `Không ${what} được (git ${args.join(" ")}): ${detail}`);
  }
}

const args = process.argv.slice(2);
let env: DeployEnv | undefined;
let sha: string | undefined;
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--env") {
    const v = args[++i];
    if (v !== "production" && v !== "preview") fail(64, "--env chỉ nhận production hoặc preview.");
    env = v;
  } else if (args[i].startsWith("-")) {
    fail(64, `Không hiểu tuỳ chọn ${args[i]}. Dùng: npm run deploy:wait -- [sha] [--env production|preview]`);
  } else {
    sha = args[i];
  }
}

const remote = git("lấy địa chỉ remote origin", "remote", "get-url", "origin");
const repo = repoFromRemote(remote);
if (!repo) fail(64, `Remote origin không phải GitHub: ${remote}`);
sha = git(`tìm commit ${sha ?? "HEAD"}`, "rev-parse", "--verify", `${sha ?? "HEAD"}^{commit}`); // rút gọn hay đầy đủ đều ra sha đủ 40 ký tự

// Commit chưa push thì Vercel không bao giờ deploy nó → báo ngay, khỏi chờ 10 phút (không fetch, dùng nhánh remote đang có sẵn).
if (!git("kiểm tra commit đã push chưa", "branch", "-r", "--contains", sha)) {
  fail(4, `Commit ${sha.slice(0, 7)} chưa có trên GitHub — push trước rồi chạy lại.`);
}

log(`Chờ deploy ${sha.slice(0, 7)} (${repo}${env ? `, ${env}` : ""})…`);

let polls = 0;
let outcome;
try {
  outcome = await waitForDeploy({
    repo,
    sha,
    env,
    token: process.env.GITHUB_TOKEN || undefined,
    fetchFn: (input, init) => {
      polls++;
      log(polls === 1 ? "đang hỏi GitHub…" : "chưa xong, hỏi lại…");
      return fetch(input, init);
    },
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
  });
} catch (e) {
  fail(3, `Không gọi được GitHub: ${e instanceof Error ? e.message : String(e)}`);
}

const report = describeOutcome(outcome);
if (report.stderr) log(report.stderr);
if (report.stdout) console.log(report.stdout);
process.exit(report.code);
