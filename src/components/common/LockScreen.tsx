import React, { useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { MonkeySay } from './MonkeySay';
import { MascotAstro } from './Mascot';
import { CosmicDecor } from './CosmicDecor';

interface LockScreenProps {
  onUnlock: () => void;
}

export const LockScreen: React.FC<LockScreenProps> = ({ onUnlock }) => {
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === '15012026' || passwordInput === '1111') {
      onUnlock();
    } else {
      setPasswordError("Mật khẩu không chính xác. Vui lòng thử lại.");
    }
  };

  return (
    <div className="fixed inset-0 z-[300] bg-cosmic flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      {/* Quầng tinh vân tím đậm rất mờ phía sau thẻ + decor vũ trụ */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(560px_circle_at_50%_38%,rgba(62,38,168,0.22),transparent_65%)]" />
      <CosmicDecor />
      <div className="relative bg-panel backdrop-blur-xl border border-line rounded-[28px] p-5 sm:p-8 max-w-md w-full shadow-pop text-center my-auto animate-rise">
        {/* Khỉ phi hành gia lơ lửng chào ở đầu thẻ — hero của theme vũ trụ,
            kèm bong bóng thoại chỉ dẫn (điểm chạm thân thiện đầu tiên). */}
        <div className="flex justify-center mb-2">
          <MascotAstro size={148} />
        </div>
        <div className="text-left mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-display font-bold text-cosmic-gradient mb-4">Elmich AI Design Studio</h2>
          <MonkeySay
            pose="hello"
            text="Chào bạn! iOhk là khỉ thợ của xưởng ảnh Elmich nè — chuyên thiết kế sản phẩm, bao bì & kiểm duyệt. Nhập mã PIN để iOhk mở cửa studio cho bạn nha!"
          />
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-4 text-left">
          <div>
            <label className="block text-xs font-bold text-mist-2 uppercase mb-2">Nhập mã truy cập</label>
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => {
                setPasswordInput(e.target.value);
                setPasswordError('');
              }}
              placeholder="••••••••"
              className="w-full bg-ink border border-line rounded-2xl px-4 py-3 sm:py-3.5 text-mist placeholder:text-mist-3 text-center tracking-widest text-base sm:text-lg font-mono focus:outline-none focus:border-brand transition-colors"
              autoFocus
            />
          </div>

          {passwordError && (
            <p className="text-red-500 text-xs font-semibold text-center">{passwordError}</p>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] py-3.5 sm:py-4 bg-brand-gradient text-white font-display font-bold rounded-full text-base transition-all flex items-center justify-center gap-2 shadow-brand hover:brightness-110 active:scale-[0.99] cursor-pointer"
          >
            <span>Mở khóa Studio</span>
            <ArrowRight size={18} />
          </button>
        </form>

        <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-line/60 flex items-center justify-center gap-2 text-xs text-mist-3">
          <ShieldCheck size={14} className="text-emerald-500" />
          <span>Bảo mật nội bộ Elmich Vietnam</span>
        </div>
      </div>
    </div>
  );
};
