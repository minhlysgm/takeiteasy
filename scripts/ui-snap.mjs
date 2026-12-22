// Chụp màn hình để soi UI: mỗi route × (desktop, mobile) × (dark, light).
// Dùng:  npm run ui:snap                       → các route mặc định
//        npm run ui:snap -- / /sach            → route tuỳ chọn
// Thêm "#explain" vào route reader để chụp cả lúc bật chế độ giải thích.
// Thêm "#m<N>" vào route thẻ chạm (/chu-de/...) để chụp màn N: bấm "tiếp →" N − 1 lần; "#m7" bấm thêm cả 4 ô món.
// Ảnh nằm ở .ui-snaps/<tên-route>__<viewport>__<theme>.png (đã gitignore).
import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdir, rm } from "node:fs/promises";

const BASE = process.env.UI_BASE_URL ?? "http://localhost:3000";
const OUT = ".ui-snaps";
const routes = process.argv.slice(2).length
  ? process.argv.slice(2)
  : [
      "/",
      "/chu-de/thue",
      "/?q=thuế",
      "/chu-de/thue/1",
      "/chu-de/thue/1#m6",
      "/chu-de/thue/1#m7",
      "/sach",
      "/read/the-subtle-art/ch01/1",
      "/read/the-subtle-art/ch01/1#explain",
    ];
const viewports = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };
const themes = ["dark", "light"];

async function up() {
  try {
    return (await fetch(BASE)).ok;
  } catch {
    return false;
  }
}

let server;
if (!(await up())) {
  server = spawn("npm", ["run", "dev"], { stdio: "ignore", detached: true });
  for (let i = 0; i < 120 && !(await up()); i++) await new Promise((r) => setTimeout(r, 1000));
  if (!(await up())) throw new Error(`Không khởi động được dev server ở ${BASE}`);
}

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const files = [];
try {
  for (const route of routes) {
    const [path, flag] = route.split("#");
    const slug = (path === "/" ? "home" : path.replace(/^\/|\/$/g, "").replaceAll("/", "_")) + (flag ? `-${flag}` : "");
    for (const [vpName, viewport] of Object.entries(viewports)) {
      for (const theme of themes) {
        const ctx = await browser.newContext({ viewport, reducedMotion: "reduce", colorScheme: theme });
        await ctx.addInitScript((t) => {
          try {
            localStorage.setItem("tie:theme", t);
          } catch {}
        }, theme);
        const page = await ctx.newPage();
        await page.goto(BASE + path, { waitUntil: "networkidle" });
        if (await page.getByTestId("translation-col").count()) {
          await page.keyboard.press("Shift"); // phím bất kỳ = bỏ qua hiệu ứng gõ chữ
          if (flag === "explain") await page.keyboard.press("e");
        }
        const screenNo = /^m(\d+)$/.exec(flag ?? "")?.[1];
        if (screenNo) {
          await page.locator('[data-testid="tap-card"][data-ready="true"]').waitFor();
          for (let at = 1; at < Number(screenNo); at++) {
            await page.getByRole("button", { name: "tiếp →" }).click();
            await page.locator(`[data-testid="tap-card"][data-screen="${at + 1}"]`).waitFor();
          }
          if (screenNo === "7") {
            // màn cuối lờ cú bấm ~700ms đầu (data-settling) → chờ qua rồi mới chọn món
            await page.locator('[data-testid="tap-card"]:not([data-settling])').waitFor();
            for (const name of [/Ly cà phê/, /Cuốc xe/, /Bữa trưa/, /Bó rau/]) {
              await page.getByRole("button", { name }).click();
            }
          }
        }
        await page.waitForTimeout(600);
        const file = `${OUT}/${slug}__${vpName}__${theme}.png`;
        await page.screenshot({ path: file, fullPage: true });
        files.push(file);
        await ctx.close();
      }
    }
  }
} finally {
  await browser.close();
  if (server) process.kill(-server.pid);
}
console.log(files.join("\n"));
