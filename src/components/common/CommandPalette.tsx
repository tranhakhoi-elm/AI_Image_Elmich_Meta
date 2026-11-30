import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { History, Home, MessageCircle, Search } from 'lucide-react';
import type { AppTile } from './AppHomeScreen';

/**
 * CommandPalette — bảng lệnh Cmd+K / Ctrl+K kiểu Raycast (giai đoạn 2a).
 *
 * Gõ để lọc, ↑/↓ để chọn, Enter để chạy, Esc để đóng. Lệnh gồm: về Trang
 * chủ, mở Trợ lý Chat, mở Lịch sử, và chuyển thẳng tới từng công cụ trong
 * APP_TOOLS. Component chỉ ĐIỀU HƯỚNG — mọi handler do App.tsx truyền vào
 * (dùng lại handleSelectTool / setViewMode sẵn có), không chứa logic
 * nghiệp vụ.
 */
interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  tools: AppTile[];
  onSelectTool: (id: string) => void;
  onSelectChat: () => void;
  onSelectHistory: () => void;
  onSelectHome: () => void;
}

interface PaletteCommand {
  id: string;
  group: string;
  title: string;
  icon: React.ReactNode;
  run: () => void;
}

/** Bỏ dấu tiếng Việt để gõ không dấu vẫn tìm thấy ("nen trang" → "Ảnh nền trắng"). */
const normalize = (s: string): string =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd');

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  tools,
  onSelectTool,
  onSelectChat,
  onSelectHistory,
  onSelectHome,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const commands = useMemo<PaletteCommand[]>(() => {
    const nav: PaletteCommand[] = [
      {
        id: 'nav-home',
        group: 'Điều hướng',
        title: 'Trang chủ — danh sách công cụ',
        icon: <Home size={17} />,
        run: onSelectHome,
      },
      {
        id: 'nav-chat',
        group: 'Điều hướng',
        title: 'Trợ lý Chat AI',
        icon: <MessageCircle size={17} />,
        run: onSelectChat,
      },
      {
        id: 'nav-history',
        group: 'Điều hướng',
        title: 'Lịch sử',
        icon: <History size={17} />,
        run: onSelectHistory,
      },
    ];
    const toolCommands: PaletteCommand[] = tools.map((t) => ({
      id: `tool-${t.id}`,
      group: 'Công cụ',
      title: t.title,
      icon: t.icon,
      run: () => onSelectTool(t.id),
    }));
    return [...nav, ...toolCommands];
  }, [tools, onSelectTool, onSelectChat, onSelectHistory, onSelectHome]);

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return commands;
    return commands.filter((c) => normalize(c.title).includes(q));
  }, [commands, query]);

  // Mở bảng lệnh → reset trạng thái + focus ô gõ.
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      const t = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  // Giữ mục đang chọn trong tầm nhìn khi di chuyển bằng phím.
  useEffect(() => {
    if (!isOpen) return;
    listRef.current
      ?.querySelector(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, isOpen]);

  if (!isOpen) return null;

  const runCommand = (cmd: PaletteCommand) => {
    cmd.run();
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) =>
        filtered.length ? (i - 1 + filtered.length) % filtered.length : 0,
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const cmd = filtered[activeIndex];
      if (cmd) runCommand(cmd);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  let lastGroup = '';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15 }}
      className="fixed inset-0 z-[90] bg-[#010208]/60 backdrop-blur-[2px] flex items-start justify-center px-3 pt-[12vh]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Bảng lệnh"
    >
      <motion.div
        initial={{ opacity: 0, y: -8, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        className="w-full max-w-xl bg-panel border border-line rounded-[24px] shadow-pop overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Ô gõ lệnh */}
        <div className="flex items-center gap-3 px-4 border-b border-line">
          <Search size={17} className="text-mist-3 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Gõ tên công cụ hoặc lệnh…"
            className="flex-1 bg-transparent py-3.5 text-sm text-mist placeholder:text-mist-3 outline-none"
          />
          <span className="keycap">ESC</span>
        </div>

        {/* Danh sách lệnh */}
        <div ref={listRef} className="max-h-[46vh] overflow-y-auto custom-scrollbar py-2">
          {filtered.length === 0 && (
            <p className="px-4 py-6 text-center text-sm text-mist-2">
              Khỉ thợ chưa tìm thấy lệnh nào khớp “{query}”.
            </p>
          )}
          {filtered.map((cmd, idx) => {
            const groupHeader =
              cmd.group !== lastGroup ? ((lastGroup = cmd.group), cmd.group) : null;
            const isActive = idx === activeIndex;
            return (
              <React.Fragment key={cmd.id}>
                {groupHeader && (
                  <p className="spec-label px-4 pt-2.5 pb-1.5">{groupHeader}</p>
                )}
                <button
                  type="button"
                  data-index={idx}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => runCommand(cmd)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-brand-soft text-mist'
                      : 'text-mist-2 hover:text-mist'
                  }`}
                >
                  <span
                    className={`w-8 h-8 shrink-0 rounded-xl border flex items-center justify-center [&_svg]:w-[17px] [&_svg]:h-[17px] ${
                      isActive
                        ? 'bg-panel-3 border-brand/40 text-brand-deep'
                        : 'bg-panel-2 border-line text-mist-2'
                    }`}
                  >
                    {cmd.icon}
                  </span>
                  <span className="flex-1 min-w-0 truncate font-medium">
                    {cmd.title}
                  </span>
                  {isActive && <span className="keycap">↵</span>}
                </button>
              </React.Fragment>
            );
          })}
        </div>

        {/* Chân bảng lệnh — gợi ý phím */}
        <div className="flex items-center gap-4 px-4 py-2.5 border-t border-line bg-panel-2">
          <span className="inline-flex items-center gap-1.5">
            <span className="keycap">↑</span>
            <span className="keycap">↓</span>
            <span className="text-[11px] text-mist-3">chọn</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="keycap">↵</span>
            <span className="text-[11px] text-mist-3">mở</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="keycap">ESC</span>
            <span className="text-[11px] text-mist-3">đóng</span>
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
};
