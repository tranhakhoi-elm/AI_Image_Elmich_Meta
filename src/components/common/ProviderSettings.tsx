import React, { useEffect, useState } from 'react';
import { Sparkles, X } from 'lucide-react';

/**
 * Nút nổi + modal thông tin nhà cung cấp AI. App chạy META-ONLY: toàn bộ AI
 * qua Meta Model API (ảnh: Muse Image 1.0, chữ/suy luận: Muse Spark 1.3).
 * API key KHÔNG nhập trong app — proxy phía server lấy từ biến môi trường
 * META_MODEL_API_KEY (khai báo trên Vercel). Modal này chỉ để thông tin.
 */
export const ProviderSettingsButton: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  // Dọn key/provider cũ từng lưu ở trình duyệt bởi các bản trước (nay không
  // còn được đọc nữa: key chỉ ở phía server, provider luôn là META).
  useEffect(() => {
    try {
      localStorage.removeItem('elmich_meta_api_key');
      localStorage.removeItem('elmich_ai_provider');
    } catch {
      /* bỏ qua khi localStorage không khả dụng */
    }
  }, []);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed top-3 right-[60px] z-40 h-10 px-3 rounded-full bg-panel border border-line text-brand hover:bg-panel-2 flex items-center gap-2 shadow-card transition-colors"
        title="App đang chạy bằng Meta Model API"
      >
        <Sparkles size={16} />
        <span className="text-[12px] font-semibold text-mist">Meta AI</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[90] bg-ink/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setIsOpen(false)}>
          <div
            className="w-full max-w-md bg-panel border border-line rounded-[24px] shadow-pop p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-mist font-display font-bold text-[17px]">Nhà cung cấp AI</h3>
                <p className="text-mist-2 text-[13px] mt-1 leading-relaxed">
                  Toàn bộ app chạy bằng <span className="text-mist font-semibold">Meta Model API</span>:
                  tạo/sửa ảnh bằng <span className="text-mist font-semibold">Muse Image 1.0</span>,
                  phân tích, gợi ý, suy luận prompt và chat bằng{' '}
                  <span className="text-mist font-semibold">Muse Spark 1.3</span>.
                  Chất lượng ảnh xuất ra luôn cố định ở mức 2K.
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-panel-3 text-mist-3 hover:text-mist shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            <div className="bg-panel-2 border border-line rounded-xl px-4 py-3">
              <div className="text-mist font-semibold text-[13px] mb-1">API key</div>
              <p className="text-mist-2 text-[12px] leading-relaxed">
                Key được cấu hình phía server qua biến môi trường{' '}
                <span className="text-mist font-mono">META_MODEL_API_KEY</span>{' '}
                (Vercel → Settings → Environment Variables) — không cần nhập key
                trong app. Lưu ý: Muse Image chỉ nhận key dạng trả-theo-lượt
                (pay-as-you-go) đã bật Billing tại dev.meta.ai.
              </p>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="w-full mt-5 bg-brand-gradient hover:brightness-110 text-white font-display font-bold text-[14px] rounded-full py-2.5 shadow-brand transition-all"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </>
  );
};
