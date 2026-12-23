/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Tắt nút "N" của Next (chỉ khi dev): lỗi build/runtime vẫn hiện overlay như thường.
  devIndicators: false,
  // Link cũ của phần đọc sách tiếng Anh (đã gỡ) → về trang chủ. 308 = vĩnh viễn, giữ nguyên phương thức.
  async redirects() {
    return [
      { source: "/sach", destination: "/", permanent: true },
      { source: "/read/:path*", destination: "/", permanent: true },
    ];
  },
};
export default nextConfig;
