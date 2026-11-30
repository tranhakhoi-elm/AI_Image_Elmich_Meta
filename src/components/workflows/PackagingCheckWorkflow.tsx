import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as XLSX from 'xlsx';
import { 
  ArrowLeft, 
  Trash2, 
  Box, 
  Loader2, 
  Sparkles, 
  Download, 
  X, 
  Check,
  AlertCircle,
  ClipboardCheck
} from 'lucide-react';
import { AppState, PackagingStandardParam } from '../../../types';
import { analyzePackagingContent, extractStandardParamsWithAI } from '../../../services/geminiService';
import { StepIndicator } from '../common/StepIndicator';
import { JobShell } from '../stream/JobShell';

interface PackagingCheckWorkflowProps {
  onBackToMenu: () => void;
  appState: AppState;
  setAppState: (state: AppState) => void;
  setLoadingMessage: (msg: string) => void;
  setAlertMessage: (msg: string | null) => void;
}

/**
 * Workflow — Kiểm tra đối chiếu bao bì (PACKAGING_CHECK), component tự
 * quản ở cột chính. Đã bọc JobShell ở mức khung header + đổi tông sáng B:
 * component không nhận settings.productName nên header dùng chuỗi tiêu đề
 * mô tả của công cụ và KHÔNG truyền onProductNameChange; toàn bộ nội dung
 * bên trong (StepIndicator + 3 bước nội bộ + bảng kết quả) giữ nguyên cấu
 * trúc/state như bản cũ, chỉ đổi tông màu (riêng bảng kết quả: ĐẠT →
 * emerald-600/mint-soft, KHÔNG ĐẠT → red-500/blush-soft cho dễ đọc trên
 * nền sáng).
 */
