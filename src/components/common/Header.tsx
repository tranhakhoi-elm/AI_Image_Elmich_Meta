import React from 'react';
import { Home, MessageCircle, History, BookOpen, Search } from 'lucide-react';

interface HeaderProps {
  viewMode: 'studio' | 'chat' | 'history';
  onSelectStudio: () => void;
  onSelectChat: () => void;
  onSelectHistory: () => void;
  onOpenHandbook: () => void;
  /** Mở bảng lệnh Cmd+K — khi có, Header hiện nút tìm kiếm kèm keycap ⌘K. */
  onOpenCommandPalette?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  viewMode,
  onSelectStudio,
  onSelectChat,
  onSelectHistory,
  onOpenHandbook,
  onOpenCommandPalette,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-ink/90 backdrop-blur-sm border-b border-line px-4 py-2 flex items-center justify-between select-none">
      {/* Brand logo & title */}
      <button
        type="button"
        onClick={onSelectStudio}
        className="flex items-center gap-3 hover:opacity-90 transition-opacity text-left cursor-pointer"
      >
        <div className="w-9 h-9 rounded-xl bg-brand-gradient text-white flex items-center justify-center font-display font-bold shadow-brand">
          AE
        </div>
        <div>
          <h1 className="text-[15px] font-display font-bold text-mist tracking-tight leading-tight">
            Ai Image Elmich
          </h1>
          <p className="spec-label">Elmich AI Design Studio</p>
        </div>
      </button>

      {/* Navigation tabs (Desktop & Tablet) — dạng pill */}
      <nav className="hidden md:flex items-center gap-1 bg-panel p-1 rounded-full border border-line shadow-card">
        <button
          type="button"
          onClick={onSelectStudio}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
            viewMode === 'studio'
              ? 'bg-brand text-white shadow-brand'
              : 'text-mist-2 hover:text-mist hover:bg-panel-2'
          }`}
        >
          <Home size={15} />
          <span>Studio</span>
        </button>

        <button
          type="button"
          onClick={onSelectChat}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
            viewMode === 'chat'
              ? 'bg-brand text-white shadow-brand'
              : 'text-mist-2 hover:text-mist hover:bg-panel-2'
          }`}
        >
          <MessageCircle size={15} />
          <span>Trợ Lý Chat AI</span>
        </button>

        <button
          type="button"
          onClick={onSelectHistory}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
            viewMode === 'history'
              ? 'bg-brand text-white shadow-brand'
              : 'text-mist-2 hover:text-mist hover:bg-panel-2'
          }`}
        >
          <History size={15} />
          <span>Lịch Sử</span>
        </button>
      </nav>

      {/* Action buttons (Right side) */}
      <div className="flex items-center gap-2">
        {onOpenCommandPalette && (
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="flex items-center gap-2.5 pl-3.5 pr-2 py-1.5 rounded-full bg-panel hover:bg-panel-2 border border-line shadow-card text-xs font-medium text-mist-3 hover:text-mist-2 transition-all cursor-pointer"
            title="Mở bảng lệnh (Cmd+K)"
          >
            <Search size={14} />
            <span className="hidden lg:inline">Tìm công cụ, lệnh…</span>
            <span className="keycap">⌘K</span>
          </button>
        )}
        <button
          type="button"
          onClick={onOpenHandbook}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-panel hover:bg-panel-2 border border-line shadow-card text-xs font-bold text-mist-2 hover:text-mist transition-all cursor-pointer"
          title="Xem Handbook & Hướng dẫn kỹ thuật"
        >
          <BookOpen size={15} className="text-brand" />
          <span className="hidden sm:inline">Sổ Tay (Handbook)</span>
        </button>
      </div>
    </header>
  );
};
