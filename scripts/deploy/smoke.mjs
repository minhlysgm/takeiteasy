// `npm run smoke -- <URL>`: chạy bộ kiểm nhanh (Playwright) vào bản ĐÃ deploy.
// Không bao giờ chạy vào máy mình, không bật server, không giả API.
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

function main() {
  let smokeUrl;
  try {
    smokeUrl = parseSmokeUrl(process.argv[2]);
  } catch (e) {
    console.error(e instanceof Error ? e.message : String(e));
    process.exit(2);
  }
  console.error(`Smoke vào ${smokeUrl}`);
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
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
