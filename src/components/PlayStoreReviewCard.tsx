import React, { useState, useEffect } from 'react';
import { Star, ExternalLink, X, Heart, ShieldCheck, CheckCircle2, MessageCircle } from 'lucide-react';
import { 
  launchPlayStoreReview, 
  submitRating, 
  shouldShowReviewPrompt, 
  dismissReviewPrompt,
  SUPPORT_WHATSAPP_NUMBER_DISPLAY
} from '../services/inAppReviewService';
import { ScienceBitLogo } from './ScienceBitLogo';

interface PlayStoreReviewCardProps {
  onOpenDirectModal?: () => void;
}

export const PlayStoreReviewCard: React.FC<PlayStoreReviewCardProps> = ({ onOpenDirectModal }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [isLowRating, setIsLowRating] = useState(false);

  useEffect(() => {
    setIsVisible(shouldShowReviewPrompt());
  }, []);

  if (!isVisible) return null;

  const handleStarClick = async (star: number) => {
    setSelectedRating(star);
    if (star >= 4) {
      setIsLowRating(false);
      setSubmittedMessage('Muito obrigado! Abrindo avaliação rápida do Google Play...');
      setTimeout(async () => {
        await launchPlayStoreReview();
      }, 600);
    } else {
      setIsLowRating(true);
      setSubmittedMessage('Queremos te ouvir! Fale conosco no WhatsApp para podermos melhorar o app:');
    }
  };

  const handleDismiss = () => {
    dismissReviewPrompt(3);
    setIsVisible(false);
  };

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 border border-amber-500/30 p-5 shadow-xl shadow-amber-500/5">
      {/* Decorative background glow */}
      <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 -mb-6 w-36 h-36 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* Close / Dismiss button */}
      <button
        onClick={handleDismiss}
        className="absolute top-3.5 right-3.5 p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 transition-colors cursor-pointer"
        title="Lembrar mais tarde"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left side: branding & message */}
        <div className="space-y-1.5 max-w-xl">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              Google Play In-App Review
            </span>

            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              • Science Bit Computer
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-bold text-slate-100 flex items-center gap-2">
            <span>Gostando das previsões do Clima PRO - ScienceBit?</span>
            <span className="text-amber-400 text-sm hidden sm:inline">⭐⭐⭐⭐⭐</span>
          </h3>

          <p className="text-xs text-slate-300 leading-relaxed">
            Sua avaliação no Google Play leva menos de <strong>10 segundos</strong> e ajuda a manter as previsões com inteligência artificial e radares em tempo real atualizados!
          </p>
        </div>

        {/* Right side: Interactive Stars & CTA */}
        <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
          {/* Interactive Star Row */}
          <div className="flex items-center gap-1.5 bg-slate-950/60 p-1.5 rounded-xl border border-slate-800">
            {[1, 2, 3, 4, 5].map((star) => {
              const active = (hoverRating !== null ? star <= hoverRating : (selectedRating !== null && star <= selectedRating));
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => handleStarClick(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(null)}
                  className="p-1 rounded-lg hover:scale-125 transition-all cursor-pointer"
                  title={`Avaliar com ${star} estrela${star > 1 ? 's' : ''}`}
                >
                  <Star
                    className={`w-6 h-6 transition-colors ${
                      active
                        ? 'text-amber-400 fill-amber-400 drop-shadow-md'
                        : 'text-slate-600 hover:text-amber-400/60'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Quick CTA Button */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            {isLowRating ? (
              <button
                onClick={() => submitRating(selectedRating || 3)}
                className="w-full md:w-auto flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-900/30 transition-all cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Conversar no WhatsApp: {SUPPORT_WHATSAPP_NUMBER_DISPLAY}</span>
              </button>
            ) : (
              <button
                onClick={() => launchPlayStoreReview()}
                className="w-full md:w-auto flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:brightness-110 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/25 transition-all cursor-pointer"
              >
                <Star className="w-3.5 h-3.5 fill-slate-950" />
                <span>Avaliar Agora no Google Play</span>
                <ExternalLink className="w-3.5 h-3.5 ml-0.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation / Feedback text */}
      {submittedMessage && (
        <div className={`mt-3 pt-3 border-t border-slate-800 text-xs flex items-center gap-2 ${
          isLowRating ? 'text-emerald-300' : 'text-amber-300'
        }`}>
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{submittedMessage}</span>
        </div>
      )}
    </div>
  );
};
