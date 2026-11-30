import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Banana, ChevronRight, Clock3, History, MessageCircle, Search, Sparkles, Star } from 'lucide-react';
import { MascotAstro } from './Mascot';
import { MonkeySay } from './MonkeySay';
import { CosmicDecor } from './CosmicDecor';

/** Mẹo dùng app do iOhk "mách" ở bong bóng thoại đầu trang — xoay vòng
 *  theo ngày trong tuần (cách đơn giản, không cần state lưu trữ). */
const MONKEY_TIPS = [
  'Để iOhk mách nè: bấm Cmd+K (hoặc Ctrl+K) là tìm công cụ vèo vèo, khỏi cuộn tìm!',
  'Để iOhk mách nè: ảnh nào ưng thì bấm “Rất tốt!” trong thẻ kết quả — iOhk sẽ học gu của dòng sản phẩm đó cho những lần sau.',
  'Để iOhk mách nè: ghim 2 ảnh kết quả là so sánh được cạnh nhau trước khi chốt bản cuối đó.',
  'Để iOhk mách nè: vào Lịch sử, bấm “Mở lại để sửa tiếp” là lấy lại nguyên cài đặt của ảnh cũ, khỏi làm lại từ đầu.',
];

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

/** Màu kẹo cho icon-chip theo NHÓM công cụ (phương án B — mỗi nhóm 1 màu,
 *  giữ nhất quán trong nhóm thay vì mỗi công cụ 1 màu như trước). */
const GROUP_CHIP: Record<string, string> = {
  'Ảnh sản phẩm': 'bg-sky text-white',
  'Bao bì': 'bg-banana text-[#33270A]',
  'Tiện ích': 'bg-mint text-white',
  'Khác': 'bg-blush text-white',
};

/** Chấm màu nhỏ cạnh tiêu đề nhóm — cùng hệ màu với icon-chip của nhóm. */
const GROUP_DOT: Record<string, string> = {
  'Ảnh sản phẩm': 'bg-sky',
  'Bao bì': 'bg-banana',
  'Tiện ích': 'bg-mint',
  'Khác': 'bg-blush',
};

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
        {/* Tiêu đề + khỉ thợ chào bằng bong bóng thoại + trang trí bay nhẹ */}
        <div className="relative flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-5 text-center sm:text-left">
          {/* Decor vũ trụ: hành tinh có vành + sao nhấp nháy sau cụm hero */}
          <CosmicDecor meteor={false} />
          {/* Chi tiết trang trí bay nhẹ — chỉ trang trí, không che nội dung */}
          <Sparkles size={22} className="hidden sm:block absolute -top-2 left-[6%] text-banana opacity-60 animate-bob pointer-events-none" aria-hidden />
          <Banana size={26} className="hidden sm:block absolute top-16 right-[4%] text-banana opacity-50 animate-bob pointer-events-none" style={{ animationDelay: '0.9s' }} aria-hidden />
          <Star size={16} className="hidden sm:block absolute -bottom-1 left-[16%] text-blush opacity-60 animate-bob pointer-events-none" style={{ animationDelay: '1.7s' }} aria-hidden />
          <Sparkles size={15} className="hidden sm:block absolute top-2 right-[18%] text-sky opacity-50 animate-bob pointer-events-none" style={{ animationDelay: '2.4s' }} aria-hidden />
          <MascotAstro size={152} className="shrink-0" />
          <div className="space-y-3 max-w-xl">
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-cosmic-gradient tracking-tight">
              Ai Image Elmich Studio
            </h2>
            <MonkeySay
              pose="laugh"
              className="text-left"
              text={`Chào bạn, khỉ thợ sẵn sàng rồi! Chọn một công cụ bên dưới là mình bắt đầu việc ngay. ${MONKEY_TIPS[new Date().getDay() % MONKEY_TIPS.length]}`}
            />
          </div>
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
            className="w-full bg-panel border border-line rounded-full shadow-card pl-11 pr-4 py-3.5 text-sm text-mist placeholder:text-mist-3 outline-none focus:border-brand/70 transition-colors"
          />
        </div>

        {/* Việc gần đây */}
        {!normalizedQuery && recentJobs && recentJobs.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-3 px-0.5">
              <Clock3 size={13} className="text-mist-3" />
              <h3 className="spec-label">Việc gần đây</h3>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {recentJobs.map((job) => (
                <motion.button
                  key={job.id}
                  type="button"
                  onClick={onSelectHistory}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-3 bg-panel border border-line rounded-[20px] shadow-card p-2.5 text-left hover:border-line-strong hover:bg-panel-2 transition-colors cursor-pointer"
                >
                  <img
                    src={job.imageUrl}
                    alt={job.productName}
                    className="w-12 h-12 rounded-xl object-cover border border-line shrink-0 bg-ink"
                    referrerPolicy="no-referrer"
                  />
                  <span className="min-w-0">
                    <span className="block text-xs font-bold text-mist truncate">
                      {job.productName || 'Sản phẩm'}
                    </span>
                    <span className="block text-[11px] text-mist-2 truncate">
                      {job.toolTitle}
                    </span>
                    <span className="block font-mono text-[10px] text-mist-3">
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
            <h3 className="spec-label mb-3 px-0.5 flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${GROUP_DOT[group.name] ?? 'bg-blush'}`} />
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
                    className={`w-12 h-12 shrink-0 rounded-tile ${GROUP_CHIP[group.name] ?? 'bg-blush text-white'} flex items-center justify-center shadow-card`}
                  >
                    {tool.icon}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center gap-1 text-[15px] font-display font-bold text-mist leading-snug">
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
                  <span className="w-12 h-12 shrink-0 rounded-tile bg-mint text-white flex items-center justify-center shadow-card">
                    <History size={24} />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center gap-1 text-[15px] font-display font-bold text-mist leading-snug">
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
          <div className="max-w-md w-full mx-auto py-8">
            <MonkeySay
              pose="thinking"
              text={`iOhk tìm hoài chưa thấy công cụ nào khớp “${query}” hết… Bạn thử từ khoá khác ngắn hơn, ví dụ “bao bì” hay “nền trắng” nha!`}
            />
          </div>
        )}

        {/* Trợ lý Chat AI */}
        <motion.button
          type="button"
          onClick={onSelectChat}
          whileTap={{ scale: 0.98 }}
          className="w-full flex items-center justify-center gap-2.5 sm:gap-3 min-h-[56px] rounded-full bg-banana text-[#33270A] shadow-card hover:brightness-105 transition-all cursor-pointer"
        >
          <MessageCircle size={24} className="sm:w-[28px] sm:h-[28px]" />
          <span className="font-display font-bold text-base sm:text-lg">Trợ lý Chat Tư Vấn Đồ Họa AI</span>
        </motion.button>
      </div>
    </div>
  );
};
