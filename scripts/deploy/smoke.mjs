// `npm run smoke -- <URL>`: chạy bộ kiểm nhanh (Playwright) vào bản ĐÃ deploy.
// Không bao giờ chạy vào máy mình, không bật server, không giả API.
// Mã thoát: 0 xanh · khác 0 = Playwright (có test hỏng) · 2 URL sai / không chạy được Playwright
//           · 4 bản deploy bị Vercel khoá đăng nhập · 5 không gọi tới được bản deploy.
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";

/** Chuẩn hoá URL bản deploy → origin không có `/` cuối. Sai thì ném Error tiếng Việt. */
export function parseSmokeUrl(arg) {
  if (!arg || !arg.trim()) {
    throw new Error("Thiếu URL. Dùng: npm run smoke -- https://<bản-deploy>.vercel.app");
  }
  const raw = arg.trim();
  if (!/^https?:\/\//i.test(raw)) {
    throw new Error(`URL phải bắt đầu bằng http:// hoặc https:// (nhận được: ${raw}).`);
  }
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(`URL không hợp lệ: ${raw}`);
  }
  if (url.hostname === "localhost" || url.hostname === "127.0.0.1") {
    throw new Error("Smoke chỉ kiểm bản đã deploy, không chạy vào localhost / 127.0.0.1.");
  }
  return url.origin;
}

/**
 * Soi phản hồi đầu tiên của bản deploy: bị khoá đăng nhập Vercel (Deployment Protection) thì "locked", còn lại "ok".
 * `location` là header Location (không có thì null). Hàm thuần để test.
 */
export function classifyPreflight(status, location) {
  if (status === 401) return "locked";
  if (status >= 300 && status < 400 && location && /vercel\.com\/(sso-api|login)/.test(location)) return "locked";
  return "ok";
}

async function main() {
  let smokeUrl;
  try {
    smokeUrl = parseSmokeUrl(process.argv[2]);
  } catch (e) {
    console.error(e instanceof Error ? e.message : String(e));
    process.exit(2);
  }
  console.error(`Smoke vào ${smokeUrl}`);

  // Bản deploy bị khoá đăng nhập thì Playwright chỉ thấy trang login → báo sớm, khỏi chạy cả bộ rồi hỏng khó hiểu.
  try {
    const res = await fetch(smokeUrl, { redirect: "manual" });
    if (classifyPreflight(res.status, res.headers.get("location")) === "locked") {
      console.error(
        "Bản deploy này bị Vercel khoá đăng nhập (Deployment Protection) — smoke không vào được. " +
          "Tắt Vercel Authentication trong Vercel → Settings → Deployment Protection rồi chạy lại.",
      );
      process.exit(4);
    }
  } catch (e) {
    const why = e instanceof Error ? (e.cause instanceof Error ? `${e.message} (${e.cause.message})` : e.message) : String(e);
    console.error(`Không gọi tới được ${smokeUrl}: ${why}`);
    process.exit(5);
  }

  const child = spawn("npx", ["playwright", "test", "-c", "playwright.smoke.config.ts"], {
    stdio: "inherit",
    env: { ...process.env, SMOKE_URL: smokeUrl },
  });
  child.on("error", (e) => {
    console.error(`Không chạy được Playwright: ${e.message}`);
    process.exit(2);
  });
  child.on("exit", (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
}

// Chỉ chạy khi gọi trực tiếp (test import parseSmokeUrl thì không spawn).
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
