// Trang thử (/thu/…): bấm thử một trò trước khi có bài. Có ở máy mình và bản Preview, 404 ở Production.

/** `vercelEnv` = `process.env.VERCEL_ENV` ("production" | "preview" | "development" | không có ở máy mình). */
export function trialPagesEnabled(vercelEnv: string | undefined): boolean {
  return vercelEnv !== "production";
}
