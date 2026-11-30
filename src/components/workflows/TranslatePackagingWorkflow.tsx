import React, { useState } from 'react';
import { ArrowLeft, Languages, Download, Loader2, Sparkles } from 'lucide-react';
import { editProductImage } from '../../../services/geminiService';
import { resizeImage } from '../../utils/imageUtils';
import { JobShell } from '../stream/JobShell';

interface TranslatePackagingWorkflowProps {
  onBackToMenu?: () => void;
  setAlertMessage?: (msg: string | null) => void;
}

/**
 * Workflow — Dịch bao bì tự động (TRANSLATE_PACKAGING), component tự quản
 * ở cột chính. Đã bọc JobShell ở mức khung header + đổi tông sáng B:
 * component không nhận settings.productName nên header dùng chuỗi tiêu đề
 * mô tả của công cụ và KHÔNG truyền onProductNameChange; toàn bộ nội dung
 * + state nội bộ bên trong giữ nguyên như bản cũ.
 */
export const TranslatePackagingWorkflow: React.FC<TranslatePackagingWorkflowProps> = ({
  onBackToMenu,
  setAlertMessage
}) => {
  const [translateImageBase64, setTranslateImageBase64] = useState<string | null>(null);
  const [translatedImageURL, setTranslatedImageURL] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState<boolean>(false);

  const handleTranslatePackaging = async () => {
    if (!translateImageBase64) return;
    setIsTranslating(true);
    if (setAlertMessage) setAlertMessage(null);
    try {
      const prompt = "Recreate this exact packaging design perfectly. Keep the exact same dieline (cut lines), background graphics, and colors. However, translate all the English text on the packaging into Vietnamese.";
      const newImageUrl = await editProductImage(translateImageBase64, prompt, '1K');
      setTranslatedImageURL(newImageUrl);
    } catch (err: any) {
      console.error("Translation error:", err);
      if (setAlertMessage) {
        setAlertMessage("Lỗi dịch bao bì: " + (err.message || "Không thể xử lý ảnh"));
      }
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <JobShell
      toolTitle="Dịch bao bì tự động"
      toolIcon={<Languages size={20} />}
      productName="Dịch thuật & Chuyển đổi Bao bì Tự động"
      fixBar={null}
    >
    <div className="space-y-6">
      {onBackToMenu && (
        <button onClick={onBackToMenu} className="flex items-center gap-2 text-mist-2 hover:text-mist transition-colors text-sm font-bold mb-2">
          <ArrowLeft size={16} /> Quay lại Menu
        </button>
      )}
      
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-brand/10 border border-brand/20 flex items-center justify-center text-brand">
          <Languages size={22} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-mist">Dịch thuật & Chuyển đổi Bao bì Tự động</h2>
          <p className="text-xs text-mist-2">Giữ nguyên 100% kết cấu dieline, layout và màu sắc; AI dịch toàn bộ nội dung tiếng Anh sang tiếng Việt chuẩn và xuất ảnh 1K sắc nét.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Left Column: Upload English packaging */}
        <div className="space-y-4 bg-panel border border-line rounded-[24px] shadow-card p-5">
          <label className="block text-sm font-bold text-mist">1. Tải lên bao bì Tiếng Anh</label>
          <input 
            type="file" 
            accept="image/*" 
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (file) {
                const base64 = await resizeImage(file, 1536);
                setTranslateImageBase64(base64);
                setTranslatedImageURL(null);
              }
            }} 
            className="block w-full text-sm text-mist-2 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-brand file:text-white hover:file:bg-brand-strong cursor-pointer"
          />
          
          {translateImageBase64 ? (
            <div className="mt-4 rounded-xl overflow-hidden border border-line bg-ink-deep p-2">
               <img 
                 src={translateImageBase64} 
                 alt="Original English Packaging"
                 className="w-full max-h-[420px] object-contain rounded-lg" 
                 referrerPolicy="no-referrer"
               />
            </div>
          ) : (
            <div className="w-full h-[320px] bg-ink-deep rounded-xl flex flex-col items-center justify-center border border-dashed border-line text-mist-2 gap-3 p-6 text-center">
              <Languages size={36} className="text-mist-3" />
              <div className="text-sm font-medium">Chọn hoặc kéo thả ảnh thiết kế bao bì gốc tiếng Anh vào đây</div>
              <div className="text-xs text-mist-3">Hỗ trợ JPG, PNG, WEBP (Bao bì hộp, nhãn mác, túi...)</div>
            </div>
          )}

          <button 
            onClick={handleTranslatePackaging} 
            disabled={!translateImageBase64 || isTranslating}
            className="w-full py-3.5 mt-4 bg-brand-gradient text-white font-display font-bold rounded-full shadow-brand hover:brightness-110 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {isTranslating ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>AI đang phân tích & tạo lại bao bì Tiếng Việt...</span>
              </>
            ) : (
              <>
                <Sparkles size={18} />
                <span>Bắt đầu Dịch & Tạo lại Ảnh</span>
              </>
            )}
          </button>
        </div>

        {/* Right Column: Vietnamese output */}
        <div className="space-y-4 bg-panel border border-line rounded-[24px] shadow-card p-5">
          <label className="block text-sm font-bold text-mist">2. Kết quả Bao bì Tiếng Việt</label>
          
          {isTranslating ? (
             <div className="w-full h-[420px] bg-ink-deep rounded-xl flex items-center justify-center border border-line">
                <div className="text-center text-mist-2 p-6">
                   <Loader2 size={32} className="animate-spin text-brand mx-auto mb-3" />
                   <div className="text-sm font-semibold text-mist mb-1">Đang xử lý tạo lại thiết kế...</div>
                   <div className="text-xs text-mist-2">Giữ nguyên dieline, chuyển đổi typography sang tiếng Việt tự nhiên</div>
                </div>
             </div>
          ) : translatedImageURL ? (
             <div className="space-y-4">
               <div className="rounded-xl overflow-hidden border border-brand bg-ink-deep p-2 shadow-brand">
                 <img 
                   src={translatedImageURL} 
                   alt="Translated Vietnamese Packaging"
                   className="w-full max-h-[420px] object-contain rounded-lg" 
                   referrerPolicy="no-referrer"
                 />
               </div>
               <a 
                 href={translatedImageURL} 
                 download="bao_bi_tieng_viet_elmich_1k.jpg" 
                 className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold rounded-full transition-all flex items-center justify-center gap-2 shadow-lg"
               >
                 <Download size={18} />
                 <span>Tải ảnh bao bì tiếng Việt (1K)</span>
               </a>
             </div>
          ) : (
             <div className="w-full h-[420px] bg-ink-deep rounded-xl flex flex-col items-center justify-center border border-line text-mist-3 gap-2 p-6 text-center">
                <Download size={32} className="text-mist-3" />
                <div className="text-sm">Chưa có kết quả</div>
                <div className="text-xs text-mist-3">Hình ảnh bao bì sau khi dịch sẽ hiển thị tại đây để bạn xem trước và tải về</div>
             </div>
          )}
        </div>
      </div>
    </div>
    </JobShell>
  );
};