export const PackagingCheckWorkflow: React.FC<PackagingCheckWorkflowProps> = ({
  onBackToMenu,
  appState,
  setAppState,
  setLoadingMessage,
  setAlertMessage
}) => {
  const [packagingCheckStep, setPackagingCheckStep] = useState<number>(1);
  const [packagingInputMode, setPackagingInputMode] = useState<'EXCEL' | 'MANUAL'>('EXCEL');
  const [pastedText, setPastedText] = useState<string>('');
  const [standardParams, setStandardParams] = useState<PackagingStandardParam[]>([]);
  const [packagingFiles, setPackagingFiles] = useState<{ name: string; data: string }[]>([]);
  const [packagingCheckResult, setPackagingCheckResult] = useState<any>(null);
  const productFilesRef = useRef<HTMLInputElement>(null);

  const handleExcelUpload = async (filesOrEvent: React.ChangeEvent<HTMLInputElement> | FileList) => {
    const files = 'target' in filesOrEvent ? filesOrEvent.target.files : filesOrEvent;
    const file = files?.[0];
    if (!file) return;
    if (appState !== AppState.READY) return; // tránh chọn file khác trong lúc file trước đang được AI phân tích
    setLoadingMessage("AI đang phân tích dữ liệu Excel...");
    setAppState(AppState.ANALYZING);
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      
      let textData = "";
      workbook.SheetNames.forEach(sheetName => {
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];
        jsonData.forEach(row => {
          textData += row.join(" \t ") + "\n";
        });
      });
      
      const aiParams = await extractStandardParamsWithAI(textData);
      setStandardParams(aiParams);
    } catch (err: any) {
      console.error(err);
      setAlertMessage("Lỗi khi đọc file Excel: " + err.message);
    } finally {
      setAppState(AppState.READY);
    }
    if ('target' in filesOrEvent && filesOrEvent.target) filesOrEvent.target.value = '';
  };

  const handleAnalyzePastedData = async () => {
    // Khóa lại nếu đang có 1 lần phân tích khác chạy dở (tránh gọi AI trùng
    // lặp/song song dẫn đến race condition khi kết quả trả về không theo
    // đúng thứ tự) — nút bên dưới cũng đã disable theo appState, đây là
    // lớp bảo vệ thứ 2 phòng trường hợp gọi hàm trực tiếp.
    if (appState !== AppState.READY) return;
    const text = pastedText.trim();
    if (!text) return;

    setLoadingMessage("AI đang phân tích dữ liệu văn bản...");
    setAppState(AppState.ANALYZING);
    try {
      const aiParams = await extractStandardParamsWithAI(text);
      setStandardParams(aiParams);
    } catch (err: any) {
      console.error(err);
      setAlertMessage("Lỗi phân tích: " + err.message);
    } finally {
      setAppState(AppState.READY);
    }
  };

  const addStandardParam = () => setStandardParams(prev => [...prev, { key: '', value: '' }]);
  const updateStandardParam = (index: number, field: 'key' | 'value', val: string) => {
    setStandardParams(prev => {
      const newParams = [...prev];
      newParams[index][field] = val;
      return newParams;
    });
  };
  const removeStandardParam = (index: number) => {
    setStandardParams(prev => prev.filter((_, i) => i !== index));
  };

  const exportPackagingReport = () => {
    if (!packagingCheckResult || !packagingCheckResult.params) return;

    const data: any[] = [];
    packagingCheckResult.params.forEach((res: any) => {
      const row: any = {
        'Thông số': res.key,
        'Giá trị chuẩn': res.expected || '-',
        'Khớp (Tổng thể)': res.match ? 'ĐẠT' : 'KHÔNG ĐẠT',
      };

      packagingFiles.forEach((file, fIdx) => {
        let fileResult = (res.fileResults || []).find((fr: any) => {
          if (!fr.fileName) return false;
          const cleanFr = fr.fileName.toLowerCase().trim();
          const cleanF = file.name.toLowerCase().trim();
          return cleanFr === cleanF || cleanFr.includes(cleanF) || cleanF.includes(cleanFr);
        });
        if (!fileResult && (res.fileResults || []).length === packagingFiles.length) {
          fileResult = (res.fileResults || [])[fIdx];
        }

        row[`File: ${file.name} (Thực tế)`] = fileResult ? (fileResult.actual || 'Không tìm thấy') : 'Không có dữ liệu';
        row[`File: ${file.name} (Ghi chú)`] = fileResult ? (fileResult.notes || '') : '';
        row[`File: ${file.name} (Đánh giá)`] = fileResult ? (fileResult.match ? 'ĐẠT' : 'KHÔNG ĐẠT') : '-';
      });

      data.push(row);
    });

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "BaoCaoKiemTra");
    XLSX.writeFile(workbook, `BaoCao_KiemTraBaoBi_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const runPackagingCheck = async () => {
    if (packagingFiles.length === 0) return;
    setAppState(AppState.ANALYZING);
    setLoadingMessage("AI đang quét thiết kế và đối chiếu thông số...");
    
    try {
      const result = await analyzePackagingContent(packagingFiles, standardParams);
      
      const enrichedParams = standardParams.filter(p => p.value.trim() !== '').map(param => {
        const aiResult = (result.params || []).find((res: any) => 
          res.key && (
            res.key.toLowerCase().trim() === param.key.toLowerCase().trim() ||
            res.key.toLowerCase().trim().includes(param.key.toLowerCase().trim()) ||
            param.key.toLowerCase().trim().includes(res.key.toLowerCase().trim())
          )
        );
        
        if (aiResult) {
          return {
            ...aiResult,
            key: param.key,
            expected: param.value
          };
        } else {
          return {
            key: param.key,
            expected: param.value,
            match: false,
            fileResults: []
          };
        }
      });

      setPackagingCheckResult({
        params: enrichedParams
      });
      setPackagingCheckStep(3);
    } catch (e) {
      console.error(e);
      setAlertMessage("Lỗi trong quá trình kiểm tra. Vui lòng thử lại.");
    } finally {
      setAppState(AppState.READY);
    }
  };

  return (
    <JobShell
      toolTitle="Kiểm tra bao bì"
      toolIcon={<ClipboardCheck size={20} />}
      productName="Kiểm tra đối chiếu Bao bì & Dữ liệu chuẩn"
      fixBar={null}
    >
    <div className="space-y-6">
      <button onClick={onBackToMenu} className="flex items-center gap-2 text-mist-2 hover:text-mist transition-colors text-sm font-bold mb-2">
        <ArrowLeft size={16} /> Quay lại Menu
      </button>
      <StepIndicator current={packagingCheckStep} total={3} labels={['Nhập dữ liệu chuẩn', 'Tải thiết kế', 'Kết quả']} />
      
      <AnimatePresence mode="wait">
        <motion.div
          key={packagingCheckStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="space-y-6"
        >
          {packagingCheckStep === 1 && (
            <div className="space-y-4">
              <div className="flex gap-2 p-1 bg-panel-2 rounded-xl border border-line">
                <button onClick={() => setPackagingInputMode('EXCEL')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${packagingInputMode === 'EXCEL' ? 'bg-brand text-white' : 'text-mist-2 hover:text-mist'}`}>Nhập từ Excel</button>
                <button onClick={() => setPackagingInputMode('MANUAL')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${packagingInputMode === 'MANUAL' ? 'bg-brand text-white' : 'text-mist-2 hover:text-mist'}`}>Nhập thủ công</button>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
                <div className="space-y-4">
                  {packagingInputMode === 'EXCEL' ? (
                    <div className="bg-panel border border-line rounded-xl p-6 text-center">
                      <div className="mb-4 text-mist text-sm">Tải lên file Excel (.xlsx) chứa dữ liệu chuẩn của bao bì</div>
                      <input
                        type="file"
                        accept=".xlsx, .xls, .csv"
                        onChange={handleExcelUpload}
                        disabled={appState !== AppState.READY}
                        className="block w-full text-sm text-mist-2 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand/10 file:text-brand hover:file:bg-brand/20 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                  ) : (
                    <div className="bg-panel border border-line rounded-xl p-4">
                      <span className="text-mist text-xs font-bold block mb-2">Dán dữ liệu từ Excel (Copy các cột Tên thông số, Giá trị):</span>
                      <textarea
                        className="w-full h-24 bg-panel-3 border border-line rounded-lg p-2 text-mist text-xs outline-none focus:border-brand resize-none disabled:opacity-50"
                        placeholder="Dán nội dung bảng vào đây, sau đó bấm Phân tích..."
                        value={pastedText}
                        onChange={(e) => setPastedText(e.target.value)}
                        disabled={appState !== AppState.READY}
                      ></textarea>
                      <div className="flex justify-end gap-2 mt-2">
                        <button onClick={addStandardParam} className="px-3 py-1.5 bg-panel border-line hover:bg-panel-2 text-mist rounded-full text-xs font-bold transition-all border">+ Thêm 1 dòng trống</button>
                        <button
                          onClick={handleAnalyzePastedData}
                          disabled={!pastedText.trim() || appState !== AppState.READY}
                          className="px-3 py-1.5 bg-brand-gradient hover:brightness-110 text-white rounded-full shadow-brand text-xs font-bold transition-all disabled:opacity-50 flex items-center gap-1.5"
                        >
                          {appState === AppState.ANALYZING ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
                          Phân tích
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  {standardParams.length > 0 && (
                    <div className="bg-panel border border-line rounded-xl overflow-hidden">
                      <div className="p-4 border-b border-line flex justify-between items-center">
                        <h3 className="text-mist text-sm font-bold">Dữ liệu chuẩn trích xuất ({standardParams.length} thông số)</h3>
                        <button onClick={addStandardParam} className="text-xs text-brand hover:underline font-bold">+ Thêm thông số</button>
                      </div>
                      <div className="max-h-64 overflow-y-auto custom-scrollbar">
                        <table className="w-full text-left text-xs text-mist">
                          <thead className="bg-panel-3 sticky top-0">
                            <tr>
                              <th className="p-3 font-semibold">Thông số</th>
                              <th className="p-3 font-semibold">Giá trị chuẩn</th>
                              <th className="p-3 w-10"></th>
                            </tr>
                          </thead>
                          <tbody>
                            {standardParams.map((param, index) => (
                              <tr key={index} className="border-b border-line">
                                <td className="p-2">
                                  <input
                                    value={param.key}
                                    onChange={(e) => updateStandardParam(index, 'key', e.target.value)}
                                    className="w-full bg-transparent border-none outline-none focus:ring-1 focus:ring-brand rounded px-2 py-1"
                                  />
                                </td>
                                <td className="p-2">
                                  <input
                                    value={param.value}
                                    onChange={(e) => updateStandardParam(index, 'value', e.target.value)}
                                    className="w-full bg-transparent border-none outline-none focus:ring-1 focus:ring-brand rounded px-2 py-1"
                                  />
                                </td>
                                <td className="p-2 text-center">
                                  <button onClick={() => removeStandardParam(index)} className="text-red-500 hover:text-red-500">
                                    <Trash2 size={14} />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <button
                disabled={standardParams.length === 0} 
                onClick={() => setPackagingCheckStep(2)} 
                className="w-full py-4 bg-brand-gradient text-white font-display font-bold rounded-full uppercase text-xs shadow-brand disabled:opacity-50 hover:brightness-110 transition-all"
              >
                Tiếp tục tải thiết kế
              </button>
            </div>
          )}

          {packagingCheckStep === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
                <div className="space-y-4">
                  <label className="block text-[9px] font-bold text-mist uppercase mt-4">Tải lên các file thiết kế bao bì (Ảnh hoặc PDF)</label>
                  <div
                    onClick={() => productFilesRef.current?.click()}
                    className="h-32 w-full bg-panel border-2 border-dashed border-line rounded-xl flex items-center justify-center cursor-pointer overflow-hidden relative group hover:border-brand transition-all"
                  >
                    <span className="text-mist font-bold uppercase text-[10px] group-hover:text-brand">+ Chọn file thiết kế (Hộp màu, Tem phụ, Thùng carton...)</span>
                  </div>
                  <input
                    type="file"
                    hidden
                    multiple
                    ref={productFilesRef}
                    accept="image/*, application/pdf"
                    onChange={e => {
                      const files = Array.from(e.target.files || []) as File[];
                      if (files.length > 0) {
                        files.forEach(file => {
                          const reader = new FileReader();
                          reader.onload = () => {
                            setPackagingFiles(prev => [...prev, { name: file.name, data: reader.result as string }]);
                          };
                          reader.readAsDataURL(file);
                        });
                      }
                      e.target.value = '';
                    }}
                  />
                </div>

                <div className="space-y-4">
                  {packagingFiles.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 mt-4">
                      {packagingFiles.map((f, i) => (
                        <div key={i} className="relative bg-panel border border-line rounded-xl p-2 flex items-center gap-2">
                          {f.data.startsWith('data:application/pdf') ? (
                            <div className="w-10 h-10 bg-panel-3 rounded flex items-center justify-center shrink-0">
                              <Box size={20} className="text-brand" />
                            </div>
                          ) : (
                            <img src={f.data} className="w-10 h-10 rounded object-cover shrink-0" referrerPolicy="no-referrer" alt={f.name} />
                          )}
                          <span className="text-mist text-xs truncate flex-1">{f.name}</span>
                          <button onClick={() => setPackagingFiles(prev => prev.filter((_, idx) => idx !== i))} className="text-red-500 hover:text-red-500 p-1 shrink-0">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2 mt-4">
                <button onClick={() => setPackagingCheckStep(1)} className="flex-1 py-4 border border-line bg-panel text-mist rounded-full text-[10px] font-bold hover:bg-panel-2">Quay lại</button>
                <button 
                  disabled={packagingFiles.length === 0 || appState !== AppState.READY} 
                  onClick={runPackagingCheck} 
                  className="flex-[2] py-4 bg-brand-gradient text-white font-display font-bold rounded-full uppercase text-xs shadow-brand disabled:opacity-50 hover:brightness-110 transition-all flex items-center justify-center gap-2"
                >
                  {appState === AppState.ANALYZING ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                  Bắt đầu AI Kiểm tra
                </button>
              </div>
            </div>
          )}

          {packagingCheckStep === 3 && packagingCheckResult && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-mist font-bold text-sm uppercase">Kết quả kiểm tra AI</h3>
                <button onClick={exportPackagingReport} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-full text-xs font-bold transition-colors">
                  <Download size={14} />
                  Xuất báo cáo
                </button>
              </div>
              
              <div className="overflow-x-auto custom-scrollbar mt-4 border border-line rounded-xl bg-panel max-h-[500px]">
                <table className="w-full text-left text-xs text-mist-2 min-w-[600px] relative">
                  <thead className="bg-panel-2 text-mist-3 uppercase text-[10px] tracking-wider sticky top-0 z-10 shadow-md">
                    <tr>
                      <th className="px-4 py-3 min-w-[150px] border-r border-b border-line font-bold">Thông số</th>
                      <th className="px-4 py-3 min-w-[150px] border-r border-b border-line font-bold">Chuẩn</th>
                      {packagingFiles.map((file, idx) => (
                        <th key={idx} className="px-4 py-3 min-w-[200px] border-r border-b border-line last:border-r-0 truncate max-w-[200px]" title={file.name}>
                          <div className="flex items-center gap-1.5 font-bold">
                            <Box size={14} className="text-brand" />
                            <span className="truncate">{file.name}</span>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {packagingCheckResult.params.map((res: any, idx: number) => (
                      <tr key={idx} className={`hover:bg-panel-2 transition-colors ${!res.match ? 'bg-blush-soft' : 'bg-mint-soft/50'}`}>
                        <td className="px-4 py-4 border-r border-line align-top">
                          <div className="font-bold text-mist mb-1 flex items-start justify-between gap-2">
                            <span>{res.key}</span>
                            {!res.match && <X size={14} className="text-red-500 shrink-0 mt-0.5" />}
                            {res.match && <Check size={14} className="text-emerald-600 shrink-0 mt-0.5" />}
                          </div>
                        </td>
                        <td className="px-4 py-4 border-r border-line text-mist font-medium align-top">
                          {res.expected || '-'}
                        </td>
                        {packagingFiles.map((file, fIdx) => {
                          let fileResult = (res.fileResults || []).find((fr: any) => {
                            if (!fr.fileName) return false;
                            const cleanFr = fr.fileName.toLowerCase().trim();
                            const cleanF = file.name.toLowerCase().trim();
                            return cleanFr === cleanF || cleanFr.includes(cleanF) || cleanF.includes(cleanFr);
                          });
                          if (!fileResult && (res.fileResults || []).length === packagingFiles.length) {
                            fileResult = (res.fileResults || [])[fIdx];
                          }
                          if (!fileResult) {
                            return <td key={fIdx} className="px-4 py-4 border-r border-line last:border-r-0 align-top text-mist-3 text-[11px] italic">Không có dữ liệu</td>;
                          }
                          return (
                            <td key={fIdx} className="px-4 py-4 border-r border-line last:border-r-0 align-top">
                              <div className={`font-medium mb-1 ${fileResult.match ? 'text-emerald-600' : 'text-red-500'}`}>
                                {fileResult.actual || 'Không tìm thấy'}
                              </div>
                              {!fileResult.match && fileResult.notes && (
                                <div className="mt-2 text-[10px] text-red-500 bg-blush-soft p-2 rounded-lg flex items-start gap-1.5">
                                  <AlertCircle size={12} className="shrink-0 mt-0.5" />
                                  <span className="leading-relaxed">{fileResult.notes}</span>
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex gap-2 pt-2">
                <button onClick={() => setPackagingCheckStep(1)} className="flex-1 py-4 border border-line bg-panel text-mist rounded-full text-[10px] font-bold hover:bg-panel-2">Bắt đầu lại</button>
                <button onClick={() => setPackagingCheckStep(2)} className="flex-1 py-4 bg-panel border border-line text-mist font-bold rounded-full text-[10px] hover:bg-panel-2">Kiểm tra lại thiết kế</button>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
    </JobShell>
  );
};
