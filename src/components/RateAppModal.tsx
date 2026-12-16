import React, { useState } from 'react';
import { X, Star, ExternalLink, MessageCircle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { ScienceBitLogo } from './ScienceBitLogo';
import { useLanguage } from '../i18n/LanguageContext';
import { 
  launchPlayStoreReview, 
  submitRating, 
  SUPPORT_WHATSAPP_NUMBER_DISPLAY 
} from '../services/inAppReviewService';

interface RateAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RateAppModal: React.FC<RateAppModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [feedbackNotes, setFeedbackNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleRate = async () => {
    setIsSubmitting(true);
    const res = await submitRating(rating, feedbackNotes);
    setIsSubmitting(false);

    if (rating >= 4) {
      setSubmittedMessage('Muito obrigado! Avaliação no Google Play aberta.');
      setTimeout(() => {
        onClose();
        setSubmittedMessage(null);
      }, 1500);
    } else {
      setSubmittedMessage(`Abrindo WhatsApp (${SUPPORT_WHATSAPP_NUMBER_DISPLAY}) para atendimento...`);
      setTimeout(() => {
        onClose();
        setSubmittedMessage(null);
      }, 1800);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-amber-500/30 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden relative">
        {/* Top Google Play In-App Review Header Bar */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-indigo-950/60 border-b border-slate-800 px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {/* Google Play colored icon */}
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none">
              <path d="M3.6 1.7L13.8 12 3.6 22.3c-.4-.4-.6-1-.6-1.7V3.4c0-.7.2-1.3.6-1.7z" fill="#00C1A6"/>
              <path d="M17.2 8.6L5.3 1.9c-.6-.4-1.2-.4-1.7-.2L13.8 12l3.4-3.4z" fill="#00E676"/>
              <path d="M17.2 15.4L13.8 12 3.6 22.3c.5.2 1.1.2 1.7-.2l11.9-6.7z" fill="#FF3D00"/>
              <path d="M21.5 11l-4.3-2.4-3.4 3.4 3.4 3.4 4.3-2.4c.8-.5.8-1.5 0-2z" fill="#FFC400"/>
            </svg>
            <span className="text-xs font-bold text-slate-200 tracking-wide">
              Google Play In-App Review
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 text-center space-y-5">
          {/* App Branding Badge */}
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-sky-500 flex items-center justify-center shadow-lg shadow-orange-500/20 text-3xl">
              🌦️
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-100 flex items-center justify-center gap-1.5">
                <span>Clima & Radar PRO</span>
                <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  PRO
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Science Bit Computer • Wilton P Soares Jr
              </p>
            </div>
          </div>

          <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800 space-y-3">
            <p className="text-xs text-slate-300 font-medium">
              Toque nas estrelas para avaliar a experiência do aplicativo:
            </p>

            {/* Stars Selection */}
            <div className="flex items-center justify-center gap-2 py-1">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = (hoverRating !== null ? star <= hoverRating : star <= rating);
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(null)}
                    className="p-1.5 rounded-xl transition-transform hover:scale-125 cursor-pointer"
                    title={`${star} estrela${star > 1 ? 's' : ''}`}
                  >
                    <Star
                      className={`w-8 h-8 transition-colors ${
                        active
                          ? 'text-amber-400 fill-amber-400 drop-shadow-md'
                          : 'text-slate-700'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Praise / Guidance text */}
            <p className="text-xs font-semibold">
              {rating >= 4 ? (
                <span className="text-amber-300">
                  {rating === 5 ? '🌟 Sensacional! Muito obrigado pelo apoio!' : '✨ Ótimo! Ficamos muito felizes!'}
                </span>
              ) : (
                <span className="text-emerald-400 flex items-center justify-center gap-1.5">
                  <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                  Podemos te ouvir diretamente no WhatsApp: {SUPPORT_WHATSAPP_NUMBER_DISPLAY}
                </span>
              )}
            </p>
          </div>

          {/* Feedback note for low ratings */}
          {rating <= 3 && (
            <div className="space-y-1.5 text-left">
              <label className="text-[11px] font-semibold text-slate-400">
                O que podemos fazer para merecer 5 estrelas? (Opcional)
              </label>
              <textarea
                value={feedbackNotes}
                onChange={(e) => setFeedbackNotes(e.target.value)}
                rows={2}
                placeholder="Conte-nos o que você gostaria de melhorar..."
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 placeholder-slate-500 focus:border-emerald-500 outline-none resize-none"
              />
            </div>
          )}

          {/* Status message */}
          {submittedMessage && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{submittedMessage}</span>
            </div>
          )}

          {/* Action buttons */}
          <div className="space-y-2 pt-1">
            <button
              onClick={handleRate}
              disabled={isSubmitting}
              className={`w-full py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer ${
                rating >= 4
                  ? 'bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:brightness-110 text-slate-950 shadow-amber-500/25'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/40'
              }`}
            >
              {rating >= 4 ? (
                <>
                  <Star className="w-4 h-4 fill-slate-950 text-slate-950" />
                  <span>Avaliar no Google Play</span>
                  <ExternalLink className="w-4 h-4 ml-1" />
                </>
              ) : (
                <>
                  <MessageCircle className="w-4 h-4" />
                  <span>Enviar Sugestão no WhatsApp</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className="w-full py-2 text-xs text-slate-400 hover:text-slate-200 font-medium transition-colors cursor-pointer"
            >
              {t.rateModal.later}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
