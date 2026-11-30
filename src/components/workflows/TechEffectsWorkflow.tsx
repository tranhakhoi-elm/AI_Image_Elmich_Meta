import React, { useRef } from 'react';
import { Zap } from 'lucide-react';
import { GenerationSettings } from '../../../types';
import { FileDropzone } from '../common/FileDropzone';
import { ModelSelection } from '../common/ModelSelection';
import { JobShell, JobSettingChip } from '../stream/JobShell';
import { StreamSection } from '../stream/StreamSection';

interface TechConcept {
  title: string;
  prompt: string;
}

interface TechEffectsWorkflowProps {
  settings: GenerationSettings;
  setSettings: React.Dispatch<React.SetStateAction<GenerationSettings>>;
  techEffectStep: number;
  setTechEffectStep: (step: number) => void;
  concepts: TechConcept[];
  onImageUpload: (filesOrEvent: React.ChangeEvent<HTMLInputElement> | FileList, type: 'reference') => void;
  handleSeaConceptSuggestion: () => void;
  startGeneration: () => void;
}

/**
 * Workflow 6 — Xử lý ảnh Kỹ thuật (TECH_EFFECTS). Tách từ App.tsx
 * (`renderTechEffectsWorkflow`). Đã bọc khung dòng chảy JobShell + đổi
 * tông sáng B (bỏ StepIndicator cũ):
 *  - Bước 0 "Chế độ" → StreamSection 1.
 *  - Bước 1 "Xuất bản" → StreamSection 2.
 *  - Bước 3 "Chọn Concept" (chỉ nhánh Biển đêm) → StreamSection 3.
 * Không có ô text tự do kiểu "chỉnh sửa ưu tiên" nên FixBar = null; các
 * nút Quay lại / Concept / Tạo ảnh giữ trong từng section như bản cũ.
 * Toàn bộ state/handler giữ nguyên, chỉ đổi khung trình bày + tông màu.
 */
