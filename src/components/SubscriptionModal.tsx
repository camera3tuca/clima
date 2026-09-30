import React, { useState } from 'react';
import { 
  X, 
  Check, 
  Crown, 
  ShieldCheck, 
  BellRing, 
  Satellite, 
  MessageSquare,
  Lock
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  isProUser: boolean;
  onUpgradeToPro: () => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  isOpen,
  onClose,
  isProUser,
  onUpgradeToPro,
}) => {
  const { t } = useLanguage();
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'annual' | 'lifetime'>('annual');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSimulatePurchase = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onUpgradeToPro();
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        onClose();
      }, 1500);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-amber-500/30 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden my-auto relative">
        
        {/* Glow accent effect */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-amber-500/15 blur-3xl pointer-events-none rounded-full" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 transition-colors z-10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <Crown className="w-3.5 h-3.5" />
              <span>{t.header.title} {t.header.proBadge}</span>
            </div>
            
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {t.proModal.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-sm mx-auto">
              {t.proModal.subtitle}
            </p>
          </div>

          {/* Benefits Grid */}
          <div className="grid grid-cols-1 gap-2.5 bg-slate-850/80 p-4 rounded-2xl border border-slate-800">
            {t.proModal.features.map((feature, idx) => {
              const icons = [
                <Satellite key={0} className="w-3.5 h-3.5" />,
                <BellRing key={1} className="w-3.5 h-3.5" />,
                <MessageSquare key={2} className="w-3.5 h-3.5" />,
                <ShieldCheck key={3} className="w-3.5 h-3.5" />,
                <Crown key={4} className="w-3.5 h-3.5" />,
                <Lock key={5} className="w-3.5 h-3.5" />,
              ];
              const colors = [
                'bg-sky-500/10 text-sky-400 border-sky-500/30',
                'bg-amber-500/10 text-amber-400 border-amber-500/30',
                'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
                'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
                'bg-purple-500/10 text-purple-400 border-purple-500/30',
                'bg-rose-500/10 text-rose-400 border-rose-500/30',
              ];
              return (
                <div key={idx} className="flex items-center gap-3 text-xs text-slate-200">
                  <div className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${colors[idx % colors.length]}`}>
                    {icons[idx % icons.length]}
                  </div>
                  <div>{feature}</div>
                </div>
              );
            })}
          </div>

          {/* Pricing Selector */}
          {!isProUser ? (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2.5">
                {/* Monthly */}
                <button
                  type="button"
                  onClick={() => setSelectedPlan('monthly')}
                  className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-between cursor-pointer ${
                    selectedPlan === 'monthly'
                      ? 'bg-amber-500/10 border-amber-500 ring-2 ring-amber-500/20'
                      : 'bg-slate-800/40 border-slate-700/60 hover:border-slate-600'
                  }`}
                >
                  <span className="text-[11px] font-semibold text-slate-400">{t.proModal.monthly}</span>
                  <div className="my-1">
                    <span className="text-base font-bold text-white">{t.proModal.monthlyPrice}</span>
                    <span className="text-[10px] text-slate-500 block">/mês</span>
                  </div>
                  <span className="text-[9px] text-slate-400">Google Play</span>
                </button>

                {/* Annual (Best value) */}
                <button
                  type="button"
                  onClick={() => setSelectedPlan('annual')}
                  className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-between relative cursor-pointer ${
                    selectedPlan === 'annual'
                      ? 'bg-gradient-to-b from-amber-500/20 to-amber-600/10 border-amber-400 ring-2 ring-amber-400/30'
                      : 'bg-slate-800/40 border-slate-700/60 hover:border-slate-600'
                  }`}
                >
                  <div className="absolute -top-2.5 bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-extrabold text-[9px] px-2 py-0.5 rounded-full shadow-sm">
                    {t.proModal.annualBadge}
                  </div>
                  <span className="text-[11px] font-semibold text-amber-300">{t.proModal.annual}</span>
                  <div className="my-1">
                    <span className="text-base font-bold text-white">{t.proModal.annualPrice}</span>
                    <span className="text-[10px] text-slate-400 block">{t.proModal.annualPeriod}</span>
                  </div>
                  <span className="text-[9px] text-emerald-400 font-semibold">-50%</span>
                </button>

                {/* Lifetime */}
                <button
                  type="button"
                  onClick={() => setSelectedPlan('lifetime')}
                  className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-between cursor-pointer ${
                    selectedPlan === 'lifetime'
                      ? 'bg-amber-500/10 border-amber-500 ring-2 ring-amber-500/20'
                      : 'bg-slate-800/40 border-slate-700/60 hover:border-slate-600'
                  }`}
                >
                  <span className="text-[11px] font-semibold text-slate-400">{t.proModal.lifetime}</span>
                  <div className="my-1">
                    <span className="text-base font-bold text-white">{t.proModal.lifetimePrice}</span>
                    <span className="text-[10px] text-slate-500 block">{t.proModal.lifetimePeriod}</span>
                  </div>
                  <span className="text-[9px] text-amber-400 font-semibold">{t.proModal.lifetimeBadge}</span>
                </button>
              </div>

              {/* Action Button */}
              <button
                onClick={handleSimulatePurchase}
                disabled={isProcessing}
                className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-extrabold text-sm shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 transition-all active:scale-98 disabled:opacity-50 cursor-pointer"
              >
                {isProcessing ? (
                  <span>{t.proModal.processing}</span>
                ) : (
                  <>
                    <Crown className="w-4 h-4" />
                    <span>{t.proModal.activatePro}</span>
                  </>
                )}
              </button>

              <div className="text-center space-y-1">
                <p className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
                  <Lock className="w-3 h-3 text-slate-400" />
                  {t.proModal.guarantee}
                </p>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                <Check className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-emerald-300 text-sm">{t.proModal.activeProBadge}</h3>
              <p className="text-xs text-slate-300">
                {t.proModal.guarantee}
              </p>
            </div>
          )}

          {showSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs font-bold text-center animate-bounce">
              {t.proModal.activatedSuccess}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
