import React from 'react';
import { MASCOT_IMAGES } from './mascotImages';

/**
 * Mascot — "khỉ thợ" Elmich, linh hồn hoạt hình của app (giai đoạn 2a).
 *
 * 4 dáng (pose) có sẵn trong public/mascot/:
 *  - hello    : vẫy tay chào      → màn khóa, đầu trang chủ
 *  - camera   : cầm máy ảnh       → trạng thái đang tạo ảnh
 *  - thinking : gãi đầu suy nghĩ  → trạng thái trống / không tìm thấy
 *  - cheer    : giơ ngón cái      → thành công / ăn mừng
 *
 * Ảnh gốc có nền kem sáng #FFF6E9 (cố ý KHÔNG tách nền): component hiển
 * thị ảnh trong khung bo tròn lớn như một "sticker card". Từ phương án B
 * (studio sáng), nền app cũng là kem #FFF6E9 nên sticker trông liền mạch
 * với nền, chỉ còn viền nhẹ + bóng mềm tách lớp. Mascot chỉ sống ở các
 * điểm chạm (chào, chờ, trống, mừng) — TUYỆT ĐỐI không đè lên vùng xem
 * ảnh kết quả.
 */
export type MascotPose = 'hello' | 'camera' | 'thinking' | 'cheer';

interface MascotProps {
  pose: MascotPose;
  /** Cạnh khung vuông (px). */
  size?: number;
  /** Dòng chữ thân thiện đi kèm dưới sticker (tùy chọn). */
  caption?: string;
  className?: string;
}

export const Mascot: React.FC<MascotProps> = ({
  pose,
  size = 96,
  caption,
  className = '',
}) => (
  <figure className={`inline-flex flex-col items-center gap-2 ${className}`}>
    <span
      className="block shrink-0 overflow-hidden rounded-[22px] border border-line shadow-card select-none"
      style={{ width: size, height: size, backgroundColor: '#FFF6E9' }}
    >
      <img
        src={MASCOT_IMAGES[pose]}
        alt="Khỉ thợ Elmich"
        className="w-full h-full object-cover"
        draggable={false}
        referrerPolicy="no-referrer"
      />
    </span>
    {caption && (
      <figcaption className="text-xs font-medium text-mist-2 text-center leading-relaxed">
        {caption}
      </figcaption>
    )}
  </figure>
);

/** Khỉ chào — màn khóa, đầu trang chủ. */
export const MascotGreeting: React.FC<Omit<MascotProps, 'pose'>> = (props) => (
  <Mascot pose="hello" {...props} />
);

/** Khỉ đang tác nghiệp — trạng thái đang tạo ảnh / đang tải. */
export const MascotWorking: React.FC<Omit<MascotProps, 'pose'>> = (props) => (
  <Mascot pose="camera" {...props} />
);

/** Khỉ gãi đầu — trạng thái trống / không tìm thấy / lỗi nhẹ. */
export const MascotEmpty: React.FC<Omit<MascotProps, 'pose'>> = (props) => (
  <Mascot pose="thinking" {...props} />
);

/** Khỉ ăn mừng — thành công. */
export const MascotCheer: React.FC<Omit<MascotProps, 'pose'>> = (props) => (
  <Mascot pose="cheer" {...props} />
);
