import React, { useState } from 'react';
import { X, Star, ExternalLink, ThumbsUp, Heart, CheckCircle2 } from 'lucide-react';
import { ScienceBitLogo } from './ScienceBitLogo';

interface RateAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.sciencebit.climaradarpro';

export const RateAppModal: React.FC<RateAppModalProps> = ({ isOpen, onClose }) => {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleOpenPlayStore = () => {
    window.open(PLAY_STORE_URL, '_blank', 'noopener,noreferrer');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
        {/* Top bar */}
        <div className="bg-slate-800 border-b border-slate-700/60 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ScienceBitLogo theme="dark" size="sm" />
            <span className="text-xs text-slate-400 font-semibold">• Avaliação</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shadow-lg shadow-amber-500/20 text-3xl">
            ⭐
          </div>

          <div>
            <h3 className="text-xl font-bold text-slate-100">
              Avalie o Clima & Radar PRO
            </h3>
            <p className="text-xs text-slate-400 mt-1.5 max-w-xs mx-auto">
              Sua avaliação de 5 estrelas no Google Play ajuda outros usuários a descobrirem previsões precisas e apoia novos desenvolvimentos!
            </p>
          </div>

          {/* Stars Selection */}
          <div className="flex items-center justify-center gap-2 py-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(null)}
                className="p-1 rounded-lg transition-transform hover:scale-110 cursor-pointer"
                title={`${star} estrelas`}
              >
                <Star
                  className={`w-8 h-8 ${
                    (hoverRating !== null ? star <= hoverRating : star <= rating)
                      ? 'text-amber-400 fill-amber-400 drop-shadow-md'
                      : 'text-slate-600'
                  }`}
                />
              </button>
            ))}
          </div>

          <p className="text-xs text-amber-300/90 font-medium">
            {rating === 5 ? 'Excelente! Muito obrigado pelo apoio 🌟' : 'Obrigado por nos ajudar a melhorar continuamente!'}
          </p>

          {/* Action buttons */}
          <div className="space-y-2.5 pt-2">
            <button
              onClick={handleOpenPlayStore}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:brightness-110 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 transition-all cursor-pointer"
            >
              <Star className="w-4 h-4 fill-slate-950" />
              <span>Avaliar na Google Play Store</span>
              <ExternalLink className="w-4 h-4 ml-1" />
            </button>

            <button
              onClick={onClose}
              className="w-full py-2.5 text-xs text-slate-400 hover:text-slate-200 font-medium transition-colors"
            >
              Lembrar mais tarde
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
