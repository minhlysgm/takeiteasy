import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PayslipGame } from "@/components/card/PayslipGame";
import { trialPagesEnabled } from "@/lib/trial";

export const metadata: Metadata = {
  title: "Thử: Phiếu lương của bạn — Người thú vị",
  robots: { index: false },
};

/** Trang thử trò phiếu lương (dev + Preview). Xoá khi bài gross-net-03 lên web — xem backlog. */
export default function PayslipTrialPage() {
  if (!trialPagesEnabled(process.env.VERCEL_ENV)) notFound();
  return (
    <div className="mx-auto w-full max-w-[440px] px-4 pb-6 pt-4">
      <PayslipGame
        screen={{
          kind: "payslip",
          title: "Phiếu lương của bạn",
          hint: "Gõ lương của bạn vào, rồi đặt phiếu này cạnh phiếu lương thật mà so từng dòng.",
        }}
      />
    </div>
  );
}
