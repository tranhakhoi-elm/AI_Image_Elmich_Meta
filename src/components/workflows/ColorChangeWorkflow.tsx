import React, { useRef, useState, useEffect } from 'react';
import { 
  Palette, 
  MapPin, 
  Plus, 
  Trash2, 
  Sparkles, 
  Layers, 
  ArrowRight, 
  ArrowLeft, 
  Sliders, 
  RefreshCw, 
  Eye, 
  Check, 
  CheckCircle2, 
  Info,
  Crop
} from 'lucide-react';
import { AspectRatio, ColorChangeEntry, GenerationSettings, SurfaceFinish } from '../../../types';
import { FileDropzone } from '../common/FileDropzone';
import { ModelSelection } from '../common/ModelSelection';
import { JobShell, JobSettingChip } from '../stream/JobShell';
import { StreamSection } from '../stream/StreamSection';
import { ColorRegionSelector } from './ColorRegionSelector';

interface ColorChangeWorkflowProps {
  settings: GenerationSettings;
  setSettings: React.Dispatch<React.SetStateAction<GenerationSettings>>;
  colorChangeStep: number;
  setColorChangeStep: (step: number) => void;
  currentSampleImage: string | null;
  setCurrentSampleImage: (val: string | null) => void;
  onImageUpload: (filesOrEvent: React.ChangeEvent<HTMLInputElement> | FileList, type: 'product' | 'color_sample') => void;
  startGeneration: () => void;
}

// Bảng màu Elmich sang trọng cho đồ gia dụng
const ELMICH_PRESET_COLORS = [
  { name: 'Đỏ Ruby Elmich', r: 200, g: 16, b: 46, hex: '#C8102E' },
  { name: 'Xanh Navy Hoàng Gia', r: 0, g: 45, b: 98, hex: '#002D62' },
  { name: 'Xám Titan / Than chì', r: 62, g: 68, b: 75, hex: '#3E444B' },
  { name: 'Vàng Champagne', r: 247, g: 231, b: 206, hex: '#F7E7CE' },
  { name: 'Trắng Sữa Cao Cấp', r: 245, g: 245, b: 240, hex: '#F5F5F0' },
  { name: 'Đen Mờ Phantom', r: 28, g: 28, b: 30, hex: '#1C1C1E' },
  { name: 'Xanh Mint Pastel', r: 152, g: 216, b: 170, hex: '#98D8AA' },
  { name: 'Cam Nude Pastel', r: 247, g: 160, b: 114, hex: '#F7A072' },
];

