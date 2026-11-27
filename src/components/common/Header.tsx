import React from 'react';
import { Home, MessageCircle, History, BookOpen } from 'lucide-react';

interface HeaderProps {
  viewMode: 'studio' | 'chat' | 'history';
  onSelectStudio: () => void;
  onSelectChat: () => void;
  onSelectHistory: () => void;
  onOpenHandbook: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  viewMode,
  onSelectStudio,
  onSelectChat,
  onSelectHistory,
  onOpenHandbook,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-panel/85 backdrop-blur-md border-b border-line px-4 py-2 flex items-center justify-between select-none">
      {/* Brand logo & title */}
      <button
        type="button"
        onClick={onSelectStudio}
        className="flex items-center gap-3 hover:opacity-90 transition-opacity text-left cursor-pointer"
      >
        <div className="w-9 h-9 rounded-tile bg-brand-gradient text-white flex items-center justify-center font-black shadow-brand">
          AE
        </div>
        <div>
          <h1 className="text-sm font-bold text-mist tracking-tight leading-tight">
            Ai Image Elmich
          </h1>
          <p className="text-[10px] text-mist-2 leading-none">
            Elmich AI Design Studio
          </p>
        </div>
      </button>

      {/* Navigation tabs (Desktop & Tablet) */}
      <nav className="hidden md:flex items-center gap-1 bg-ink p-1 rounded-xl border border-line">
        <button
          type="button"
          onClick={onSelectStudio}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            viewMode === 'studio'
              ? 'bg-brand-gradient text-white shadow-brand'
              : 'text-mist-2 hover:text-mist hover:bg-panel-2'
          }`}
        >
          <Home size={15} />
          <span>Studio</span>
        </button>

        <button
          type="button"
          onClick={onSelectChat}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            viewMode === 'chat'
              ? 'bg-pink-600 text-white shadow-sm'
              : 'text-mist-2 hover:text-mist hover:bg-panel-2'
          }`}
        >
          <MessageCircle size={15} />
          <span>Trợ Lý Chat AI</span>
        </button>

        <button
          type="button"
          onClick={onSelectHistory}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            viewMode === 'history'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'text-mist-2 hover:text-mist hover:bg-panel-2'
          }`}
        >
          <History size={15} />
          <span>Lịch Sử</span>
        </button>
      </nav>

      {/* Action buttons (Right side) */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenHandbook}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-ink hover:bg-panel-2 border border-line text-xs font-bold text-mist-2 hover:text-mist transition-all cursor-pointer"
          title="Xem Handbook & Hướng dẫn kỹ thuật"
        >
          <BookOpen size={15} className="text-brand" />
          <span className="hidden sm:inline">Sổ Tay (Handbook)</span>
        </button>
      </div>
    </header>
  );
};
