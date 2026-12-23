import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Tắt có chủ đích: các chỗ setState trong effect đều là đọc localStorage/theme/speech sau khi mount
      // (để bản server render và lần render đầu trên trình duyệt khớp nhau) hoặc reset khi chuyển đoạn.
      // Viết lại bằng useSyncExternalStore là việc riêng, xem backlog trong docs/workflow/STATE.md.
      "react-hooks/set-state-in-effect": "off",
      // Tên bắt đầu bằng "_" là cố ý bỏ không dùng
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true }],
    },
  },
  {
    // Mã chạy ở trình duyệt chỉ được `import type` từ lib/topics và content/topics: kéo giá trị vào là cả kho nội dung
    // (mọi bài, mọi hình) chui vào bundle khách. Server (app/, lib/topics.ts) mới đọc nội dung; client nhận bản tóm tắt qua props.
    files: ["components/**/*.{ts,tsx}", "lib/format.ts", "lib/levels.ts", "lib/story.ts", "lib/search.ts", "lib/cardsDone.ts"],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          paths: [
            { name: "@/lib/topics", allowTypeImports: true, message: "Client không import giá trị từ lib/topics (kéo cả kho nội dung vào bundle). Dùng bản tóm tắt qua props, hoặc `import type`." },
            { name: "@/content/topics", allowTypeImports: true, message: "Client không import giá trị từ content/topics. Dùng bản tóm tắt qua props, hoặc `import type`." },
          ],
          patterns: [
            { group: ["@/content/topics/**", "../**/content/topics", "../**/content/topics/**", "../**/lib/topics"], allowTypeImports: true, message: "Client chỉ được `import type` từ content/topics và lib/topics." },
          ],
        },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "next-env.d.ts", "test-results/**", "playwright-report/**", ".ui-snaps/**"]),
]);
