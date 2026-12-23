"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ChangeEvent, type ReactNode, type Ref } from "react";
import type { PayslipScreen } from "@/content/topics/types";
import { formatDate } from "@/lib/format";
import { PAYSLIP_CHECKED_ON, computePayslip, digitsOnly } from "@/lib/payslip";

/** 20000000 hoặc "20000000" → "20.000.000" (số trên phiếu không kèm "đ", như phiếu lương thật). */
const dots = (n: number | string) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const DEFAULT_GROSS = "20000000";
const MAX_DEPENDENTS = 9;

const LABEL = "text-[13px] leading-[1.5] text-muted [text-wrap:pretty]";
const STEP_BTN =
  "flex h-12 w-12 flex-none touch-manipulation items-center justify-center border-[1.5px] border-muted bg-transparent text-[20px] font-semibold text-bright transition-colors duration-150 motion-reduce:transition-none hover:bg-hover active:bg-hover aria-disabled:border-line aria-disabled:text-muted aria-disabled:hover:bg-transparent aria-disabled:active:bg-transparent";

/**
 * Ô số tiền: `value` là chuỗi chữ số đã gõ (tối đa 10, trống = phiếu tính như 0), hiện kèm dấu chấm ngăn nghìn.
 * Chèn/bớt dấu chấm làm chuỗi dài ngắn đi → đặt lại con trỏ sau đúng số chữ số đứng trước nó lúc gõ.
 */
function MoneyField({
  label,
  value,
  onChange,
  ignore,
  id,
  children,
}: {
  label: string;
  value: string;
  onChange: (digits: string) => void;
  ignore: boolean;
  id: string;
  children?: ReactNode;
}) {
  const own = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null); // số chữ số trước con trỏ, chờ đặt lại sau khi hiện số mới
  const text = dots(value);

  useLayoutEffect(() => {
    const el = own.current;
    const k = caret.current;
    caret.current = null;
    if (!el || k === null || document.activeElement !== el) return;
    let pos = 0;
    for (let seen = 0; pos < text.length && seen < k; pos++) if (/\d/.test(text[pos])) seen++;
    el.setSelectionRange(pos, pos);
  }, [text]);

  const change = (e: ChangeEvent<HTMLInputElement>) => {
    if (ignore) return;
    const raw = e.target.value;
    let digits = raw.replace(/\D/g, "").slice(0, 10);
    let k = raw.slice(0, e.target.selectionStart ?? raw.length).replace(/\D/g, "").length;
    // Xoá trúng dấu chấm (chữ số không đổi) → xoá luôn chữ số kề bên theo chiều phím xoá
    if (digits === value && raw.length < text.length) {
      const kind = (e.nativeEvent as InputEvent).inputType;
      if (kind === "deleteContentBackward" && k > 0) {
        digits = value.slice(0, k - 1) + value.slice(k);
        k -= 1;
      } else if (kind === "deleteContentForward") digits = value.slice(0, k) + value.slice(k + 1);
    }
    caret.current = k;
    onChange(digits);
  };

  return (
    <div className="flex flex-col gap-[6px]">
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <input
        ref={own}
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={text}
        onChange={change}
        className="min-h-12 w-full min-w-0 appearance-none rounded-none border-[1.5px] border-muted bg-transparent px-3 py-[10px] text-[18px] font-semibold tabular-nums text-bright transition-colors duration-150 motion-reduce:transition-none focus:border-bright"
      />
      {children}
    </div>
  );
}

/** Một dòng của phiếu: tên khoản bên trái, số bên phải. */
function Row({ label, value, testId, strong }: { label: string; value: number; testId: string; strong?: boolean }) {
  return (
    <div className={`flex flex-wrap justify-between gap-x-3 text-[14.5px] leading-[1.5] ${strong ? "text-bright" : "text-text"}`}>
      <span>{label}</span>
      <span data-testid={testId} className="ml-auto text-right tabular-nums">
        {dots(value)}
      </span>
    </div>
  );
}

