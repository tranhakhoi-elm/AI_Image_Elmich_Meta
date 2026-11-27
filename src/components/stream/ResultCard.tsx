import React from 'react';
import { motion } from 'motion/react';
import { Download, Loader2, Pin, PinOff, RotateCcw, Star } from 'lucide-react';

/**
 * ResultCard — thẻ kết quả trong dòng chảy.
 *
 * Hiển thị ảnh khổ lớn + nhãn phiên bản (V1/V2…) + model + thời gian, kèm
 * thanh hành động: Tải về · Rất tốt! · Ghim so sánh · Dùng lại cài đặt.
 * Khi `isGenerating`, thẻ chuyển thành khung shimmer + thanh tiến trình
 * mảnh — KHÔNG dùng modal khóa màn hình, người dùng vẫn cuộn/sửa được.
 *
 * Mọi hành động qua callback; nếu không truyền `onDownload`, thẻ tự tải
 * ảnh bằng thẻ <a download> từ `imageUrl`.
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
  progressLabel = 'AI đang tạo ảnh…',
  isRated = false,
  isPinned = false,
  onDownload,
  onRate,
  onTogglePin,
  onReuseSettings,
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
    'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[11px] font-bold border transition-all cursor-pointer active:scale-[0.97]';

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="bg-panel border border-line rounded-card shadow-card overflow-hidden"
    >
      {/* Thanh nhãn phiên bản */}
      <div className="flex items-center gap-2 px-4 pt-3.5 pb-2.5">
        <span className="px-2 py-0.5 rounded-md bg-brand-soft border border-brand/30 text-brand text-[11px] font-black tracking-wide">
          V{version}
        </span>
        {modelLabel && (
          <span className="text-[11px] font-semibold text-mist-2">
            {modelLabel}
          </span>
        )}
        {timeLabel && (
          <span className="text-[11px] text-mist-3">· {timeLabel}</span>
        )}
        {isRated && (
          <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-amber-400">
            <Star size={12} fill="currentColor" /> Rất tốt!
          </span>
        )}
        {isPinned && !isRated && (
          <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-brand">
            <Pin size={12} /> Đang ghim so sánh
          </span>
        )}
      </div>

      {/* Vùng ảnh / trạng thái đang tạo */}
      {isGenerating ? (
        <div className="relative mx-4 mb-4 rounded-tile border border-line bg-ink overflow-hidden">
          <div className="aspect-[4/3] w-full bg-[linear-gradient(100deg,#17191c_40%,#23262c_50%,#17191c_60%)] bg-[length:400px_100%] animate-shimmer flex flex-col items-center justify-center gap-3">
            <Loader2 size={26} className="text-brand animate-spin" />
            <p className="text-xs font-semibold text-mist-2">{progressLabel}</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-line/60 overflow-hidden">
            <div className="h-full w-1/3 bg-brand-gradient animate-progress-slide" />
          </div>
        </div>
      ) : imageUrl ? (
        <button
          type="button"
          onClick={onView}
          className="block w-full px-4 pb-4 cursor-pointer group"
          title={onView ? 'Bấm để xem lớn' : undefined}
        >
          <img
            src={imageUrl}
            alt={`Kết quả phiên bản ${version}`}
            className="w-full max-h-[560px] object-contain rounded-tile border border-line bg-ink group-hover:border-line-strong transition-colors"
            referrerPolicy="no-referrer"
          />
        </button>
      ) : null}

      {/* Thanh hành động */}
      {!isGenerating && imageUrl && (
        <div className="flex flex-wrap items-center gap-1.5 px-4 pb-4 -mt-1">
          <button
            type="button"
            onClick={handleDownload}
            className={`${actionBtn} bg-brand-gradient border-transparent text-white shadow-brand hover:brightness-110`}
          >
            <Download size={13} /> Tải về
          </button>
          <button
            type="button"
            onClick={onRate}
            className={`${actionBtn} ${
              isRated
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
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
