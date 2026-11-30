import React, { useRef } from 'react';
import { PlugZap } from 'lucide-react';
import { GenerationSettings } from '../../../types';
import { FileDropzone } from '../common/FileDropzone';
import { JobShell, JobSettingChip } from '../stream/JobShell';
import { StreamSection } from '../stream/StreamSection';

const LOCATIONS = ['Phòng khách hiện đại', 'Phòng ngủ ấm cúng', 'Bàn làm việc tối giản', 'Khu vực bếp tiện nghi', 'Kệ Tivi sang trọng', 'Văn phòng chuyên nghiệp'];

interface TrackSocketWorkflowProps {
  settings: GenerationSettings;
  setSettings: React.Dispatch<React.SetStateAction<GenerationSettings>>;
  trackSocketStep: number;
  setTrackSocketStep: (step: number) => void;
  onImageUpload: (filesOrEvent: React.ChangeEvent<HTMLInputElement> | FileList, type: 'track' | 'socket' | 'reference') => void;
  setAlertMessage: (msg: string | null) => void;
  // Bước 3 (camera + Tạo ảnh) dùng chung UI với STUDIO — App.tsx truyền hàm
  // render sẵn có (`renderCameraSettings`) xuống thay vì tách riêng, vì
  // STUDIO chưa được tách ra khỏi App.tsx.
  renderCameraSettings: (onBack: () => void) => React.ReactNode;
}

/**
 * Workflow 9 — Phối cảnh Thanh ray & Ổ cắm (TRACK_SOCKET_STAGING). Tách từ
 * App.tsx (`renderTrackSocketWorkflow`). Đã bọc khung dòng chảy JobShell +
 * đổi tông sáng B (bỏ StepIndicator cũ):
 *  - Bước 1 "Dữ liệu" → StreamSection 1.
 *  - Bước 2 "Bối cảnh" → StreamSection 2.
 *  - Bước 3 "Xuất bản" → StreamSection 3, nội dung vẫn do
 *    `renderCameraSettings` của App.tsx render như trước.
 * FixBar = null: bước cuối dùng UI camera dùng chung của App (đã có nút
 * tạo riêng), ô mô tả bối cảnh ở bước 2 là dữ liệu bước — giữ trong
 * section. Toàn bộ state/handler giữ nguyên.
 */