export const ColorChangeWorkflow: React.FC<ColorChangeWorkflowProps> = ({
  settings,
  setSettings,
  colorChangeStep,
  setColorChangeStep,
  onImageUpload,
  startGeneration,
}) => {
  const productFilesRef = useRef<HTMLInputElement>(null);

  // Form states cho mảng màu đang thao tác
  const [partName, setPartName] = useState('');
  const [description, setDescription] = useState('');
  const [r, setR] = useState(200);
  const [g, setG] = useState(16);
  const [b, setB] = useState(46);
  const [finish, setFinish] = useState<SurfaceFinish>('MATTE');
  const [draftRegion, setDraftRegion] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [activeEntryIndex, setActiveEntryIndex] = useState<number | null>(null);

  // Chuyển đổi RGB sang HEX
  const rgbToHex = (red: number, green: number, blue: number) => {
    const toHex = (n: number) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
    return `#${toHex(red)}${toHex(green)}${toHex(blue)}`.toUpperCase();
  };

  // Chuyển đổi HEX sang RGB
  const hexToRgb = (hex: string) => {
    const cleaned = hex.replace('#', '');
    if (cleaned.length === 6) {
      const red = parseInt(cleaned.substring(0, 2), 16);
      const green = parseInt(cleaned.substring(2, 4), 16);
      const blue = parseInt(cleaned.substring(4, 6), 16);
      if (!isNaN(red) && !isNaN(green) && !isNaN(blue)) {
        setR(red);
        setG(green);
        setB(blue);
      }
    }
  };

  const currentHex = rgbToHex(r, g, b);

  // Thêm hoặc cập nhật mảng màu vào danh sách
  const handleAddOrUpdateColor = () => {
    if (!partName.trim()) return;

    const newEntry: ColorChangeEntry = {
      id: Date.now().toString(),
      partName: partName.trim(),
      targetRgb: { r, g, b },
      targetHex: currentHex,
      finish,
      description: description.trim(),
      region: draftRegion || undefined,
      pin: draftRegion ? { x: Math.round(draftRegion.x + draftRegion.width / 2), y: Math.round(draftRegion.y + draftRegion.height / 2) } : undefined
    };

    if (activeEntryIndex !== null) {
      // Cập nhật mảng đang chọn
      setSettings(prev => {
        const updated = [...prev.colorChanges];
        updated[activeEntryIndex] = newEntry;
        return { ...prev, colorChanges: updated };
      });
      setActiveEntryIndex(null);
    } else {
      // Thêm mới
      setSettings(prev => ({
        ...prev,
        colorChanges: [...prev.colorChanges, newEntry]
      }));
    }

    // Reset form nhẹ nhàng
    setPartName('');
    setDescription('');
    setDraftRegion(null);
  };

  // Chọn một mảng từ danh sách để sửa
  const handleSelectEntryToEdit = (entry: ColorChangeEntry, index: number) => {
    setActiveEntryIndex(index);
    setPartName(entry.partName);
    setDescription(entry.description || '');
    if (entry.targetRgb) {
      setR(entry.targetRgb.r);
      setG(entry.targetRgb.g);
      setB(entry.targetRgb.b);
    }
    if (entry.finish) setFinish(entry.finish);
    setDraftRegion(entry.region || null);
  };

  // Xóa mảng màu
  const handleRemoveEntry = (index: number) => {
    setSettings(prev => ({
      ...prev,
      colorChanges: prev.colorChanges.filter((_, i) => i !== index)
    }));
    if (activeEntryIndex === index) {
      setActiveEntryIndex(null);
      setPartName('');
      setDescription('');
      setDraftRegion(null);
    }
  };

  return (
    <JobShell
      toolTitle="Đổi màu sản phẩm"
      toolIcon={<Palette size={20} />}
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
          {/* ======================= BƯỚC 1: ẢNH GỐC ======================= */}
          <StreamSection
        index={1}
        title="Ảnh sản phẩm gốc"
        status={colorChangeStep === 1 ? 'active' : 'done'}
        summary={`${settings.productName || 'Sản phẩm'} · ${settings.productImages[0] ? 'Đã có ảnh gốc' : 'Chưa có ảnh gốc'}`}
        onEdit={() => setColorChangeStep(1)}
      >
            <div className="space-y-5">
              <div className="space-y-3">
                <label className="text-xs font-bold text-mist uppercase tracking-wider flex items-center gap-2">
                  <Layers size={14} className="text-brand" />
                  Tải lên ảnh sản phẩm gốc cần đổi màu
                </label>

                <FileDropzone 
                  onFilesDrop={(f) => onImageUpload(f, 'product')} 
                  onClick={() => productFilesRef.current?.click()} 
                  className="h-64 bg-panel-2 border-2 border-dashed border-line rounded-2xl flex flex-col items-center justify-center cursor-pointer overflow-hidden group hover:border-brand transition-all p-4 relative"
                >
                  {settings.productImages[0] ? (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <img 
                        src={settings.productImages[0]} 
                        alt="Ảnh sản phẩm gốc" 
                        className="max-h-full max-w-full object-contain rounded-lg shadow-md" 
                        referrerPolicy="no-referrer" 
                      />
                      <div className="absolute bottom-2 right-2 px-2.5 py-1 bg-black/70 backdrop-blur-md rounded-lg text-[10px] text-white font-medium border border-white/10 flex items-center gap-1">
                        <Eye size={12} className="text-emerald-400" /> Đã sẵn sàng
                      </div>
                    </div>
                  ) : (
                    <div className="text-center space-y-2">
                      <div className="w-14 h-14 mx-auto rounded-2xl bg-panel-2 border border-line flex items-center justify-center text-mist-3 group-hover:text-brand group-hover:border-brand transition-colors shadow-lg">
                        <Palette size={28} />
                      </div>
                      <div className="text-xs font-bold text-mist">
                        Kéo thả ảnh sản phẩm hoặc click để tải lên
                      </div>
                      <p className="text-[11px] text-mist-3 max-w-sm mx-auto">
                        Ảnh chất lượng cao, rõ nét từng chi tiết vỏ nhựa, kim loại Inox và quai cầm.
                      </p>
                    </div>
                  )}
                </FileDropzone>
                <input type="file" hidden ref={productFilesRef} accept="image/*" onChange={e => onImageUpload(e, 'product')} />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-mist-3 uppercase mb-1">Tên sản phẩm</label>
                <input 
                  type="text" 
                  placeholder="VD: Nồi chiên không dầu Elmich, Ấm siêu tốc..." 
                  className="placeholder:text-mist-3 w-full bg-panel-2 border border-line rounded-xl px-4 py-3 text-xs text-mist outline-none focus:border-brand transition-colors" 
                  value={settings.productName} 
                  onChange={e => setSettings({ ...settings, productName: e.target.value })} 
                />
              </div>

              <button 
                disabled={!settings.productImages[0]} 
                onClick={() => setColorChangeStep(2)} 
                className="w-full py-4 bg-brand-gradient hover:brightness-110 shadow-brand text-white font-display font-bold rounded-full uppercase text-xs disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                Tiếp tục: Ghim mảng & Chọn mã màu RGB
                <ArrowRight size={16} />
              </button>
            </div>
      </StreamSection>

          {/* ======================= BƯỚC 2: KHOANH VÙNG & CHỌN MÃ RGB ======================= */}
          <StreamSection
        index={2}
        title="Khoanh vùng & mã RGB"
        status={colorChangeStep === 2 ? 'active' : colorChangeStep < 2 ? 'todo' : 'done'}
        summary={colorChangeStep < 2 ? 'Hoàn thành ảnh gốc để mở mục này' : `${settings.colorChanges.length} mảng màu`}
        onEdit={() => setColorChangeStep(2)}
      >
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* CỘT TRÁI (7/12): Canvas chọn vùng tương tác trên ảnh */}
                <div className="lg:col-span-7 space-y-3">
                  <ColorRegionSelector
                    imageUrl={settings.productImages[0]}
                    entries={settings.colorChanges}
                    onEntriesChange={(newEntries) => {
                      setSettings(prev => ({ ...prev, colorChanges: newEntries }));
                    }}
                    activeEntryIndex={activeEntryIndex}
                    onSelectEntry={(idx) => {
                      if (idx !== null && settings.colorChanges[idx]) {
                        handleSelectEntryToEdit(settings.colorChanges[idx], idx);
                      } else {
                        setActiveEntryIndex(null);
                        setPartName('');
                        setDescription('');
                        setDraftRegion(null);
                      }
                    }}
                    draftRegion={draftRegion}
                    onDraftRegionChange={setDraftRegion}
                    activeColorHex={currentHex}
                  />
                </div>

                {/* CỘT PHẢI (5/12): Bộ chọn mã màu RGB & mô tả chi tiết */}
                <div className="lg:col-span-5 space-y-4 bg-panel p-4 rounded-[24px] shadow-card border border-line">
                  <div className="flex items-center justify-between pb-2 border-b border-line">
                    <span className="text-xs font-bold text-mist flex items-center gap-1.5">
                      <Palette size={14} className="text-brand" />
                      {activeEntryIndex !== null ? `Chỉnh sửa mảng #${activeEntryIndex + 1}` : 'Thêm mảng màu mới'}
                    </span>
                    {activeEntryIndex !== null && (
                      <button 
                        onClick={() => {
                          setActiveEntryIndex(null);
                          setPartName('');
                          setDescription('');
                          setDraftRegion(null);
                        }}
                        className="text-[10px] text-mist-3 hover:text-mist"
                      >
                        Huỷ sửa
                      </button>
                    )}
                  </div>

                  {/* 1. Tên bộ phận */}
                  <div>
                    <label className="block text-[10px] font-bold text-mist-3 uppercase mb-1">
                      Tên bộ phận / Vị trí mảng
                    </label>
                    <input 
                      type="text" 
                      placeholder="VD: Thân vỏ ngoài, Tay cầm nắp, Đế máy..." 
                      className="placeholder:text-mist-3 w-full bg-panel-2 border border-line rounded-xl px-3 py-2 text-xs text-mist outline-none focus:border-brand" 
                      value={partName} 
                      onChange={e => setPartName(e.target.value)} 
                    />
                  </div>

                  {/* 2. Bảng chọn mã màu RGB & HEX */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold text-mist-3 uppercase">
                        Mã màu mục tiêu (RGB / HEX)
                      </label>
                      <div className="flex items-center gap-2">
                        {/* Swatch màu thực tế */}
                        <div 
                          style={{ backgroundColor: currentHex }}
                          className="w-6 h-6 rounded-lg border border-white/30 shadow-md"
                        />
                        <span className="font-mono text-xs font-bold text-mist">
                          {currentHex}
                        </span>
                      </div>
                    </div>

                    {/* Thanh trượt R, G, B */}
                    <div className="space-y-2 bg-panel-2 p-3 rounded-xl border border-line">
                      {/* RED */}
                      <div className="flex items-center gap-2 text-xs">
                        <span className="w-4 font-bold text-rose-400">R</span>
                        <input 
                          type="range" 
                          min="0" 
                          max="255" 
                          value={r} 
                          onChange={e => setR(Number(e.target.value))}
                          className="flex-1 accent-rose-500 cursor-pointer"
                        />
                        <input 
                          type="number" 
                          min="0" 
                          max="255" 
                          value={r} 
                          onChange={e => setR(Math.max(0, Math.min(255, Number(e.target.value))))}
                          className="w-12 bg-panel-2 border border-line rounded px-1.5 py-0.5 text-center text-xs text-mist font-mono"
                        />
                      </div>

                      {/* GREEN */}
                      <div className="flex items-center gap-2 text-xs">
                        <span className="w-4 font-bold text-emerald-400">G</span>
                        <input 
                          type="range" 
                          min="0" 
                          max="255" 
                          value={g} 
                          onChange={e => setG(Number(e.target.value))}
                          className="flex-1 accent-emerald-500 cursor-pointer"
                        />
                        <input 
                          type="number" 
                          min="0" 
                          max="255" 
                          value={g} 
                          onChange={e => setG(Math.max(0, Math.min(255, Number(e.target.value))))}
                          className="w-12 bg-panel-2 border border-line rounded px-1.5 py-0.5 text-center text-xs text-mist font-mono"
                        />
                      </div>

                      {/* BLUE */}
                      <div className="flex items-center gap-2 text-xs">
                        <span className="w-4 font-bold text-blue-400">B</span>
                        <input 
                          type="range" 
                          min="0" 
                          max="255" 
                          value={b} 
                          onChange={e => setB(Number(e.target.value))}
                          className="flex-1 accent-blue-500 cursor-pointer"
                        />
                        <input 
                          type="number" 
                          min="0" 
                          max="255" 
                          value={b} 
                          onChange={e => setB(Math.max(0, Math.min(255, Number(e.target.value))))}
                          className="w-12 bg-panel-2 border border-line rounded px-1.5 py-0.5 text-center text-xs text-mist font-mono"
                        />
                      </div>

                      {/* Input màu trực quan */}
                      <div className="pt-2 border-t border-line flex items-center justify-between text-xs">
                        <span className="text-[10px] text-mist-3">Chọn nhanh bằng bảng màu:</span>
                        <input 
                          type="color" 
                          value={currentHex} 
                          onChange={e => hexToRgb(e.target.value)}
                          className="w-8 h-6 bg-transparent border-0 cursor-pointer rounded overflow-hidden" 
                        />
                      </div>
                    </div>

                    {/* Palette gợi ý Elmich */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-mist-3 uppercase">Gợi ý màu Elmich cao cấp</span>
                      <div className="grid grid-cols-4 gap-1.5">
                        {ELMICH_PRESET_COLORS.map((preset, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setR(preset.r);
                              setG(preset.g);
                              setB(preset.b);
                            }}
                            className="p-1.5 rounded-lg bg-panel-2 border border-line hover:border-white transition-all text-left flex items-center gap-1.5 group"
                            title={preset.name}
                          >
                            <span 
                              style={{ backgroundColor: preset.hex }}
                              className="w-3.5 h-3.5 rounded-full inline-block flex-shrink-0 border border-white/20"
                            />
                            <span className="text-[9px] text-mist-2 truncate">
                              {preset.name.split(' ')[0]}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 3. Hoàn thiện bề mặt */}
                  <div>
                    <label className="block text-[10px] font-bold text-mist-3 uppercase mb-1">
                      Chất liệu hoàn thiện bề mặt
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 text-center">
                      {[
                        { id: 'MATTE' as const, label: 'Sơn mờ' },
                        { id: 'GLOSSY' as const, label: 'Sơn bóng' },
                        { id: 'METALLIC' as const, label: 'Ánh kim' },
                        { id: 'SATIN' as const, label: 'Satin mịn' },
                        { id: 'INOX_POLISHED' as const, label: '✨ Inox bóng gương' },
                        { id: 'INOX_BRUSHED' as const, label: 'Inox xước 304' }
                      ].map(item => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setFinish(item.id)}
                          className={`py-1.5 px-1 rounded-lg text-[10px] font-bold border transition-all ${
                            finish === item.id 
                              ? 'border-brand bg-brand text-white shadow-sm' 
                              : 'border-line bg-panel-2 text-mist-3 hover:text-mist'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 4. Mô tả text chi tiết cho mảng màu */}
                  <div>
                    <label className="block text-[10px] font-bold text-mist-3 uppercase mb-1">
                      Mô tả chi tiết vùng màu (Text Description)
                    </label>
                    <textarea 
                      placeholder="VD: Chỉ đổi màu cho phần vỏ nhựa ABS màu trắng cũ sang màu mới, giữ nguyên viền Inox 304 và núm xoay mạ chrome..." 
                      className="placeholder:text-mist-3 w-full bg-panel-2 border border-line rounded-xl px-3 py-2 text-xs text-mist outline-none focus:border-brand h-16 resize-none custom-scrollbar" 
                      value={description} 
                      onChange={e => setDescription(e.target.value)} 
                    />
                  </div>

                  {/* Nút thêm / cập nhật */}
                  <button
                    type="button"
                    onClick={handleAddOrUpdateColor}
                    disabled={!partName.trim()}
                    className="w-full py-3 bg-brand-gradient hover:brightness-110 shadow-brand disabled:opacity-50 text-white rounded-full text-xs font-display font-bold transition-all flex items-center justify-center gap-1.5"
                  >
                    <Plus size={15} />
                    {activeEntryIndex !== null ? 'Cập nhật mảng màu' : '+ Thêm vào danh sách đổi màu'}
                  </button>
                </div>
              </div>

              {/* Danh sách các mảng màu đã cấu hình */}
              {settings.colorChanges.length > 0 && (
                <div className="p-4 rounded-[24px] shadow-card bg-panel border border-line space-y-3">
                  <span className="text-xs font-bold text-mist flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-emerald-400" />
                    Danh sách các mảng màu sẽ đổi ({settings.colorChanges.length} mảng)
                  </span>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {settings.colorChanges.map((item, idx) => {
                      const hexColor = item.targetHex || rgbToHex(item.targetRgb?.r || 200, item.targetRgb?.g || 16, item.targetRgb?.b || 46);
                      const isSelected = activeEntryIndex === idx;

                      return (
                        <div 
                          key={idx}
                          onClick={() => handleSelectEntryToEdit(item, idx)}
                          className={`p-3 rounded-xl border bg-panel-2 cursor-pointer transition-all flex flex-col justify-between relative group ${
                            isSelected ? 'border-brand ring-1 ring-brand' : 'border-line hover:border-line-strong'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span 
                                style={{ backgroundColor: hexColor }}
                                className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white border border-white/30 shadow"
                              >
                                {idx + 1}
                              </span>
                              <div>
                                <h4 className="text-xs font-bold text-mist">{item.partName}</h4>
                                <span className="font-mono text-[10px] text-mist-3">
                                  {hexColor} • RGB({item.targetRgb?.r || 0}, {item.targetRgb?.g || 0}, {item.targetRgb?.b || 0})
                                </span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveEntry(idx);
                              }}
                              className="text-mist-3 hover:text-rose-400 p-1 transition-colors"
                              title="Xóa mảng này"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>

                          {item.description && (
                            <p className="text-[10px] text-mist-3 mt-2 line-clamp-2 italic">
                              "{item.description}"
                            </p>
                          )}

                          <div className="mt-2 pt-2 border-t border-line/50 flex items-center justify-between text-[9px] text-mist-3">
                            <span>Bề mặt: <strong className="text-mist">
                              {item.finish === 'INOX_POLISHED' ? '✨ Inox bóng gương' :
                               item.finish === 'INOX_BRUSHED' ? 'Inox xước 304' :
                               item.finish === 'GLOSSY' ? 'Sơn bóng' :
                               item.finish === 'METALLIC' ? 'Ánh kim' :
                               item.finish === 'SATIN' ? 'Satin mịn' : 'Sơn mờ'}
                            </strong></span>
                            {item.region ? (
                              <span className="text-emerald-400">Vùng ({item.region.width.toFixed(0)}% × {item.region.height.toFixed(0)}%)</span>
                            ) : item.pin ? (
                              <span className="text-emerald-400">Ghim (X:{item.pin.x}%, Y:{item.pin.y}%)</span>
                            ) : null}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Điều hướng */}
              <div className="flex gap-3">
                <button 
                  onClick={() => setColorChangeStep(1)} 
                  className="flex-1 py-3.5 border border-line bg-panel hover:bg-panel-2 text-mist rounded-full text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                >
                  <ArrowLeft size={14} /> Quay lại
                </button>
                <button 
                  disabled={settings.colorChanges.length === 0}
                  onClick={() => setColorChangeStep(3)} 
                  className="flex-[2] py-3.5 bg-brand-gradient hover:brightness-110 shadow-brand disabled:opacity-50 text-white font-display font-bold rounded-full uppercase text-xs transition-colors flex items-center justify-center gap-2 shadow-lg"
                >
                  Tiếp tục: Cấu hình studio & Xuất bản
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
      </StreamSection>

          {/* ======================= BƯỚC 3: XUẤT BẢN ======================= */}
          <StreamSection
        index={3}
        title="Xuất bản"
        status={colorChangeStep === 3 ? 'active' : 'todo'}
        summary={colorChangeStep < 3 ? 'Hoàn thành khoanh vùng để mở mục này' : undefined}
      >
            <div className="space-y-6">
              <div className="p-4 rounded-[24px] shadow-card bg-panel border border-line space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-mist flex items-center gap-2">
                    <Sliders size={14} className="text-mist-3" />
                    Cấu hình Studio & Model AI
                  </span>
                  <span className="text-[11px] text-mist-3">
                    Đã cấu hình: <strong className="text-mist">{settings.colorChanges.length} mảng màu</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-mist-3 uppercase mb-1.5">Tỷ lệ khung hình</label>
                    <div className="grid grid-cols-4 gap-2">
                      {(['1:1', '4:3', '3:4', '16:9'] as const).map(ratio => (
                        <button
                          key={ratio}
                          type="button"
                          onClick={() => setSettings({ ...settings, aspectRatio: ratio })}
                          className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                            settings.aspectRatio === ratio
                              ? 'border-brand bg-brand text-white shadow-sm'
                              : 'border-line bg-panel-2 text-mist-2 hover:border-line-strong'
                          }`}
                        >
                          {ratio}
                        </button>
                      ))}
                    </div>
                  </div>

                  <ModelSelection 
                    imageSize={settings.imageSize} 
                    onChange={(size) => setSettings({ ...settings, imageSize: size })} 
                    imageModel={settings.imageModel} 
                    onModelChange={(model) => setSettings({ ...settings, imageModel: model })} 
                  />
                </div>
              </div>

              {/* Điều hướng & Nút Tạo ảnh */}
              <div className="flex gap-3">
                <button 
                  onClick={() => setColorChangeStep(2)} 
                  className="flex-1 py-4 border border-line bg-panel hover:bg-panel-2 text-mist rounded-full text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                >
                  <ArrowLeft size={14} /> Quay lại
                </button>
                <button 
                  onClick={() => startGeneration()} 
                  className="flex-[2] py-4 bg-brand-gradient hover:brightness-110 text-white font-display font-bold rounded-full uppercase text-xs transition-all flex items-center justify-center gap-2 shadow-brand active:scale-[0.99]"
                >
                  <Sparkles size={16} />
                  🚀 Tạo ảnh đổi màu sản phẩm chính xác
                </button>
              </div>
            </div>
      </StreamSection>
    </JobShell>
  );
};
