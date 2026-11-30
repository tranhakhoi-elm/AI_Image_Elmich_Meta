import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { AppState } from '../../../types';
import { MascotAstro } from './Mascot';
import { MonkeySay } from './MonkeySay';

interface LoadingModalProps {
  appState: AppState;
  loadingMessage: string;
}

export const LoadingModal: React.FC<LoadingModalProps> = ({ appState, loadingMessage }) => {
  const isLoading = appState === AppState.GENERATING || appState === AppState.ANALYZING;

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-ink/80 backdrop-blur-md pointer-events-auto"
        >
          <div className="bg-panel backdrop-blur-xl border border-line rounded-[24px] p-8 max-w-md w-full mx-4 shadow-pop flex flex-col items-center text-center">
            <MascotAstro size={112} className="mb-5" />
            <div className="w-16 h-16 rounded-full bg-brand/10 border border-brand/30 flex items-center justify-center mb-6 relative">
              <Loader2 size={32} className="text-brand animate-spin" />
            </div>
            <h3 className="text-mist font-display font-bold text-lg mb-4">Hệ thống đang xử lý</h3>
            {/* Dòng trạng thái do chính khỉ camera "nói" trong bong bóng thoại */}
            <MonkeySay
              pose="camera"
              text={loadingMessage || 'iOhk đang tác nghiệp nè, bạn chờ một chút nha…'}
              className="w-full text-left mb-4"
            />
            <p className="text-mist-3 text-xs leading-relaxed">
              Vui lòng chờ trong giây lát. Quá trình phân tích đồ họa AI và tạo ảnh có thể mất từ 5 đến 20 giây tùy theo tác vụ...
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
