import React, { useRef } from 'react';
import { Box, Loader2, Wand2 } from 'lucide-react';
import { AspectRatio, GenerationSettings } from '../../../types';
import { analyzeProductMaterials } from '../../../services/geminiService';
import { FileDropzone } from '../common/FileDropzone';
import { ModelSelection } from '../common/ModelSelection';
import { JobShell, JobSettingChip } from '../stream/JobShell';
import { StreamSection } from '../stream/StreamSection';

interface Render3DToPhotoWorkflowProps {
  settings: GenerationSettings;
  setSettings: React.Dispatch<React.SetStateAction<GenerationSettings>>;
  render3DStep: number;
  setRender3DStep: (step: number) => void;
  onImageUpload: (filesOrEvent: React.ChangeEvent<HTMLInputElement> | FileList, type: 'reference') => void;
  isAnalyzingMaterial: boolean;
  setIsAnalyzingMaterial: (val: boolean) => void;
  setAlertMessage: (msg: string | null) => void;
  startGeneration: () => void;
}

/**
 * Workflow 2 — 3D Render sang Ảnh Thật (3D_TO_REAL_WHITE_BG). Tách từ
 * App.tsx (`render3DRenderToPhotoWorkflow`). Đã bọc khung dòng chảy
 * JobShell + đổi tông sáng B (bỏ StepIndicator cũ):
 *  - Bước 1 "Dữ liệu & Chất liệu" → StreamSection 1.
 *  - Bước 2 "Kích thước & Tạo ảnh" → StreamSection 2.
 *  - Ô "Các chỉnh sửa ưu tiên" + nút Tiếp tục/Tạo ảnh chuyển xuống FixBar
 *    ghim đáy (đúng mẫu WhiteBgRetouchWorkflow); quay lại bước 1 bằng nút
 *    Sửa trên thanh tóm tắt của section đã xong.
 * Toàn bộ state/handler giữ nguyên, chỉ đổi khung trình bày + tông màu.
 */
