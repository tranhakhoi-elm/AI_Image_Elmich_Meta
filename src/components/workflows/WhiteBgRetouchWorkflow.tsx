import React, { useRef } from 'react';
import { Image as ImageIcon, Loader2, Wand2 } from 'lucide-react';
import { AppState, AspectRatio, GenerationSettings } from '../../../types';
import { analyzeProductMaterials } from '../../../services/geminiService';
import { FileDropzone } from '../common/FileDropzone';
import { ModelSelection } from '../common/ModelSelection';
import { MonkeySay } from '../common/MonkeySay';
import { JobShell, JobSettingChip } from '../stream/JobShell';
import { StreamSection } from '../stream/StreamSection';

const MATERIAL_OPTIONS = [
  { id: 'METAL', label: 'Kim loại (Inox, Thép, Nhôm...)' },
  { id: 'PLASTIC', label: 'Nhựa & Polymer (ABS, Silicon...)' },
  { id: 'GLASS', label: 'Thủy tinh & Trong suốt' },
  { id: 'CERAMIC', label: 'Gốm sứ & Chống dính' },
];

interface WhiteBgRetouchWorkflowProps {
  settings: GenerationSettings;
  setSettings: React.Dispatch<React.SetStateAction<GenerationSettings>>;
  whiteBgStep: number;
  setWhiteBgStep: (step: number) => void;
  onImageUpload: (filesOrEvent: React.ChangeEvent<HTMLInputElement> | FileList, type: 'reference') => void;
  appState: AppState;
  isAnalyzingMaterial: boolean;
  setIsAnalyzingMaterial: (val: boolean) => void;
  setAlertMessage: (msg: string | null) => void;
  startGeneration: () => void;
}

/**
 * Workflow — Làm ảnh nền trắng (WHITE_BG_RETOUCH). Tách từ App.tsx
 * (`renderWhiteBgRetouchWorkflow`), giai đoạn 1 làm mới giao diện đã bọc
 * sang khung dòng chảy JobShell:
 *  - Bước 1 "Dữ liệu" → StreamSection 1 (xong thì thu gọn thành thanh tóm tắt).
 *  - Bước 2 "Thiết lập kích thước & tạo ảnh" → StreamSection 2.
 *  - Ô "chỉnh sửa ưu tiên" + nút Tiếp tục/Tạo ảnh chuyển xuống FixBar ghim
 *    đáy của JobShell (đúng mô hình dòng chảy: gõ một câu + 1 nút chính).
 * Toàn bộ state/handler giữ nguyên như bản cũ, chỉ đổi khung trình bày.
 * Kết quả vẫn hiển thị ở vùng kết quả của App.tsx như trước (ResultCard sẽ
 * được nối vào ở giai đoạn 2).
 */
