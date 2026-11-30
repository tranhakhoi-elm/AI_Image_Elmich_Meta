import React from 'react';
import { MASCOT_IMAGES } from './mascotImages';
import type { MascotPose } from './Mascot';

/**
 * MonkeySay — bong bóng thoại của khỉ thợ iOhk (chỉ dẫn dạng "khỉ đang nói").
 *
 * Cấu trúc: avatar khỉ TRÒN nhỏ (crop phần đầu từ ảnh pose tương ứng) +
 * bong bóng KÍNH TỐI bo tròn lớn có "đuôi" trỏ về avatar, chữ sáng. Chữ trong bong bóng
 * là lời iOhk nói ở ngôi thứ nhất — xưng "iOhk", gọi người dùng là "bạn",
 * câu ngắn, vui, không lạm dụng (mỗi màn tối đa 1–2 bong bóng).
 *
 * Dùng cho: lời chào/mẹo ở Home, câu chào ở LockScreen, dòng trạng thái khi
 * đang tạo ảnh, trạng thái trống (lịch sử/chat/tìm kiếm) và các đoạn hướng
 * dẫn sẵn có trong workflow.
 */
interface MonkeySayProps {
  /** Dáng khỉ quyết định avatar + sắc thái câu nói. Mặc định 'hello'. */
  pose?: MascotPose;
  /** Câu nói của iOhk (nếu dùng children thì children thắng). */
  text?: string;
  children?: React.ReactNode;
  /** Cỡ avatar tròn (px). */
  avatarSize?: number;
  className?: string;
}

export const MonkeySay: React.FC<MonkeySayProps> = ({
  pose = 'hello',
  text,
  children,
  avatarSize = 44,
  className = '',
}) => (
  <div className={`flex items-start gap-2.5 ${className}`}>
    {/* Avatar khỉ tròn — crop vào phần đầu bằng scale + origin phía trên */}
    <span
      className="block shrink-0 overflow-hidden rounded-full border border-line shadow-card select-none"
      style={{ width: avatarSize, height: avatarSize, backgroundColor: pose === 'astro' ? '#02030A' : '#FFF6E9' }}
      aria-hidden
    >
      <img
        src={MASCOT_IMAGES[pose]}
        alt=""
        draggable={false}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
        style={{ transform: 'scale(1.85)', transformOrigin: '50% 16%' }}
      />
    </span>

    {/* Bong bóng thoại + đuôi trỏ về avatar */}
    <div className="relative flex-1 min-w-0 bg-panel border border-line rounded-[20px] rounded-tl-md shadow-card px-4 py-3">
      <span
        aria-hidden
        className="absolute -left-[7px] top-5 w-3.5 h-3.5 bg-panel border-l border-b border-line rotate-45 rounded-[3px]"
      />
      <p className="spec-label is-brand mb-1">iOhk</p>
      <div className="text-sm text-mist leading-relaxed">
        {children ?? text}
      </div>
    </div>
  </div>
);
