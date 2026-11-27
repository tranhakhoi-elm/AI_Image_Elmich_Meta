import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronRight, Clock3, History, MessageCircle, Search } from 'lucide-react';

export interface AppTile {
  id: string;
  icon: React.ReactNode;
  title: string;
  color: string; // class Tailwind nền màu đặc (vd: 'bg-blue-500')
}

/** Một "việc gần đây" hiển thị ở đầu màn hình chính (lấy từ gallery sẵn có). */
export interface RecentJob {
  id: string;
  imageUrl: string;
  productName: string;
  toolTitle: string;
  timestamp: number;
}

interface AppHomeScreenProps {
  tools: AppTile[];
  onSelectTool: (id: string) => void;
  onSelectChat: () => void;
  onSelectHistory: () => void;
  /** Việc đã làm gần đây (ảnh mới nhất trong gallery) — bấm vào mở Lịch sử. */
  recentJobs?: RecentJob[];
}

/** Mô tả + nhóm cho từng công cụ — dữ liệu trình bày của riêng màn hình chính. */
const TOOL_META: Record<string, { description: string; group: string }> = {
  WHITE_BG_RETOUCH: { description: 'Tách nền trắng tinh chuẩn sàn TMĐT, khôi phục đúng chất liệu sản phẩm', group: 'Ảnh sản phẩm' },
  STUDIO: { description: 'Ảnh studio nền trơn tone-sur-tone với bục và ánh sáng 3 điểm', group: 'Ảnh sản phẩm' },
  CONCEPT: { description: 'Đặt sản phẩm vào không gian sống: bếp, bàn ăn, phòng khách…', group: 'Ảnh sản phẩm' },
  COLOR_CHANGE: { description: 'Đổi màu từng bộ phận theo mã màu hoặc ảnh mẫu', group: 'Ảnh sản phẩm' },
  '3D_TO_REAL_WHITE_BG': { description: 'Biến bản render 3D thành ảnh chụp studio thật trên nền trắng', group: 'Ảnh sản phẩm' },
  PACKAGING_MOCKUP: { description: 'Dựng mockup hộp 3D từ bản thiết kế phẳng 5 mặt', group: 'Bao bì' },
  TRANSLATE_PACKAGING: { description: 'Dịch toàn bộ chữ Anh trên bao bì sang tiếng Việt, giữ nguyên layout', group: 'Bao bì' },
  PACKAGING_CHECK: { description: 'Đối chiếu thiết kế bao bì với dữ liệu Excel chuẩn của R&D', group: 'Bao bì' },
  BARCODE_QR_GENERATOR: { description: 'Tạo mã vạch Code 128, EAN-13 và mã QR — xuất file SVG', group: 'Tiện ích' },
  TRACING_ASSISTANT: { description: 'Làm nét ảnh / logo bị mờ để đồ lại thành vector', group: 'Tiện ích' },
  LINE_ART: { description: 'Chuyển ảnh thành bản vẽ nét đen trắng kiểu CAD / sách hướng dẫn', group: 'Tiện ích' },
};

const GROUP_ORDER = ['Ảnh sản phẩm', 'Bao bì', 'Tiện ích', 'Khác'];

const formatJobTime = (ts: number): string => {
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
    }).format(new Date(ts));
  } catch {
    return '';
  }
};

/**
 * Màn hình chính sau khi mở khóa — bản làm mới giai đoạn 1:
 * ô tìm kiếm lọc công cụ, mục "Việc gần đây" (từ gallery), và lưới THẺ LỚN
 * (icon + tên + mô tả) nhóm theo Ảnh sản phẩm / Bao bì / Tiện ích.
 * Thay cho lưới icon springboard cũ.
 */
