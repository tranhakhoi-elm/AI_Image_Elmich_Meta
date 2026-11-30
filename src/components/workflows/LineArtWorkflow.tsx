import React, { useRef } from 'react';
import { Loader2, PenTool } from 'lucide-react';
import { AppState, AspectRatio, GenerationSettings } from '../../../types';
import { FileDropzone } from '../common/FileDropzone';
import { ModelSelection } from '../common/ModelSelection';
import { JobShell, JobSettingChip } from '../stream/JobShell';
import { StreamSection } from '../stream/StreamSection';

interface LineArtWorkflowProps {
  settings: GenerationSettings;
  setSettings: React.Dispatch<React.SetStateAction<GenerationSettings>>;
  onImageUpload: (filesOrEvent: React.ChangeEvent<HTMLInputElement> | FileList, type: 'reference') => void;
  appState: AppState;
  startGeneration: () => void;
  setAlertMessage: (msg: string | null) => void;
}

/**
 * Workflow 10 — Bản vẽ Kỹ thuật & Bóc tách (LINE_ART). Tách từ App.tsx
 * (`renderLineArtWorkflow`). Đã bọc khung dòng chảy JobShell + đổi tông
 * sáng B: workflow này chỉ có 1 màn hình (không có state bước) nên dùng
 * đúng 1 StreamSection 'active'; không có ô text tự do nên FixBar = null,
 * nút "Tạo ảnh Line Art" giữ trong section như bản cũ. Logic/handler giữ
 * nguyên, chỉ đổi khung trình bày + tông màu.
 */
export const LineArtWorkflow: React.FC<LineArtWorkflowProps> = ({
  settings,
  setSettings,
  onImageUpload,
  appState,
  startGeneration,
  setAlertMessage,
}) => {
  const refFileRef = useRef<HTMLInputElement>(null);

  return (
    <JobShell
      toolTitle="Chuyển thành Line Art"
      toolIcon={<PenTool size={20} />}
      productName={settings.productName}
      onProductNameChange={(name) => setSettings({ ...settings, productName: name })}
      settingsSummary={
        <>
          <JobSettingChip label="Model" value={settings.imageModel} />
          <JobSettingChip label="Tỉ lệ" value={settings.aspectRatio} />
          <JobSettingChip label="Chất lượng" value={settings.imageSize} />
        </>
      }
      fixBar={null}
    >
      <StreamSection index={1} title="Dữ liệu & tạo ảnh" status="active">
        <div className="space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            <div className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-mist uppercase mb-2">Thông tin sản phẩm</label>
                <div className="grid grid-cols-3 gap-2">
                  <input type="text" placeholder="Tên sản phẩm..." className="col-span-2 bg-panel-2 border border-line rounded-xl px-4 py-3 text-sm text-mist outline-none focus:border-brand transition-colors placeholder:text-mist-3" value={settings.productName} onChange={e => setSettings({ ...settings, productName: e.target.value })} />
                  <input type="text" placeholder="Mã sản phẩm..." className="bg-panel-2 border border-line rounded-xl px-4 py-3 text-sm text-mist outline-none focus:border-brand transition-colors placeholder:text-mist-3" value={settings.productCode || ''} onChange={e => setSettings({ ...settings, productCode: e.target.value })} />
                </div>
              </div>

              <div>
                 <label className="block text-[9px] font-bold text-mist uppercase mb-2">Tỷ lệ</label>
                 <select className="w-full bg-panel-2 border border-line rounded-xl px-4 py-3 text-sm text-mist outline-none focus:border-brand" value={settings.aspectRatio} onChange={e => setSettings({ ...settings, aspectRatio: e.target.value as AspectRatio })}>
                    <option value="1:1" className="bg-panel">1:1 Vuông</option>
                    <option value="4:3" className="bg-panel">4:3 Catalog</option>
                    <option value="3:4" className="bg-panel">3:4 Portrait</option>
                    <option value="16:9" className="bg-panel">16:9 HD</option>
                    <option value="9:16" className="bg-panel">9:16</option>
                    <option value="1:4" className="bg-panel">1:4 Siêu dài</option>
                    <option value="4:1" className="bg-panel">4:1 Siêu rộng</option>
                 </select>
              </div>

              <ModelSelection imageSize={settings.imageSize} onChange={(size) => setSettings({ ...settings, imageSize: size })} imageModel={settings.imageModel} onModelChange={(model) => setSettings({ ...settings, imageModel: model })} />
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-mist uppercase mb-2">Ảnh sản phẩm gốc (Nền trắng)</label>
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

          <div className="flex gap-2 pt-2">
            <button disabled={appState !== AppState.READY} onClick={() => { if (!settings.referenceImage) { setAlertMessage("Vui lòng tải ảnh sản phẩm gốc (nền trắng) trước khi tạo ảnh Line Art."); } else { startGeneration(); } }} className="w-full py-4 bg-brand-gradient text-white font-display font-bold rounded-full shadow-brand hover:brightness-110 transition-all disabled:opacity-50 flex justify-center items-center gap-2">
              {appState === AppState.GENERATING ? <Loader2 size={16} className="animate-spin" /> : null}
              Tạo ảnh Line Art
            </button>
          </div>
        </div>
      </StreamSection>
    </JobShell>
  );
};