/**
 * Trò "Phiếu lương của bạn": gõ lương gross, lương đóng bảo hiểm, số người phụ thuộc → phiếu lương ước tính.
 * Số gõ chỉ nằm trong state: không lưu, không gửi đi. `settling`, `titleRef` như `PickGame`.
 */
export function PayslipGame({
  screen,
  settling = false,
  titleRef,
}: {
  screen: PayslipScreen;
  settling?: boolean;
  titleRef?: Ref<HTMLHeadingElement>;
}) {
  // chuỗi chữ số như đang hiện trong ô (giữ cả số 0 đầu khi đang sửa); tính thì qua `digitsOnly`
  const [gross, setGross] = useState(DEFAULT_GROSS);
  const [base, setBase] = useState(DEFAULT_GROSS);
  const [linked, setLinked] = useState(true); // lương đóng bảo hiểm theo gross tới khi người đọc tự sửa ô đó
  const [dependents, setDependents] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const grossId = useId();
  const baseId = useId();
  const depId = useId();
  const shownBase = linked ? gross : base;
  const grossVnd = digitsOnly(gross);
  const p = computePayslip({ gross: grossVnd, base: digitsOnly(shownBase), dependents });

  const slipRef = useRef<HTMLDivElement>(null);
  const showSlip = () => {
    if (settling) return;
    const slip = slipRef.current;
    if (!slip) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    slip.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
    slip.focus({ preventScroll: true });
  };

  const stepDependents = (d: 1 | -1) => {
    if (settling) return;
    setDependents((n) => Math.min(MAX_DEPENDENTS, Math.max(0, n + d)));
  };

  return (
    <div data-testid="payslip" data-ready={ready} className="flex flex-col gap-4">
      {/* màn trò chơi không có câu hỏi của thẻ → tiêu đề trò chơi là h1 của màn */}
      <h1
        ref={titleRef}
        tabIndex={-1}
        className="text-[21px] font-semibold leading-[1.4] text-bright [text-wrap:balance] focus:outline-none"
      >
        {screen.title}
      </h1>
      <p className="text-[14px] leading-[1.65] text-text [text-wrap:pretty]">{screen.hint}</p>

      {/* Về tay ở đầu trò: lúc gõ (bàn phím che nửa dưới) vẫn thấy số đổi. Không phải vùng live — phiếu đã đọc lại rồi. */}
      <button
        type="button"
        data-testid="net-top"
        aria-label={`Về tay ${dots(p.net)}, xem cả phiếu`}
        onClick={showSlip}
        className="flex min-h-[56px] touch-manipulation items-center justify-between gap-3 border-[1.5px] border-text bg-surface px-[14px] py-2 text-left transition-colors duration-150 motion-reduce:transition-none hover:bg-hover active:bg-hover"
      >
        <span className="flex flex-col gap-[2px]">
          <span className="text-[15px] text-bright">Về tay</span>
          <span className="text-[12.5px] text-muted">xem cả phiếu ↓</span>
        </span>
        <span data-testid="net-top-value" className="text-[26px] font-semibold tabular-nums text-accent-strong [overflow-wrap:anywhere]">
          {dots(p.net)}
        </span>
      </button>

      <MoneyField id={grossId} label="Lương gross (trên hợp đồng), đồng/tháng" value={gross} onChange={setGross} ignore={settling} />

      <MoneyField
        id={baseId}
        label="Lương đóng bảo hiểm, đồng/tháng"
        value={shownBase}
        onChange={(v) => {
          setBase(v);
          setLinked(false);
        }}
        ignore={settling}
      >
        {linked ? (
          <p className={LABEL}>đang bằng lương gross — công ty ghi khác thì sửa ở đây</p>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (settling) return;
              setLinked(true);
              // nút ↺ sắp biến mất → đưa tiêu điểm về ô lương đóng bảo hiểm, đừng để rơi về <body>
              document.getElementById(baseId)?.focus({ preventScroll: true });
            }}
            className="min-h-[44px] self-start touch-manipulation bg-transparent px-1 text-[13px] text-accent-strong underline underline-offset-4 transition-colors duration-150 motion-reduce:transition-none hover:text-bright"
          >
            ↺ cho bằng lương gross
          </button>
        )}
      </MoneyField>

      <div className="flex items-center justify-between gap-3">
        <label htmlFor={depId} className={LABEL}>
          Người phụ thuộc (con, cha mẹ… đã đăng ký)
        </label>
        <div className="flex flex-none items-center gap-2">
          <button
            type="button"
            aria-label="bớt một người phụ thuộc"
            aria-disabled={dependents === 0 ? "true" : undefined}
            onClick={() => stepDependents(-1)}
            className={STEP_BTN}
          >
            −
          </button>
          <output
            id={depId}
            aria-live="polite"
            className="min-w-[24px] text-center text-[20px] font-semibold tabular-nums text-bright"
          >
            {dependents}
          </output>
          <button
            type="button"
            aria-label="thêm một người phụ thuộc"
            aria-disabled={dependents === MAX_DEPENDENTS ? "true" : undefined}
            onClick={() => stepDependents(1)}
            className={STEP_BTN}
          >
            +
          </button>
        </div>
      </div>

      {/* Phiếu: vùng live có sẵn từ lúc mount → đổi số là trình đọc màn hình đọc lại dòng đổi */}
      <div
        ref={slipRef}
        tabIndex={-1}
        data-testid="slip"
        aria-live="polite"
        className="flex scroll-mt-4 flex-col gap-[6px] border-[1.5px] border-text bg-surface px-4 pb-4 pt-[14px]"
      >
        <p className="text-center font-hand text-[24px] leading-[1.2] text-ink">phiếu lương tháng này</p>
        <div aria-hidden="true" className="mb-[6px] mt-[2px] border-t border-dashed border-muted" />
        <Row label="Lương gross" value={grossVnd} testId="slip-gross" strong />
        <Row label="− BHXH 8%" value={p.bhxh} testId="slip-bhxh" />
        <Row label="− BHYT 1,5%" value={p.bhyt} testId="slip-bhyt" />
        <Row label="− BHTN 1%" value={p.bhtn} testId="slip-bhtn" />
        <Row label="− Thuế TNCN" value={p.tax} testId="slip-tax" />
        <div aria-hidden="true" className="mb-1 mt-[6px] border-t-[1.5px] border-text" />
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="text-[15px] text-bright">Về tay</span>
          <span data-testid="slip-net" className="text-[30px] font-semibold tabular-nums text-accent-strong">
            {dots(p.net)}
          </span>
        </div>
        <p data-testid="slip-taxline" className="mt-[6px] text-[13px] leading-[1.6] text-muted [overflow-wrap:anywhere]">
          Phần tính thuế: <span className="whitespace-nowrap">{dots(grossVnd)}</span>{" "}
          <span className="whitespace-nowrap">− bảo hiểm {dots(p.insurance)}</span>{" "}
          <span className="whitespace-nowrap">− giảm trừ {dots(p.deduction)}</span>{" "}
          {p.taxable > 0 ? (
            <>
              <span className="whitespace-nowrap">= {dots(p.taxable)}</span>{" "}
              <span className="whitespace-nowrap">→ thuế cao nhất {p.topRate}%</span>
            </>
          ) : (
            <span className="whitespace-nowrap">→ chưa tới mức chịu thuế</span>
          )}
        </p>
        {p.capped && (
          <p data-testid="slip-cap" className="text-[13px] leading-[1.6] text-ink">
            BHXH, BHYT chỉ tính tới 50,6 triệu (trần đóng), phần trên không trừ bảo hiểm.
          </p>
        )}
        {p.baseAboveGross && (
          <p data-testid="slip-above" className="text-[13px] leading-[1.6] text-ink">
            Lương đóng bảo hiểm thường không cao hơn lương gross.
          </p>
        )}
      </div>

      <p className="text-[12.5px] leading-[1.6] text-muted [text-wrap:pretty]">
        Ước tính theo luật kiểm ngày {formatDate(PAYSLIP_CHECKED_ON)}, vùng I; chưa gồm thưởng và các khoản không chịu
        thuế. Số bạn gõ chỉ tính trên máy, không lưu, không gửi đi đâu.
      </p>
    </div>
  );
}
