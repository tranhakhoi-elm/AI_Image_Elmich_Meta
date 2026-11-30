import React from 'react';
import { MASCOT_IMAGES } from './mascotImages';

/**
 * Mascot — "khỉ thợ" Elmich, linh hồn hoạt hình của app (giai đoạn 2a).
 *
 * 9 dáng (pose) có sẵn trong public/mascot/ — nhân vật PHẲNG 2D chốt
 * 2026-11-28 (áo mint in chuối, quần be, mũ tím đội lệch, tất cầu vồng):
 *  - hello    : vẫy tay chào      → màn khóa, đầu trang chủ, chat trống
 *  - camera   : cầm máy ảnh       → trạng thái đang tạo ảnh
 *  - thinking : gãi đầu suy nghĩ  → không tìm thấy / cần suy nghĩ
 *  - cheer    : giơ ngón cái      → thành công / ăn mừng
 *  - laugh    : cười vui          → mẹo vui ở trang chủ
 *  - love     : mắt trái tim      → khen ảnh đẹp / đánh giá tốt
 *  - wow      : ngạc nhiên        → kết quả vừa tạo xong
 *  - sleepy   : buồn ngủ          → trạng thái trống lâu / lịch sử trống
 *  - proud    : tự hào            → hoàn thành job / nút "Rất tốt!"
 *
 * 10 pose màu A vẽ trên nền kem sáng #FFF6E9 (cố ý KHÔNG tách nền):
 * component hiển thị ảnh trong khung bo tròn lớn như một "sticker card"
 * nổi trên nền vũ trụ tối. Riêng pose 'astro' (phi hành gia, bản v2 nền
 * galaxy sâu #02030A) vẽ trên nền vũ trụ nên khung dùng nền #02030A và
 * hiệu ứng lơ lửng `animate-float` — dùng làm hero ở màn khóa, trang
 * chủ và modal đang tải. Mascot chỉ sống ở các điểm chạm (chào, chờ,
 * trống, mừng) — TUYỆT ĐỐI không đè lên vùng xem ảnh kết quả.
 */
export type MascotPose =
  | 'hello' | 'camera' | 'thinking' | 'cheer'
  | 'laugh' | 'love' | 'wow' | 'sleepy' | 'proud' | 'work'
  | 'astro';

interface MascotProps {
  pose: MascotPose;
  /** Cạnh khung vuông (px). */
  size?: number;
  /** Dòng chữ thân thiện đi kèm dưới sticker (tùy chọn). */
  caption?: string;
  className?: string;
  /** Lơ lửng không trọng lực thay cho nhịp "thở" (dành cho pose astro hero). */
  float?: boolean;
}

export const Mascot: React.FC<MascotProps> = ({
  pose,
  size = 96,
  caption,
  className = '',
  float = false,
}) => (
  <figure className={`inline-flex flex-col items-center gap-2 ${className}`}>
    <span
      className={`block shrink-0 overflow-hidden rounded-[22px] border border-line shadow-card select-none mascot-hover ${float ? 'animate-float' : 'animate-bob'}`}
      style={{ width: size, height: size, backgroundColor: pose === 'astro' ? '#02030A' : '#FFF6E9' }}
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

/** Khỉ cười vui — mẹo vui, điểm chạm nhẹ nhàng. */
export const MascotLaugh: React.FC<Omit<MascotProps, 'pose'>> = (props) => (
  <Mascot pose="laugh" {...props} />
);

/** Khỉ mắt trái tim — khen ảnh đẹp / đánh giá tốt. */
export const MascotLove: React.FC<Omit<MascotProps, 'pose'>> = (props) => (
  <Mascot pose="love" {...props} />
);

/** Khỉ ngạc nhiên — kết quả vừa tạo xong. */
export const MascotWow: React.FC<Omit<MascotProps, 'pose'>> = (props) => (
  <Mascot pose="wow" {...props} />
);

/** Khỉ buồn ngủ — trạng thái trống lâu / lịch sử trống. */
export const MascotSleepy: React.FC<Omit<MascotProps, 'pose'>> = (props) => (
  <Mascot pose="sleepy" {...props} />
);

/** Khỉ tự hào — hoàn thành job / được chấm "Rất tốt!". */
export const MascotProud: React.FC<Omit<MascotProps, 'pose'>> = (props) => (
  <Mascot pose="proud" {...props} />
);

/** Khỉ phi hành gia — hero theme vũ trụ: màn khóa, trang chủ, đang tải. */
export const MascotAstro: React.FC<Omit<MascotProps, 'pose'>> = (props) => (
  <Mascot pose="astro" float {...props} />
);