export const TechEffectsWorkflow: React.FC<TechEffectsWorkflowProps> = ({
  settings,
  setSettings,
  techEffectStep,
  setTechEffectStep,
  concepts,
  onImageUpload,
  handleSeaConceptSuggestion,
  startGeneration,
}) => {
  const refFileRef = useRef<HTMLInputElement>(null);

  const modeSummary = settings.techEffectType === 'REMOVE_SIGNATURE'
    ? 'Xóa chữ ký'
    : settings.techEffectType === 'SEA_TECH_GENERATION'
      ? 'Biển đêm'
      : 'Chưa chọn chế độ';

  return (
    <JobShell
      toolTitle="Hiệu ứng Công nghệ"
      toolIcon={<Zap size={20} />}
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
      {/* ── Mục 1: Chế độ ──────────────────────────────────────────── */}
      <StreamSection
        index={1}
        title="Chế độ"
        status={techEffectStep === 0 ? 'active' : 'done'}
        summary={modeSummary}
        onEdit={() => setTechEffectStep(0)}
      >
        <div className="space-y-4">
          <label className="block text-[10px] font-bold text-mist uppercase">Chọn chế độ xử lý</label>
          <div className="flex gap-2">
             <button onClick={() => { setSettings({...settings, techEffectType: 'REMOVE_SIGNATURE'}); setTechEffectStep(1); }} className={`flex-1 py-4 rounded-xl text-[10px] font-bold border transition-all ${settings.techEffectType === 'REMOVE_SIGNATURE' ? 'bg-brand text-white border-brand' : 'bg-panel-2 shadow-sm text-mist border-line hover:bg-panel-3'}`}>Xóa chữ ký</button>
             <button onClick={() => { setSettings({...settings, techEffectType: 'SEA_TECH_GENERATION'}); setTechEffectStep(1); }} className={`flex-1 py-4 rounded-xl text-[10px] font-bold border transition-all ${settings.techEffectType === 'SEA_TECH_GENERATION' ? 'bg-brand text-white border-brand' : 'bg-panel-2 shadow-sm text-mist border-line hover:bg-panel-3'}`}>Biển đêm</button>
          </div>
        </div>
      </StreamSection>

      {/* ── Mục 2: Xuất bản ────────────────────────────────────────── */}
      <StreamSection
        index={2}
        title="Xuất bản"
        status={techEffectStep === 1 ? 'active' : techEffectStep === 3 ? 'done' : 'todo'}
        summary={techEffectStep === 0 ? 'Chọn chế độ xử lý để mở mục này' : modeSummary}
        onEdit={() => setTechEffectStep(1)}
      >
        {settings.techEffectType === 'REMOVE_SIGNATURE' ? (
          <div className="space-y-4">
             <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
               <div className="space-y-4">
                 <label className="block text-[10px] font-bold text-mist uppercase">Ảnh cần xử lý</label>
                 <FileDropzone onFilesDrop={(f) => onImageUpload(f, 'reference')} onClick={() => refFileRef.current?.click()} className="h-48 bg-panel-2 border-2 border-dashed border-line rounded-xl flex items-center justify-center cursor-pointer overflow-hidden group hover:border-brand transition-all">
                   {settings.referenceImage ? <img src={settings.referenceImage} className="h-full w-full object-contain" referrerPolicy="no-referrer" /> : <span className="text-mist text-xs font-bold uppercase group-hover:text-brand">+ Tải ảnh</span>}
                 </FileDropzone>
                 <input type="file" hidden ref={refFileRef} accept="image/*" onChange={e => onImageUpload(e, 'reference')} />
               </div>
               <div className="space-y-4">
                 <ModelSelection imageSize={settings.imageSize} onChange={(size) => setSettings({ ...settings, imageSize: size })} imageModel={settings.imageModel} onModelChange={(model) => setSettings({ ...settings, imageModel: model })} />
               </div>
             </div>
             <div className="flex gap-2">
               <button onClick={() => setTechEffectStep(0)} className="flex-1 py-4 border border-line bg-panel text-mist rounded-full text-[10px] font-bold hover:bg-panel-2">Quay lại</button>
               <button onClick={() => startGeneration()} className="flex-[2] py-4 bg-brand-gradient text-white font-display font-bold rounded-full uppercase text-xs shadow-brand hover:brightness-110 transition-all">Tạo ảnh</button>
             </div>
          </div>
        ) : (
          <div className="space-y-4">
             <input type="text" placeholder="Tên SP..." className="w-full bg-panel-2 border border-line rounded-xl px-4 py-3 text-sm text-mist outline-none focus:border-brand placeholder:text-mist-3" value={settings.productName} onChange={e => setSettings({...settings, productName: e.target.value})} />
             <input type="text" placeholder="Tiêu đề..." className="w-full bg-panel-2 border border-line rounded-xl px-4 py-3 text-sm text-mist outline-none focus:border-brand placeholder:text-mist-3" value={settings.techTitle} onChange={e => setSettings({...settings, techTitle: e.target.value})} />
             <div className="flex gap-2">
               <button onClick={() => setTechEffectStep(0)} className="flex-1 py-4 border border-line bg-panel text-mist rounded-full text-[10px] font-bold hover:bg-panel-2">Quay lại</button>
               <button onClick={handleSeaConceptSuggestion} className="flex-[2] py-4 bg-brand-gradient text-white font-display font-bold rounded-full uppercase text-xs shadow-brand hover:brightness-110 transition-all">Concept</button>
             </div>
          </div>
        )}
      </StreamSection>

      {/* ── Mục 3: Chọn Concept (chỉ nhánh Biển đêm) ───────────────── */}
      <StreamSection
        index={3}
        title="Chọn Concept"
        status={techEffectStep === 3 ? 'active' : 'todo'}
        summary={techEffectStep === 3 ? undefined : 'Chỉ áp dụng cho chế độ Biển đêm'}
      >
        <div className="space-y-4">
           <label className="block text-[10px] font-bold text-mist uppercase">Chọn Concept</label>
           <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar pr-1">
             {concepts.map((c, idx) => (
               <button key={idx} onClick={() => setSettings({...settings, selectedTechConcept: c.prompt})} className={`w-full text-left p-3 rounded-xl border transition-all ${settings.selectedTechConcept === c.prompt ? 'bg-brand text-white border-brand' : 'bg-panel-2 shadow-sm text-mist border-line hover:bg-panel-3'}`}>
                 <div className="font-bold text-[11px] mb-1">{c.title}</div>
                 <div className="text-[10px] leading-relaxed opacity-80 whitespace-pre-line">{c.prompt}</div>
               </button>
             ))}
           </div>
           <ModelSelection imageSize={settings.imageSize} onChange={(size) => setSettings({ ...settings, imageSize: size })} imageModel={settings.imageModel} onModelChange={(model) => setSettings({ ...settings, imageModel: model })} />
           <div className="flex gap-2">
             <button onClick={() => setTechEffectStep(1)} className="flex-1 py-4 border border-line bg-panel text-mist rounded-full text-[10px] font-bold hover:bg-panel-2">Quay lại</button>
             <button onClick={() => startGeneration()} className="flex-[2] py-4 bg-brand-gradient text-white font-display font-bold rounded-full uppercase text-xs shadow-brand hover:brightness-110 transition-all">Tạo ảnh</button>
           </div>
        </div>
      </StreamSection>
    </JobShell>
  );
};
