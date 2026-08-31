import React, { useState } from 'react';
import { 
  X, 
  Check, 
  Crown, 
  Zap, 
  ShieldCheck, 
  BellRing, 
  Satellite, 
  FileSpreadsheet, 
  Sparkles, 
  MessageSquare,
  Lock,
  Star
} from 'lucide-react';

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
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 transition-colors z-10"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <Crown className="w-3.5 h-3.5" />
              <span>Clima & Radar PRO</span>
            </div>
            
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Desbloqueie Todo o Poder Meteorológico
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-sm mx-auto">
              Alertas hiperlocais em tempo real, camadas de radar sem limites e relatórios automáticos.
            </p>
          </div>

          {/* Benefits Grid */}
          <div className="grid grid-cols-1 gap-2.5 bg-slate-850/80 p-4 rounded-2xl border border-slate-800">
            <div className="flex items-center gap-3 text-xs text-slate-200">
              <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
                <BellRing className="w-3.5 h-3.5" />
              </div>
              <div>
                <strong className="text-white">Alertas de Chuva Iminente:</strong> Notificações push antes da tempestade atingir você.
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-200">
              <div className="w-7 h-7 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/30 flex items-center justify-center shrink-0">
                <Satellite className="w-3.5 h-3.5" />
              </div>
              <div>
                <strong className="text-white">Radar Doppler Ultra HD:</strong> Animações históricas de 24h em resolução máxima.
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-200">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <MessageSquare className="w-3.5 h-3.5" />
              </div>
              <div>
                <strong className="text-white">Boletim WhatsApp Diário:</strong> Envio programado todas as manhãs no seu celular.
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-200">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
              <div>
                <strong className="text-white">100% Sem Anúncios:</strong> Experiência ultrarrápida, limpa e foco total no clima.
              </div>
            </div>
          </div>

          {/* Pricing Selector */}
          {!isProUser ? (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2.5">
                {/* Monthly */}
                <button
                  type="button"
                  onClick={() => setSelectedPlan('monthly')}
                  className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-between ${
                    selectedPlan === 'monthly'
                      ? 'bg-amber-500/10 border-amber-500 ring-2 ring-amber-500/20'
                      : 'bg-slate-800/40 border-slate-700/60 hover:border-slate-600'
                  }`}
                >
                  <span className="text-[11px] font-semibold text-slate-400">Mensal</span>
                  <div className="my-1">
                    <span className="text-base font-bold text-white">R$ 9,90</span>
                    <span className="text-[10px] text-slate-500 block">/mês</span>
                  </div>
                  <span className="text-[9px] text-slate-400">Cancele quando quiser</span>
                </button>

                {/* Annual (Best value) */}
                <button
                  type="button"
                  onClick={() => setSelectedPlan('annual')}
                  className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-between relative ${
                    selectedPlan === 'annual'
                      ? 'bg-gradient-to-b from-amber-500/20 to-amber-600/10 border-amber-400 ring-2 ring-amber-400/30'
                      : 'bg-slate-800/40 border-slate-700/60 hover:border-slate-600'
                  }`}
                >
                  <div className="absolute -top-2.5 bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-extrabold text-[9px] px-2 py-0.5 rounded-full shadow-sm">
                    POPULAR • -50%
                  </div>
                  <span className="text-[11px] font-semibold text-amber-300">Anual</span>
                  <div className="my-1">
                    <span className="text-base font-bold text-white">R$ 4,90</span>
                    <span className="text-[10px] text-slate-400 block">/mês (R$ 58,80)</span>
                  </div>
                  <span className="text-[9px] text-emerald-400 font-semibold">Economize 50%</span>
                </button>

                {/* Lifetime */}
                <button
                  type="button"
                  onClick={() => setSelectedPlan('lifetime')}
                  className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-between ${
                    selectedPlan === 'lifetime'
                      ? 'bg-amber-500/10 border-amber-500 ring-2 ring-amber-500/20'
                      : 'bg-slate-800/40 border-slate-700/60 hover:border-slate-600'
                  }`}
                >
                  <span className="text-[11px] font-semibold text-slate-400">Vitalício</span>
                  <div className="my-1">
                    <span className="text-base font-bold text-white">R$ 89,90</span>
                    <span className="text-[10px] text-slate-500 block">pagamento único</span>
                  </div>
                  <span className="text-[9px] text-amber-400 font-semibold">Acesso para sempre</span>
                </button>
              </div>

              {/* Action Button */}
              <button
                onClick={handleSimulatePurchase}
                disabled={isProcessing}
                className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-extrabold text-sm shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 transition-all active:scale-98 disabled:opacity-50"
              >
                {isProcessing ? (
                  <span>Processando via Google Play...</span>
                ) : (
                  <>
                    <Crown className="w-4 h-4" />
                    <span>Assinar com Google Play</span>
                  </>
                )}
              </button>

              <div className="text-center space-y-1">
                <p className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
                  <Lock className="w-3 h-3 text-slate-400" />
                  Pagamento seguro integrado ao Google Play Billing. Cancele a qualquer momento.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                <Check className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-emerald-300 text-sm">Você é um Assinante PRO Vitalício!</h3>
              <p className="text-xs text-slate-300">
                Todos os recursos premium, camadas de radar e alertas estão totalmente liberados.
              </p>
            </div>
          )}

          {showSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs font-bold text-center animate-bounce">
              🎉 Assinatura ativada com sucesso! Aproveite todos os recursos PRO.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