export const WhiteBgRetouchWorkflow: React.FC<WhiteBgRetouchWorkflowProps> = ({
  settings,
  setSettings,
  whiteBgStep,
  setWhiteBgStep,
  onImageUpload,
  appState,
  isAnalyzingMaterial,
  setIsAnalyzingMaterial,
  setAlertMessage,
  startGeneration,
}) => {
  const refFileRef = useRef<HTMLInputElement>(null);

  const selectedMaterialLabels = MATERIAL_OPTIONS
    .filter((m) => (settings.whiteBGSelectedCategories || []).includes(m.id))
    .map((m) => m.label.split(' (')[0]);

  const step1Summary = [
    settings.productName || 'Sản phẩm',
    selectedMaterialLabels.length > 0 ? selectedMaterialLabels.join(' + ') : 'Chưa chọn chất liệu',
    settings.referenceImage ? 'Đã có ảnh gốc' : 'Chưa có ảnh gốc',
  ].join(' · ');

  const isStep1 = whiteBgStep === 1;

  return (
    <JobShell
      toolTitle="Ảnh nền trắng"
      toolIcon={<ImageIcon size={20} />}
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
        placeholder: 'Chỉnh sửa ưu tiên… ví dụ: làm sáng phần tay cầm inox',
        primaryLabel: isStep1 ? 'Tiếp tục' : 'Tạo ảnh',
        onPrimary: isStep1 ? () => setWhiteBgStep(2) : () => startGeneration(),
        primaryDisabled: isStep1
          ? !settings.referenceImage || !settings.productName || isAnalyzingMaterial
          : false,
        primaryLoading: !isStep1 && appState === AppState.GENERATING,
      }}
    >
      {/* ── Mục 1: Dữ liệu sản phẩm ─────────────────────────────── */}
      <StreamSection
        index={1}
        title="Dữ liệu sản phẩm"
        status={isStep1 ? 'active' : 'done'}
        summary={step1Summary}
        onEdit={() => setWhiteBgStep(1)}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            <div className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-mist uppercase mb-2">Thông tin sản phẩm</label>
                <div className="grid grid-cols-3 gap-2">
                  <input type="text" placeholder="Tên sản phẩm..." className="col-span-2 bg-panel-2 border border-line rounded-xl px-4 py-3 text-sm text-mist outline-none focus:border-brand transition-colors" value={settings.productName} onChange={e => setSettings({...settings, productName: e.target.value})} />
                  <input type="text" placeholder="Mã sản phẩm..." className="bg-panel-2 border border-line rounded-xl px-4 py-3 text-sm text-mist outline-none focus:border-brand transition-colors" value={settings.productCode || ''} onChange={e => setSettings({...settings, productCode: e.target.value})} />
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-mist uppercase mb-2">Các chất liệu có trong sản phẩm (Tích chọn nhiều)</label>
                <div className="grid grid-cols-2 gap-2 bg-panel-2/50 border border-line/60 p-3 rounded-xl">
                  {MATERIAL_OPTIONS.map(item => {
                    const selectedList = settings.whiteBGSelectedCategories || [];
                    const checked = selectedList.includes(item.id);
                    return (
                      <label key={item.id} className="flex items-center gap-2 px-3 py-2 bg-panel-2 hover:bg-panel-3 border border-line rounded-lg cursor-pointer transition-colors">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const nextList = checked
                              ? selectedList.filter(c => c !== item.id)
                              : [...selectedList, item.id];
                            setSettings({...settings, whiteBGSelectedCategories: nextList});
                          }}
                          className="accent-[#7C5CFF] rounded w-4 h-4 cursor-pointer"
                        />
                        <span className="text-[10px] text-mist select-none">{item.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-mist uppercase mb-2">Mô tả vị trí & đặc tính các vật liệu</label>
                <textarea
                  rows={3}
                  placeholder="Ví dụ: Thân ấm làm từ thép không gỉ sáng bóng, quai cầm và nắp dùng nhựa ABS đen mờ, chân dán tem kim loại..."
                  className="w-full bg-panel-2 border border-line rounded-xl px-4 py-3 text-xs text-mist outline-none focus:border-brand resize-none transition-all placeholder:text-mist-3"
                  value={settings.whiteBGMaterialsDescription || ''}
                  onChange={e => setSettings({...settings, whiteBGMaterialsDescription: e.target.value})}
                />
                <p className="text-[8px] text-mist-2 mt-1">Thông tin bổ sung này giúp AI nhận diện chuẩn hóa bối cảnh ánh sáng phản xạ thích hợp cực kỳ thông minh.</p>
              </div>

              <button
                type="button"
                disabled={!settings.referenceImage || appState !== AppState.READY || isAnalyzingMaterial}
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

            <div className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-mist uppercase mb-2">Ảnh sản phẩm gốc</label>
                <FileDropzone onFilesDrop={(f) => onImageUpload(f, 'reference')} onClick={() => refFileRef.current?.click()} className="h-48 bg-panel-2 border-2 border-dashed border-line rounded-xl flex items-center justify-center cursor-pointer overflow-hidden group relative hover:border-brand transition-all">
                   {settings.referenceImage ? (
                     <>
                       <img src={settings.referenceImage} className="h-full w-full object-contain" referrerPolicy="no-referrer" />
                       <div className="absolute inset-0 bg-panel-2 shadow-sm opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center text-xs font-bold text-mist">Thay ảnh</div>
                     </>
                   ) : <span className="text-mist text-xs font-bold uppercase group-hover:text-brand">+ Tải ảnh SP gốc</span>}
                </FileDropzone>
                <input type="file" hidden ref={refFileRef} accept="image/*" onChange={e => onImageUpload(e, 'reference')} />
              </div>
            </div>
          </div>
        </div>
      </StreamSection>

      {/* ── Mục 2: Thiết lập kích thước & tạo ảnh ────────────────── */}
      <StreamSection
        index={2}
        title="Thiết lập kích thước & tạo ảnh"
        status={isStep1 ? 'todo' : 'active'}
        summary={isStep1 ? 'Hoàn thành dữ liệu sản phẩm để mở mục này' : undefined}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            <div className="space-y-4">
              <div>
                 <label className="block text-[9px] font-bold text-mist uppercase mb-2">Tỷ lệ khung hình</label>
                 <select className="w-full bg-panel-2 border border-line rounded-xl px-4 py-3 text-sm text-mist outline-none focus:border-brand" value={settings.aspectRatio} onChange={e => setSettings({...settings, aspectRatio: e.target.value as AspectRatio})}>
                    <option value="1:1" className="bg-panel-2">1:1 Vuông</option>
                    <option value="4:3" className="bg-panel-2">4:3 Catalog</option>
                    <option value="3:4" className="bg-panel-2">3:4 Portrait</option>
                    <option value="16:9" className="bg-panel-2">16:9 HD</option>
                    <option value="9:16" className="bg-panel-2">9:16</option>
                    <option value="1:4" className="bg-panel-2">1:4 Siêu dài</option>
                    <option value="4:1" className="bg-panel-2">4:1 Siêu rộng</option>
                 </select>
              </div>
              <MonkeySay pose="thinking">
                Ô <span className="text-mist font-semibold">“Chỉnh sửa ưu tiên”</span> đã chuyển xuống
                thanh ghim ở đáy màn hình — gõ một câu rồi bấm <span className="text-mist font-semibold">Tạo ảnh</span>.
              </MonkeySay>
            </div>

            <ModelSelection imageSize={settings.imageSize} onChange={(size) => setSettings({ ...settings, imageSize: size })} imageModel={settings.imageModel} onModelChange={(model) => setSettings({ ...settings, imageModel: model })} />
          </div>
        </div>
      </StreamSection>
    </JobShell>
  );
};
