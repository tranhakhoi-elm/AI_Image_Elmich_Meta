import React from 'react';
import { motion } from 'motion/react';
import { Check, ChevronRight, PencilLine } from 'lucide-react';

/**
 * StreamSection — một thẻ (mục) trong dòng chảy của JobShell.
 *
 * 3 trạng thái:
 *  - 'active': thẻ mở, hiển thị nội dung để người dùng thao tác.
 *  - 'done'  : thu gọn thành thanh tóm tắt 1 dòng (✓ + tiêu đề + tóm tắt +
 *              nút Sửa). Chạm vào thanh → gọi `onEdit` để mở lại mục đó.
 *  - 'todo'  : thanh mờ báo mục sắp tới, chưa mở được.
 *
 * Component không giữ state bước — workflow quyết định mục nào đang active
 * (qua state bước sẵn có của nó) và truyền `status` + `onEdit` xuống.
 */
export type StreamSectionStatus = 'active' | 'done' | 'todo';

interface StreamSectionProps {
  /** Số thứ tự hiển thị (1, 2, 3…). */
  index: number;
  title: string;
  icon?: React.ReactNode;
  status: StreamSectionStatus;
  /** Tóm tắt 1 dòng khi thu gọn, vd "Bình EL8315 · Inox + Nhựa · Đã có ảnh gốc". */
  summary?: string;
  /** Gọi khi người dùng chạm thanh tóm tắt / nút Sửa của mục đã xong. */
  onEdit?: () => void;
  children?: React.ReactNode;
}

export const StreamSection: React.FC<StreamSectionProps> = ({
  index,
  title,
  icon,
  status,
  summary,
  onEdit,
  children,
}) => {
  if (status === 'done') {
    return (
      <motion.button
        type="button"
        onClick={onEdit}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full flex items-center gap-3 bg-panel border border-line rounded-tile px-4 py-3 text-left hover:border-line-strong hover:bg-panel-2 transition-colors cursor-pointer group"
      >
        <span className="w-6 h-6 shrink-0 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 flex items-center justify-center">
          <Check size={13} strokeWidth={3} />
        </span>
        <span className="flex-1 min-w-0 flex items-baseline gap-2">
          <span className="text-[13px] font-bold text-mist whitespace-nowrap">
            {index}. {title}
          </span>
          {summary && (
            <span className="text-xs text-mist-2 truncate">{summary}</span>
          )}
        </span>
        <span className="shrink-0 inline-flex items-center gap-1 text-[11px] font-bold text-brand opacity-80 group-hover:opacity-100 transition-opacity">
          <PencilLine size={12} />
          Sửa
        </span>
      </motion.button>
    );
  }

  if (status === 'todo') {
    return (
      <div className="w-full flex items-center gap-3 bg-panel/50 border border-line/60 rounded-tile px-4 py-3 select-none">
        <span className="w-6 h-6 shrink-0 rounded-full border border-line-strong text-mist-3 flex items-center justify-center text-[11px] font-bold">
          {index}
        </span>
        <span className="flex-1 min-w-0 flex items-baseline gap-2">
          <span className="text-[13px] font-bold text-mist-3 whitespace-nowrap">
            {index}. {title}
          </span>
          {summary && (
            <span className="text-xs text-mist-3 truncate">{summary}</span>
          )}
        </span>
        <ChevronRight size={14} className="text-mist-3 shrink-0" />
      </div>
    );
  }

  // status === 'active'
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="bg-panel border border-line rounded-card shadow-card overflow-hidden"
    >
      <header className="flex items-center gap-3 px-4 sm:px-5 pt-4 pb-1">
        <span className="w-7 h-7 shrink-0 rounded-full bg-brand-gradient text-white flex items-center justify-center text-xs font-black shadow-brand">
          {icon ?? index}
        </span>
        <h3 className="text-sm sm:text-[15px] font-bold text-mist">
          {title}
        </h3>
      </header>
      <div className="px-4 sm:px-5 py-4">{children}</div>
    </motion.section>
  );
};
