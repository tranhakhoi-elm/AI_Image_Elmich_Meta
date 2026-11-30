import React from 'react';
import { Loader2, Sparkles } from 'lucide-react';

/**
 * JobShell — khung trang "dòng chảy một cột" dùng chung cho mọi workflow.
 *
 * Cấu trúc 1 việc (job):
 *   [Header đơn]  tên công cụ + tên sản phẩm (sửa trực tiếp) + cụm cài đặt
 *                 thu gọn (model / tỉ lệ / chất lượng) do workflow truyền vào
 *                 qua `settingsSummary` (chips hoặc popover tự quản).
 *   [Stream]      các thẻ StreamSection nối tiếp trong 1 cột ~860px căn giữa.
 *   [FixBar]      thanh ghim đáy: ô gõ "muốn sửa gì" + nút hành động chính.
 *
 * Shell KHÔNG giữ state nghiệp vụ — mọi dữ liệu/handler đều qua props để
 * workflow dùng lại mà không phải đổi logic.
 */
export interface JobShellFixBarConfig {
  /** Giá trị ô gõ mô tả sửa (controlled bởi workflow). */
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Nhãn nút hành động chính, vd "Tạo ảnh" / "Tiếp tục". */
  primaryLabel: string;
  onPrimary: () => void;
  primaryDisabled?: boolean;
  primaryLoading?: boolean;
}

interface JobShellProps {
  toolTitle: string;
  toolIcon?: React.ReactNode;
  productName: string;
  onProductNameChange?: (name: string) => void;
  productNamePlaceholder?: string;
  /** Cụm cài đặt thu gọn ở đầu đơn (chips/popover) — workflow tự render. */
  settingsSummary?: React.ReactNode;
  /** Nội dung phụ thêm ở header (vd nút quay lại danh sách công cụ). */
  headerExtra?: React.ReactNode;
  fixBar?: JobShellFixBarConfig | null;
  children: React.ReactNode;
}

export const JobShell: React.FC<JobShellProps> = ({
  toolTitle,
  toolIcon,
  productName,
  onProductNameChange,
  productNamePlaceholder = 'Tên sản phẩm…',
  settingsSummary,
  headerExtra,
  fixBar,
  children,
}) => {
  return (
    <div className="w-full max-w-[860px] mx-auto animate-rise">
      {/* ── Header đơn ─────────────────────────────────────────────── */}
      <div className="bg-panel border border-line rounded-[24px] shadow-card px-4 py-4 sm:px-5">
        <div className="flex items-start gap-3">
          {toolIcon && (
            <div className="w-11 h-11 shrink-0 rounded-2xl bg-brand-gradient text-white flex items-center justify-center shadow-brand">
              {toolIcon}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="spec-label is-brand">{toolTitle}</p>
            {onProductNameChange ? (
              <input
                type="text"
                value={productName}
                onChange={(e) => onProductNameChange(e.target.value)}
                placeholder={productNamePlaceholder}
                className="w-full bg-transparent text-xl sm:text-2xl font-display font-bold text-mist placeholder:text-mist-3 outline-none border-b border-transparent focus:border-brand/60 transition-colors py-0.5"
              />
            ) : (
              <h2 className="text-xl sm:text-2xl font-display font-bold text-mist truncate py-0.5">
                {productName || productNamePlaceholder}
              </h2>
            )}
          </div>
          {headerExtra}
        </div>

        {settingsSummary && (
          <div className="mt-3 pt-3 border-t border-line flex flex-wrap items-center gap-1.5">
            {settingsSummary}
          </div>
        )}
      </div>

      {/* ── Dòng chảy các thẻ ──────────────────────────────────────── */}
      <div className="mt-4 flex flex-col gap-3.5">{children}</div>

      {/* ── FixBar ghim đáy ────────────────────────────────────────── */}
      {fixBar && (
        <div className="sticky bottom-3 z-30 mt-4">
          <div className="bg-panel border border-line rounded-full shadow-pop p-2 flex items-center gap-2">
            <div className="relative flex-1 min-w-0">
              <Sparkles
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand pointer-events-none"
              />
              <input
                type="text"
                value={fixBar.value}
                onChange={(e) => fixBar.onChange(e.target.value)}
                placeholder={fixBar.placeholder || 'Muốn sửa gì ở ảnh? Gõ một câu…'}
                className="w-full bg-panel-2 border border-transparent rounded-full pl-10 pr-3 py-3 text-sm text-mist placeholder:text-mist-3 outline-none focus:border-brand/70 transition-colors"
              />
            </div>
            <button
              type="button"
              onClick={fixBar.onPrimary}
              disabled={fixBar.primaryDisabled || fixBar.primaryLoading}
              className="btn-shine shrink-0 min-h-[46px] px-6 bg-brand-gradient text-white font-display font-bold rounded-full text-[15px] shadow-brand hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-45 disabled:pointer-events-none flex items-center gap-2 cursor-pointer"
            >
              {fixBar.primaryLoading && (
                <Loader2 size={16} className="animate-spin" />
              )}
              {fixBar.primaryLabel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/** Chip tóm tắt cài đặt dùng trong header đơn (model / tỉ lệ / chất lượng).
 *  Dạng pill kem: nhãn spec mono nâu ấm + giá trị mono đậm. */
export const JobSettingChip: React.FC<{
  label: string;
  value: string;
}> = ({ label, value }) => (
  <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-panel-2 border border-line leading-none">
    <span className="spec-label">{label}</span>
    <span className="font-mono text-[11px] font-semibold text-mist">{value}</span>
  </span>
);