export const TrackSocketWorkflow: React.FC<TrackSocketWorkflowProps> = ({
  settings,
  setSettings,
  trackSocketStep,
  setTrackSocketStep,
  onImageUpload,
  setAlertMessage,
  renderCameraSettings,
}) => {
  const trackFileRef = useRef<HTMLInputElement>(null);
  const socketFileRef = useRef<HTMLInputElement>(null);
  const refFileRef = useRef<HTMLInputElement>(null);

  const step1Summary = [
    settings.productName || 'Sản phẩm',
    settings.trackSocketMode === 'REFERENCE' ? 'Theo mẫu sẵn' : 'Tự sáng tạo',
    `${settings.sockets?.length || 0} ổ cắm`,
  ].join(' · ');

  return (
    <JobShell
      toolTitle="Phối cảnh Thanh ray & Ổ cắm"
      toolIcon={<PlugZap size={20} />}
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
      {/* ── Mục 1: Dữ liệu ─────────────────────────────────────────── */}
      <StreamSection
        index={1}
        title="Dữ liệu"
        status={trackSocketStep === 1 ? 'active' : 'done'}
        summary={step1Summary}
        onEdit={() => setTrackSocketStep(1)}
      >
        <div className="space-y-4">
          <div className="flex gap-4 mb-2">
             <button onClick={() => setSettings({...settings, trackSocketMode: 'CREATIVE'})} className={`flex-1 p-3 rounded-xl border text-xs font-bold transition-all ${settings.trackSocketMode === 'CREATIVE' || !settings.trackSocketMode ? 'bg-brand text-white border-brand' : 'bg-panel-2 shadow-sm text-mist border-line hover:bg-panel-3'}`}>Tự sáng tạo ảnh</button>
             <button onClick={() => setSettings({...settings, trackSocketMode: 'REFERENCE'})} className={`flex-1 p-3 rounded-xl border text-xs font-bold transition-all ${settings.trackSocketMode === 'REFERENCE' ? 'bg-brand text-white border-brand' : 'bg-panel-2 shadow-sm text-mist border-line hover:bg-panel-3'}`}>Tạo theo mẫu sẵn</button>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-[9px] font-bold text-mist uppercase">Ảnh Thanh ray (Cố định gắn tường)</label>
                <FileDropzone onFilesDrop={(f) => onImageUpload(f, 'track')} onClick={() => trackFileRef.current?.click()} className="h-24 w-full bg-panel-2 border-2 border-dashed border-line rounded-2xl flex items-center justify-center cursor-pointer overflow-hidden hover:border-brand transition-all">
                  {settings.trackImage ? <img src={settings.trackImage} className="w-full h-full object-contain" /> : <span className="text-brand font-bold text-[10px] uppercase">+ Tải ảnh Thanh ray</span>}
                </FileDropzone>
                <input type="file" hidden ref={trackFileRef} accept="image/*" onChange={e => onImageUpload(e, 'track')} />
              </div>

              {settings.trackSocketMode === 'REFERENCE' && (
                <div className="space-y-2">
                  <label className="block text-[9px] font-bold text-mist uppercase">Ảnh Mẫu (Reference Image)</label>
                  <FileDropzone onFilesDrop={(f) => onImageUpload(f, 'reference')} onClick={() => refFileRef.current?.click()} className="h-24 w-full bg-panel-2 border-2 border-dashed border-line rounded-2xl flex items-center justify-center cursor-pointer overflow-hidden hover:border-brand transition-all">
                    {settings.referenceImage ? <img src={settings.referenceImage} className="w-full h-full object-contain" /> : <span className="text-brand font-bold text-[10px] uppercase">+ Tải ảnh mẫu</span>}
                  </FileDropzone>
                  <input type="file" hidden ref={refFileRef} accept="image/*" onChange={e => onImageUpload(e, 'reference')} />
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <input type="text" placeholder="Tên sản phẩm (VD: Thanh ray Chargee V2...)" className="col-span-2 bg-panel-2 border border-line rounded-xl px-4 py-3 text-sm text-mist outline-none focus:border-brand placeholder:text-mist-3" value={settings.productName} onChange={e => setSettings({...settings, productName: e.target.value})} />
                <input type="text" placeholder="Mã sản phẩm..." className="bg-panel-2 border border-line rounded-xl px-4 py-3 text-sm text-mist outline-none focus:border-brand placeholder:text-mist-3" value={settings.productCode || ''} onChange={e => setSettings({...settings, productCode: e.target.value})} />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="block text-[9px] font-bold text-mist uppercase">Danh sách Ổ cắm</label>
                <FileDropzone onFilesDrop={(f) => onImageUpload(f, 'socket')} onClick={() => socketFileRef.current?.click()} className="text-[10px] text-brand font-bold uppercase hover:text-brand-strong">+ Thêm Ổ cắm</FileDropzone>
              </div>
              <input type="file" hidden ref={socketFileRef} accept="image/*" onChange={e => onImageUpload(e, 'socket')} />

              <div className="space-y-3">
                {settings.sockets?.map((socket, idx) => (
                  <div key={socket.id} className="bg-panel-2 border border-line rounded-xl p-3 flex gap-3 items-start">
                    <div className="w-16 h-16 bg-panel-2 shadow-sm border border-line rounded-lg overflow-hidden shrink-0">
                      <img src={socket.image} className="w-full h-full object-contain" />
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-mist">Loại ổ cắm {idx + 1}</span>
                        <button onClick={() => setSettings(s => ({...s, sockets: s.sockets?.filter(sk => sk.id !== socket.id)}))} className="text-red-500 text-xs hover:text-red-600">Xóa</button>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="text-[10px] text-mist">Số lượng:</label>
                        <input type="number" min="1" value={socket.quantity} onChange={e => {
                          const newSockets = [...(settings.sockets || [])];
                          newSockets[idx].quantity = parseInt(e.target.value) || 1;
                          setSettings({...settings, sockets: newSockets});
                        }} className="w-16 bg-panel-2 shadow-sm border border-line rounded p-1 text-xs text-mist outline-none" />
                      </div>
                      <input type="text" placeholder="Ghi chú thiết bị cắm vào (VD: Tivi, Đèn bàn...)" value={socket.applianceNote} onChange={e => {
                        const newSockets = [...(settings.sockets || [])];
                        newSockets[idx].applianceNote = e.target.value;
                        setSettings({...settings, sockets: newSockets});
                      }} className="w-full bg-panel-2 shadow-sm border border-line rounded p-2 text-xs text-mist outline-none focus:border-brand placeholder:text-mist-3" />
                    </div>
                  </div>
                ))}
                {(!settings.sockets || settings.sockets.length === 0) && (
                  <div className="text-center p-4 border border-dashed border-line rounded-xl text-mist-2 text-xs">
                    Chưa có ổ cắm nào. Hãy thêm ít nhất 1 ổ cắm.
                  </div>
                )}
              </div>
            </div>
          </div>

          <button onClick={() => {
            if(!settings.trackImage || !settings.sockets?.length) return setAlertMessage("Vui lòng tải đủ ảnh thanh ray và ít nhất 1 ổ cắm.");
            if(settings.trackSocketMode === 'REFERENCE' && !settings.referenceImage) return setAlertMessage("Vui lòng tải ảnh mẫu.");
            if(settings.trackSocketMode === 'REFERENCE') setTrackSocketStep(3);
            else setTrackSocketStep(2);
          }} className="w-full py-4 bg-brand-gradient text-white font-display font-bold rounded-full uppercase text-xs shadow-brand hover:brightness-110 transition-all">
            Tiếp tục
          </button>
        </div>
      </StreamSection>

      {/* ── Mục 2: Bối cảnh ────────────────────────────────────────── */}
      <StreamSection
        index={2}
        title="Bối cảnh"
        status={trackSocketStep === 2 ? 'active' : trackSocketStep === 3 && settings.trackSocketMode !== 'REFERENCE' ? 'done' : 'todo'}
        summary={trackSocketStep === 1 ? 'Hoàn thành dữ liệu để mở mục này' : settings.location || 'Chưa chọn bối cảnh'}
        onEdit={() => setTrackSocketStep(2)}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            <div className="space-y-2">
              <label className="block text-[9px] font-bold text-mist uppercase">Chọn bối cảnh ứng dụng</label>
              <div className="grid grid-cols-2 gap-2">
                {LOCATIONS.map(loc => (
                  <button key={loc} onClick={() => setSettings({...settings, location: loc})} className={`p-3 rounded-xl border text-[10px] transition-all ${settings.location === loc ? 'bg-brand text-white border-brand' : 'bg-panel-2 border-line text-mist hover:bg-panel-3'}`}>{loc}</button>
                ))}
              </div>
            </div>
            <textarea placeholder="Mô tả thêm về bối cảnh (Tùy chọn)..." className="w-full bg-panel-2 border border-line rounded-xl px-4 py-3 text-xs text-mist outline-none focus:border-brand resize-none h-20 placeholder:text-mist-3" value={settings.concept} onChange={e => setSettings({...settings, concept: e.target.value})} />
          </div>

          <div className="flex gap-2">
            <button onClick={() => setTrackSocketStep(1)} className="flex-1 py-4 border border-line bg-panel text-mist rounded-full uppercase text-[10px] font-bold hover:bg-panel-2">Quay lại</button>
            <button onClick={() => { if(!settings.location) return setAlertMessage("Vui lòng chọn bối cảnh."); setTrackSocketStep(3); }} className="flex-[2] py-4 bg-brand-gradient text-white font-display font-bold rounded-full uppercase text-xs shadow-brand hover:brightness-110 transition-all">Tiếp tục</button>
          </div>
        </div>
      </StreamSection>

      {/* ── Mục 3: Xuất bản (UI camera dùng chung của App) ─────────── */}
      <StreamSection
        index={3}
        title="Xuất bản"
        status={trackSocketStep === 3 ? 'active' : 'todo'}
        summary={trackSocketStep === 3 ? undefined : 'Hoàn thành các mục trước để mở mục này'}
      >
        {trackSocketStep === 3 && renderCameraSettings(() => setTrackSocketStep(settings.trackSocketMode === 'REFERENCE' ? 1 : 2))}
      </StreamSection>
    </JobShell>
  );
};
