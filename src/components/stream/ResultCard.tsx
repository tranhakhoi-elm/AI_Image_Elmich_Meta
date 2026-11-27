import React from 'react';
import { motion } from 'motion/react';
import { Download, Loader2, Pin, PinOff, RotateCcw, Sparkles, Star } from 'lucide-react';
import { MascotWorking } from '../common/Mascot';

/**
 * ResultCard — thẻ kết quả trong dòng chảy.
 *
 * Kỷ luật ảnh "phòng tranh" (giữ từ 2a, nay theo tông sáng phương án B):
 *  - Ảnh TRÀN VIỀN thẻ, bo góc 0 ở vùng ảnh, KHÔNG overlay/badge đè lên ảnh.
 *  - Nhãn phiên bản + model + thời gian là hàng `.spec-label` mono nằm ở
 *    dải DƯỚI ảnh, cùng mọi nút hành động (Tải về · Rất tốt! · Ghim so
 *    sánh · Thêm biến thể kiểu này · Dùng lại cài đặt).
 * Khi `isGenerating`, thẻ chuyển thành khung shimmer + thanh tiến trình
 * mảnh + khỉ thợ cầm máy ảnh (MascotWorking) — KHÔNG dùng modal khóa màn
 * hình, người dùng vẫn cuộn/sửa được. Mascot chỉ ở trạng thái chờ này,
 * không bao giờ đè lên ảnh kết quả.
 *
 * Mọi hành động qua callback; nếu không truyền `onDownload`, thẻ tự tải
 * ảnh bằng thẻ <a download> từ `imageUrl`. Nút "Thêm biến thể kiểu này"
 * chỉ hiện khi có `onMoreLikeThis` (logic sinh biến thể nối ở giai đoạn 2b).
 */
interface ResultCardProps {
  imageUrl?: string | null;
  /** Số phiên bản trong phiên làm việc (1 → "V1"). */
  version: number;
  modelLabel?: string;
  /** Timestamp (ms) hoặc chuỗi giờ đã định dạng sẵn. */
  createdAt?: number | string;
  isGenerating?: boolean;
  progressLabel?: string;
  isRated?: boolean;
  isPinned?: boolean;
  onDownload?: () => void;
  onRate?: () => void;
  onTogglePin?: () => void;
  onReuseSettings?: () => void;
  /** Sinh thêm biến thể từ chính bản này (chỉ hiện nút khi có handler). */
  onMoreLikeThis?: () => void;
  onView?: () => void;
}

const formatTime = (createdAt?: number | string): string | null => {
  if (createdAt == null) return null;
  if (typeof createdAt === 'string') return createdAt;
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
    }).format(new Date(createdAt));
  } catch {
    return null;
  }
};

export const ResultCard: React.FC<ResultCardProps> = ({
  imageUrl,
  version,
  modelLabel,
  createdAt,
  isGenerating = false,
  progressLabel = 'Khỉ thợ đang tác nghiệp…',
  isRated = false,
  isPinned = false,
  onDownload,
  onRate,
  onTogglePin,
  onReuseSettings,
  onMoreLikeThis,
  onView,
}) => {
  const timeLabel = formatTime(createdAt);

  const handleDownload = () => {
    if (onDownload) return onDownload();
    if (!imageUrl) return;
    const a = document.createElement('a');
    a.href = imageUrl;
    a.download = `elmich-result-v${version}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const actionBtn =
    'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[11px] font-bold border transition-all cursor-pointer active:scale-[0.97]';

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="bg-panel border border-line rounded-[24px] shadow-card overflow-hidden"
    >
      {/* Vùng ảnh — tràn viền, không bo góc, không overlay.
          Trạng thái đang tạo giữ shimmer như cũ, cũng tràn viền. */}
      {isGenerating ? (
        <div className="relative bg-ink-deep overflow-hidden">
          <div className="aspect-[4/3] w-full bg-[linear-gradient(100deg,#fff3dc_40%,#ffe9bc_50%,#fff3dc_60%)] bg-[length:400px_100%] animate-shimmer flex flex-col items-center justify-center gap-3">
            <MascotWorking size={92} />
            <p className="text-xs font-semibold text-mist-2 inline-flex items-center gap-2">
              <Loader2 size={13} className="text-brand animate-spin" />
              {progressLabel}
            </p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-line overflow-hidden">
            <div className="h-full w-1/3 bg-brand animate-progress-slide" />
          </div>
        </div>
      ) : imageUrl ? (
        <button
          type="button"
          onClick={onView}
          className="block w-full cursor-pointer"
          title={onView ? 'Bấm để xem lớn' : undefined}
        >
          <img
            src={imageUrl}
            alt={`Kết quả phiên bản ${version}`}
            className="block w-full max-h-[560px] object-contain bg-ink-deep"
            referrerPolicy="no-referrer"
          />
        </button>
      ) : null}

      {/* Dải spec — nhãn phiên bản / model / thời gian dạng mono, dưới ảnh */}
      {!isGenerating && (
        <div className="flex items-center gap-2.5 px-4 pt-3 pb-1 flex-wrap">
          <span className="spec-label is-brand">V{version}</span>
          {modelLabel && <span className="spec-label">{modelLabel}</span>}
          {timeLabel && <span className="spec-label">{timeLabel}</span>}
          {isRated && (
            <span className="spec-label is-amber ml-auto inline-flex items-center gap-1">
              <Star size={11} fill="currentColor" /> Rất tốt
            </span>
          )}
          {isPinned && !isRated && (
            <span className="spec-label is-brand ml-auto inline-flex items-center gap-1">
              <Pin size={11} /> Đang ghim
            </span>
          )}
        </div>
      )}

      {/* Dải hành động — nằm dưới ảnh, không nổi trên ảnh */}
      {!isGenerating && imageUrl && (
        <div className="flex flex-wrap items-center gap-1.5 px-4 pt-2 pb-4">
          <button
            type="button"
            onClick={handleDownload}
            className={`${actionBtn} bg-brand border-transparent text-white hover:bg-brand-strong shadow-brand`}
          >
            <Download size={13} /> Tải về
          </button>
          <button
            type="button"
            onClick={onRate}
            className={`${actionBtn} ${
              isRated
                ? 'bg-banana-soft border-banana text-amber-700'
                : 'bg-panel-2 border-line text-mist-2 hover:text-mist hover:border-line-strong'
            }`}
          >
            <Star size={13} fill={isRated ? 'currentColor' : 'none'} /> Rất tốt!
          </button>
          <button
            type="button"
            onClick={onTogglePin}
            className={`${actionBtn} ${
              isPinned
                ? 'bg-brand-soft border-brand/40 text-brand'
                : 'bg-panel-2 border-line text-mist-2 hover:text-mist hover:border-line-strong'
            }`}
          >
            {isPinned ? <PinOff size={13} /> : <Pin size={13} />}
            {isPinned ? 'Bỏ ghim' : 'Ghim so sánh'}
          </button>
          {onMoreLikeThis && (
            <button
              type="button"
              onClick={onMoreLikeThis}
              className={`${actionBtn} bg-panel-2 border-line text-mist-2 hover:text-mist hover:border-line-strong`}
            >
              <Sparkles size={13} /> Thêm biến thể kiểu này
            </button>
          )}
          <button
            type="button"
            onClick={onReuseSettings}
            className={`${actionBtn} bg-panel-2 border-line text-mist-2 hover:text-mist hover:border-line-strong`}
          >
            <RotateCcw size={13} /> Dùng lại cài đặt
          </button>
        </div>
      )}
    </motion.article>
  );
};
