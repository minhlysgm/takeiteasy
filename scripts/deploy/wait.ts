/**
 * Chờ Vercel deploy xong một commit rồi in URL. Chạy: `npm run deploy:wait -- [sha] [--env production|preview]`
 *
 * sha mặc định = HEAD; repo lấy từ `git remote get-url origin`; token (không bắt buộc) từ GITHUB_TOKEN.
 * Thành công: dòng stdout CUỐI CÙNG là URL trần (lệnh sau lấy bằng `tail -1`). Tiến độ in ra stderr.
 * Mã thoát: 0 xong · 1 deploy hỏng · 2 hết giờ chờ · 3 lỗi hỏi GitHub.
 */
import { execFileSync } from "node:child_process";
import { repoFromRemote, waitForDeploy } from "./deployStatus.ts";
import type { DeployEnv } from "./deployStatus.ts";

const log = (msg: string) => console.error(msg);
const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim();

function fail(code: number, msg: string): never {
  log(msg);
  process.exit(code);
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

const remote = git("remote", "get-url", "origin");
const repo = repoFromRemote(remote);
if (!repo) fail(64, `Remote origin không phải GitHub: ${remote}`);
sha = git("rev-parse", sha ?? "HEAD"); // rút gọn hay đầy đủ đều ra sha đủ 40 ký tự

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

switch (outcome.kind) {
  case "success":
    log(`Deploy xong (${outcome.environment}).`);
    console.log(outcome.url);
    break;
  case "failed":
    fail(1, `Vercel báo deploy hỏng (${outcome.state}). Xem log trên Vercel.`);
    break;
  case "timeout":
    fail(2, "Chờ 10 phút chưa thấy deploy xong.");
    break;
  case "api-error":
    if (outcome.rateLimited) {
      fail(3, "GitHub hết lượt hỏi (60/giờ khi không đăng nhập). Chờ một lúc hoặc đặt GITHUB_TOKEN.");
    } else if (outcome.status === 404) {
      fail(3, "Không đọc được repo — nếu repo đã chuyển private thì cần GITHUB_TOKEN.");
    } else {
      fail(3, `GitHub trả lỗi ${outcome.status}.`);
    }
}
