import React, { useEffect, useMemo, useState } from 'react';

/**
 * ConfettiBurst — bắn confetti nhẹ khi một job tạo ảnh xong / được chấm
 * "Rất tốt!". Tự viết bằng CSS thuần (keyframes `confetti-fall` trong
 * index.css), ~14 mảnh giấy màu kẹo rơi từ mép trên của vùng chứa, chạy
 * 1 lần ~1.2s rồi tự dọn — không thư viện ngoài, không chặn thao tác
 * (pointer-events: none, lớp phủ tuyệt đối nên cha cần `relative`).
 *
 * Cách dùng: tăng `burstKey` mỗi lần muốn bắn; burstKey = 0 là chưa bắn.
 */
const CANDY_COLORS = ['#7C5CFF', '#38E1FF', '#FFC93C', '#2FE8A8', '#FF7EB6', '#9D8CFF'];

interface ConfettiPiece {
  left: string;
  width: number;
  height: number;
  color: string;
  delay: string;
  drift: string;
  spin: string;
  round: boolean;
}

interface ConfettiBurstProps {
  burstKey: number;
}

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ burstKey }) => {
  const [visibleKey, setVisibleKey] = useState(0);

  useEffect(() => {
    if (burstKey === 0) return;
    setVisibleKey(burstKey);
    const timer = setTimeout(() => setVisibleKey(0), 1400);
    return () => clearTimeout(timer);
  }, [burstKey]);

  // Mảnh giấy sinh tất định theo burstKey (không dùng Math.random để
  // tránh re-render ra hình khác nhau giữa chừng).
  const pieces = useMemo<ConfettiPiece[]>(() => {
    if (visibleKey === 0) return [];
    return Array.from({ length: 14 }, (_, i) => {
      const seed = (visibleKey * 31 + i * 47) % 100;
      const seed2 = (visibleKey * 17 + i * 29) % 100;
      return {
        left: `${(seed * 0.97).toFixed(1)}%`,
        width: 6 + (seed % 5),
        height: 8 + (seed2 % 6),
        color: CANDY_COLORS[i % CANDY_COLORS.length],
        delay: `${(seed2 % 25) / 100}s`,
        drift: `${((seed - 50) * 1.6).toFixed(0)}px`,
        spin: `${240 + seed2 * 4}deg`,
        round: i % 4 === 0,
      };
    });
  }, [visibleKey]);

  if (visibleKey === 0) return null;

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-20" aria-hidden>
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{
            left: p.left,
            width: p.width,
            height: p.height,
            backgroundColor: p.color,
            animationDelay: p.delay,
            borderRadius: p.round ? '50%' : '2px',
            ['--confetti-drift' as string]: p.drift,
            ['--confetti-spin' as string]: p.spin,
          }}
        />
      ))}
    </div>
  );
};