export const AppHomeScreen: React.FC<AppHomeScreenProps> = ({
  tools,
  onSelectTool,
  onSelectChat,
  onSelectHistory,
  recentJobs,
}) => {
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();
  const visibleTools = useMemo(() => {
    if (!normalizedQuery) return tools;
    return tools.filter((t) => {
      const meta = TOOL_META[t.id];
      return (
        t.title.toLowerCase().includes(normalizedQuery) ||
        (meta?.description.toLowerCase().includes(normalizedQuery) ?? false)
      );
    });
  }, [tools, normalizedQuery]);

  const groups = useMemo(() => {
    const byGroup = new Map<string, AppTile[]>();
    for (const t of visibleTools) {
      const g = TOOL_META[t.id]?.group ?? 'Khác';
      if (!byGroup.has(g)) byGroup.set(g, []);
      byGroup.get(g)!.push(t);
    }
    return GROUP_ORDER.filter((g) => byGroup.has(g)).map((g) => ({
      name: g,
      items: byGroup.get(g)!,
    }));
  }, [visibleTools]);

  return (
    <div className="flex-1 w-full overflow-y-auto custom-scrollbar px-3 sm:px-6 py-6 sm:py-10 pb-24 md:pb-12">
      <div className="mx-auto w-full max-w-5xl flex flex-col gap-7 animate-rise">
        {/* Tiêu đề */}
        <div className="text-center space-y-1.5">
          <h2 className="text-2xl sm:text-3xl font-black text-mist tracking-tight">
            Ai Image Elmich Studio
          </h2>
          <p className="text-xs sm:text-sm text-mist-2">
            Hệ thống thiết kế đồ họa & kiểm định bao bì gia dụng thông minh
          </p>
        </div>

        {/* Tìm kiếm công cụ */}
        <div className="relative max-w-xl w-full mx-auto">
          <Search
            size={17}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-mist-3 pointer-events-none"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm công cụ… ví dụ: bao bì, nền trắng, màu"
            className="w-full bg-panel border border-line rounded-2xl pl-11 pr-4 py-3.5 text-sm text-mist placeholder:text-mist-3 outline-none focus:border-brand/70 shadow-card transition-colors"
          />
        </div>

        {/* Việc gần đây */}
        {!normalizedQuery && recentJobs && recentJobs.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-3 px-0.5">
              <Clock3 size={14} className="text-brand" />
              <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-mist-2">
                Việc gần đây
              </h3>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {recentJobs.map((job) => (
                <motion.button
                  key={job.id}
                  type="button"
                  onClick={onSelectHistory}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-3 bg-panel border border-line rounded-tile p-2.5 text-left hover:border-line-strong hover:bg-panel-2 transition-colors cursor-pointer"
                >
                  <img
                    src={job.imageUrl}
                    alt={job.productName}
                    className="w-12 h-12 rounded-lg object-cover border border-line shrink-0 bg-ink"
                    referrerPolicy="no-referrer"
                  />
                  <span className="min-w-0">
                    <span className="block text-xs font-bold text-mist truncate">
                      {job.productName || 'Sản phẩm'}
                    </span>
                    <span className="block text-[11px] text-mist-2 truncate">
                      {job.toolTitle}
                    </span>
                    <span className="block text-[10px] text-mist-3">
                      {formatJobTime(job.timestamp)}
                    </span>
                  </span>
                </motion.button>
              ))}
            </div>
          </section>
        )}

        {/* Các nhóm công cụ — thẻ lớn */}
        {groups.map((group) => (
          <section key={group.name}>
            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-mist-2 mb-3 px-0.5">
              {group.name}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {group.items.map((tool) => (
                <motion.button
                  key={tool.id}
                  type="button"
                  onClick={() => onSelectTool(tool.id)}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-start gap-3.5 bg-panel border border-line rounded-card shadow-card p-4 text-left hover:border-line-strong hover:bg-panel-2 transition-colors cursor-pointer group"
                >
                  <span
                    className={`w-12 h-12 shrink-0 rounded-tile ${tool.color} text-white flex items-center justify-center shadow-lg`}
                  >
                    {tool.icon}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center gap-1 text-sm font-bold text-mist leading-snug">
                      {tool.title}
                      <ChevronRight
                        size={14}
                        className="text-mist-3 group-hover:text-brand group-hover:translate-x-0.5 transition-all shrink-0"
                      />
                    </span>
                    <span className="block mt-1 text-xs leading-relaxed text-mist-2">
                      {TOOL_META[tool.id]?.description ?? ''}
                    </span>
                  </span>
                </motion.button>
              ))}

              {group.name === 'Tiện ích' && (
                <motion.button
                  type="button"
                  onClick={onSelectHistory}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-start gap-3.5 bg-panel border border-line rounded-card shadow-card p-4 text-left hover:border-line-strong hover:bg-panel-2 transition-colors cursor-pointer group"
                >
                  <span className="w-12 h-12 shrink-0 rounded-tile bg-gray-500 text-white flex items-center justify-center shadow-lg">
                    <History size={24} />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center gap-1 text-sm font-bold text-mist leading-snug">
                      Lịch sử
                      <ChevronRight
                        size={14}
                        className="text-mist-3 group-hover:text-brand group-hover:translate-x-0.5 transition-all shrink-0"
                      />
                    </span>
                    <span className="block mt-1 text-xs leading-relaxed text-mist-2">
                      Xem lại mọi ảnh đã tạo, đánh giá và dùng lại cài đặt
                    </span>
                  </span>
                </motion.button>
              )}
            </div>
          </section>
        ))}

        {normalizedQuery && visibleTools.length === 0 && (
          <p className="text-center text-sm text-mist-2 py-8">
            Không tìm thấy công cụ nào khớp “{query}”.
          </p>
        )}

        {/* Trợ lý Chat AI */}
        <motion.button
          type="button"
          onClick={onSelectChat}
          whileTap={{ scale: 0.98 }}
          className="w-full flex items-center justify-center gap-2.5 sm:gap-3 min-h-[56px] rounded-card bg-gradient-to-r from-pink-600 to-rose-600 text-white shadow-pop hover:brightness-110 transition-all cursor-pointer"
        >
          <MessageCircle size={24} className="sm:w-[28px] sm:h-[28px]" />
          <span className="font-bold text-sm sm:text-base">Trợ lý Chat Tư Vấn Đồ Họa AI</span>
        </motion.button>
      </div>
    </div>
  );
};