export const Render3DToPhotoWorkflow: React.FC<Render3DToPhotoWorkflowProps> = ({
  settings,
  setSettings,
  render3DStep,
  setRender3DStep,
  onImageUpload,
  isAnalyzingMaterial,
  setIsAnalyzingMaterial,
  setAlertMessage,
  startGeneration,
}) => {
  const refFileRef = useRef<HTMLInputElement>(null);

  const isStep1 = render3DStep === 1;

  const step1Summary = [
    settings.productName || 'Sản phẩm',
    settings.referenceImage ? 'Đã có ảnh 3D gốc' : 'Chưa có ảnh 3D gốc',
  ].join(' · ');

  return (
    <JobShell
      toolTitle="Ảnh 3D - Ảnh chụp"
      toolIcon={<Box size={20} />}
      productName={settings.productName}
      onProductNameChange={(name) => setSettings({ ...settings, productName: name })}
      settingsSummary={
        <>
          <JobSettingChip label="Model" value={settings.imageModel} />
          <JobSettingChip label="Tỉ lệ" value={settings.aspectRatio} />
          <JobSettingChip label="Chất lượng" value={settings.imageSize} />
        </>
      }
      fixBar={{
        value: settings.whiteBGPriorityAdjustments || '',
        onChange: (v) => setSettings({ ...settings, whiteBGPriorityAdjustments: v }),
        placeholder: 'Các chỉnh sửa ưu tiên… ví dụ: tăng thêm độ xước cho inox, làm ánh sáng gắt hơn',
        primaryLabel: isStep1 ? 'Tiếp tục' : 'Tạo ảnh',
        onPrimary: isStep1 ? () => setRender3DStep(2) : () => startGeneration(),
        primaryDisabled: isStep1
          ? !settings.referenceImage || !settings.productName || isAnalyzingMaterial
          : false,
      }}
    >
      {/* ── Mục 1: Dữ liệu & Chất liệu ─────────────────────────────── */}
      <StreamSection
        index={1}
        title="Dữ liệu & Chất liệu"
        status={isStep1 ? 'active' : 'done'}
        summary={step1Summary}
        onEdit={() => setRender3DStep(1)}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            <div className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-mist uppercase mb-2">Tên Sản Phẩm (Bắt buộc)</label>
                <input type="text" placeholder="Ví dụ: Nồi inox 304, Sofa da..." className="w-full bg-panel-2 border border-line rounded-xl px-4 py-3 text-sm text-mist outline-none focus:border-brand transition-colors placeholder:text-mist-3" value={settings.productName} onChange={e => setSettings({...settings, productName: e.target.value})} />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-mist uppercase mb-2">Mô tả đặc tính vật liệu (Quan trọng để khử CGI)</label>
                <textarea
                  rows={3}
                  placeholder="Ví dụ: Inox xước hairline mờ, tay cầm nhựa nhám, nắp kính cường lực..."
                  className="w-full bg-panel-2 border border-line rounded-xl px-4 py-3 text-xs text-mist outline-none focus:border-brand resize-none transition-all placeholder:text-mist-3"
                  value={settings.whiteBGMaterialsDescription || ''}
                  onChange={e => setSettings({...settings, whiteBGMaterialsDescription: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-mist uppercase mb-2">Ảnh 3D Render gốc</label>
                <FileDropzone onFilesDrop={(f) => onImageUpload(f, 'reference')} onClick={() => refFileRef.current?.click()} className="h-48 bg-panel-2 border-2 border-dashed border-line rounded-xl flex items-center justify-center cursor-pointer overflow-hidden group relative hover:border-brand transition-all">
                   {settings.referenceImage ? (
                     <>
                       <img src={settings.referenceImage} className="h-full w-full object-contain" referrerPolicy="no-referrer" />
                       <div className="absolute inset-0 bg-panel-2 shadow-sm opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center text-xs font-bold text-mist">Thay ảnh</div>
                     </>
                   ) : <span className="text-mist text-xs font-bold uppercase group-hover:text-brand">+ Tải ảnh 3D gốc</span>}
                </FileDropzone>
                <input type="file" hidden ref={refFileRef} accept="image/*" onChange={e => onImageUpload(e, 'reference')} />
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={!settings.referenceImage || isAnalyzingMaterial}
            onClick={async (e) => {
              e.preventDefault();
              if (!settings.referenceImage) return;
              setIsAnalyzingMaterial(true);
              try {
                const result = await analyzeProductMaterials(settings.referenceImage);
                setSettings(s => ({
                  ...s,
                  whiteBGSelectedCategories: result.categories,
                  whiteBGMaterialsDescription: result.description
                }));
              } catch (err: any) {
                console.error("Auto analyze failed:", err);
                setAlertMessage(err?.message ? `Lỗi phân tích chất liệu: ${err.message}` : "Lỗi phân tích chất liệu. Vui lòng thử lại.");
              } finally {
                setIsAnalyzingMaterial(false);
              }
            }}
            className="w-full py-2 bg-panel-3 border border-brand/30 text-brand font-bold rounded-xl text-xs hover:bg-brand/10 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isAnalyzingMaterial ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />}
            {isAnalyzingMaterial ? 'Đang phân tích chất liệu...' : '✨ Tự động nhận diện chất liệu bằng AI'}
          </button>
        </div>
      </StreamSection>

      {/* ── Mục 2: Kích thước & Tạo ảnh ────────────────────────────── */}
      <StreamSection
        index={2}
        title="Kích thước & Tạo ảnh"
        status={isStep1 ? 'todo' : 'active'}
        summary={isStep1 ? 'Hoàn thành dữ liệu & chất liệu để mở mục này' : undefined}
      >
        <div className="space-y-4">
          <div>
             <label className="block text-[9px] font-bold text-mist uppercase mb-2">Tỷ lệ khung hình</label>
             <select className="w-full bg-panel-2 border border-line rounded-xl px-4 py-3 text-sm text-mist outline-none focus:border-brand" value={settings.aspectRatio} onChange={e => setSettings({...settings, aspectRatio: e.target.value as AspectRatio})}>
                <option value="1:1" className="bg-panel">1:1 Vuông</option>
                <option value="4:3" className="bg-panel">4:3 Catalog</option>
                <option value="3:4" className="bg-panel">3:4 Portrait</option>
                <option value="16:9" className="bg-panel">16:9 HD</option>
                <option value="9:16" className="bg-panel">9:16</option>
             </select>
          </div>

          <p className="text-[11px] leading-relaxed text-mist-2">
            Ô <span className="text-mist font-semibold">“Các chỉnh sửa ưu tiên”</span> đã chuyển xuống
            thanh ghim ở đáy màn hình — gõ một câu rồi bấm <span className="text-mist font-semibold">Tạo ảnh</span>.
          </p>

          <ModelSelection imageSize={settings.imageSize} onChange={(size) => setSettings({ ...settings, imageSize: size })} imageModel={settings.imageModel} onModelChange={(model) => setSettings({ ...settings, imageModel: model })} />
        </div>
      </StreamSection>
    </JobShell>
  );
};
