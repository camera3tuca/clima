import React, { useState, useEffect } from 'react';
import {
  X,
  Check,
  Crown,
  ShieldCheck,
  BellRing,
  Calendar,
  Lock,
  Sparkles,
  Tractor,
  Activity,
  Zap,
  RefreshCw,
  ExternalLink,
  AlertCircle,
  Clock
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { playWeatherAlertSound } from '../utils/audioAlert';
import {
  PlanKey,
  PlayProductInfo,
  PLAY_STORE_APP_URL,
  fetchPlayProducts,
  isNativeAndroidBillingAvailable,
  openPlayStoreSubscriptions,
  purchasePlayPlan,
  restorePlayPurchases
} from '../services/playBillingService';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  isProUser: boolean;
  onUpgradeToPro: (target?: boolean) => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  isOpen,
  onClose,
  isProUser,
  onUpgradeToPro,
}) => {
  const { t, language } = useLanguage();
  const isPt = language.startsWith('pt');
  const isNativeAndroid = isNativeAndroidBillingAvailable();

  const [selectedPlan, setSelectedPlan] = useState<PlanKey>('annual');
  const [storeProducts, setStoreProducts] = useState<Partial<Record<PlanKey, PlayProductInfo>>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [statusNotice, setStatusNotice] = useState<{ type: 'error' | 'info' | 'pending'; text: string } | null>(null);

  useEffect(() => {
    if (!isOpen || !isNativeAndroid) return;
    let active = true;
    fetchPlayProducts().then((products) => {
      if (active) {
        setStoreProducts(products);
      }
    });
    return () => {
      active = false;
    };
  }, [isOpen, isNativeAndroid]);

  if (!isOpen) return null;

  const monthlyDisplayPrice = storeProducts.monthly?.formattedPrice || t.proModal.monthlyPrice;
  const annualDisplayPrice = storeProducts.annual?.formattedPrice || t.proModal.annualPrice;
  const annualPeriodLabel = storeProducts.annual?.formattedPrice
    ? (isPt ? '/ano' : '/year')
    : t.proModal.annualPeriod;
  const lifetimeDisplayPrice = storeProducts.lifetime?.formattedPrice || t.proModal.lifetimePrice;
  const annualHasTrial = storeProducts.annual?.hasFreeTrial ?? true;

  const selectedPriceLabel =
    selectedPlan === 'annual'
      ? (storeProducts.annual?.formattedPrice ? `${annualDisplayPrice}/${isPt ? 'ano' : 'yr'}` : 'R$ 4,90/mês')
      : selectedPlan === 'monthly'
        ? `${monthlyDisplayPrice}/${isPt ? 'mês' : 'mo'}`
        : lifetimeDisplayPrice;

  const handlePurchase = async () => {
    setStatusNotice(null);

    if (isNativeAndroid) {
      setIsProcessing(true);
      const outcome = await purchasePlayPlan(selectedPlan);
      setIsProcessing(false);

      if (outcome.isPro) {
        onUpgradeToPro(true);
        setShowSuccess(true);
        playWeatherAlertSound('success');
        setTimeout(() => {
          setShowSuccess(false);
          onClose();
        }, 1600);
      } else if (outcome.pending) {
        setStatusNotice({
          type: 'pending',
          text: outcome.message || (isPt ? 'Pagamento pendente de confirmação no Google Play.' : 'Payment pending confirmation on Google Play.'),
        });
      } else if (!outcome.canceled && outcome.message) {
        setStatusNotice({
          type: 'error',
          text: outcome.message,
        });
      }
      return;
    }

    // Web preview mode: guide user to Google Play Store on Android
    window.open(PLAY_STORE_APP_URL, '_blank', 'noopener,noreferrer');
    setStatusNotice({
      type: 'info',
      text: isPt
        ? 'Abrimos o Clima & Radar PRO no Google Play. As assinaturas são processadas com segurança pelo aplicativo Android.'
        : 'Opened Weather & Radar PRO on Google Play. Subscriptions are securely processed in the Android app.',
    });
  };

  const handleRestorePurchases = async () => {
    setStatusNotice(null);
    setIsRestoring(true);
    const result = await restorePlayPurchases();
    setIsRestoring(false);

    if (result.isPro) {
      onUpgradeToPro(true);
      setShowSuccess(true);
      playWeatherAlertSound('success');
      setTimeout(() => {
        setShowSuccess(false);
        onClose();
      }, 1400);
    } else {
      onUpgradeToPro(false);
      setStatusNotice({
        type: 'info',
        text: result.error || (isPt
          ? 'Nenhuma assinatura ativa foi encontrada nesta conta Google Play.'
          : 'No active subscription was found on this Google Play account.'),
      });
    }
  };

  const handleWebPreviewToggle = (target: boolean) => {
    if (isNativeAndroid) return;
    onUpgradeToPro(target);
    if (target) {
      setShowSuccess(true);
      playWeatherAlertSound('success');
      setTimeout(() => {
        setShowSuccess(false);
        onClose();
      }, 1200);
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-amber-500/40 rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden my-auto relative animate-in fade-in zoom-in-95 max-h-[94vh] flex flex-col">

        {/* Glow accent effect */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-36 bg-amber-500/15 blur-3xl pointer-events-none rounded-full" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 transition-colors z-20 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-5 sm:p-7 space-y-5 overflow-y-auto flex-1">
          {/* Header */}
          <div className="text-center space-y-2 pt-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <Crown className="w-3.5 h-3.5" />
              <span>{isPt ? 'Clima & Radar PRO • ScienceBit VIP' : 'Weather & Radar PRO • ScienceBit VIP'}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {isProUser
                ? (isPt ? 'Você é um Assinante VIP!' : 'You Are an Active VIP!')
                : (isPt ? 'Desbloqueie o Máximo do Clima' : 'Unlock the Ultimate Weather Experience')
              }
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
              {isPt
                ? 'Previsão estendida de 14 dias com IA, radar de raios e ventos, alarme sonoro de tempestade e zero anúncios.'
                : '14-Day AI forecasts, lightning & wind radar layers, storm sirens, and 100% ad-free experience.'
              }
            </p>
          </div>

          {/* If already PRO: VIP Dashboard */}
          {isProUser ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/50 via-slate-850 to-emerald-950/40 border border-emerald-500/40 text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
                  <Check className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-emerald-300 text-base">
                  {isPt ? 'Plano PRO Ativo • Todos os Recursos Liberados' : 'PRO Plan Active • All Features Unlocked'}
                </h4>
                <p className="text-xs text-slate-300 max-w-sm mx-auto">
                  {isPt
                    ? 'Você tem acesso irrestrito ao radar de raios, previsão de 14 dias, índices de lavoura e alertas sonoros.'
                    : 'You have full access to lightning radar, 14-day AI models, agro metrics, and emergency sirens.'
                  }
                </p>
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <button
                  onClick={openPlayStoreSubscriptions}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isPt ? 'Gerenciar Assinatura no Google Play' : 'Manage Subscription on Google Play'}</span>
                </button>

                {!isNativeAndroid && (
                  <button
                    onClick={() => handleWebPreviewToggle(false)}
                    className="text-xs text-slate-400 hover:text-slate-200 underline cursor-pointer py-1"
                  >
                    {isPt ? 'Voltar para Visão Grátis (Preview Web)' : 'Switch Back to Free View (Web Preview)'}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* COMPARATIVE TABLE: FREE VS PRO */}
              <div className="p-4 rounded-2xl bg-slate-850/90 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between border-b border-slate-700/60 pb-2 text-xs font-bold text-slate-400">
                  <span>{isPt ? 'Recurso' : 'Feature'}</span>
                  <div className="flex items-center gap-6">
                    <span className="text-slate-400">{isPt ? 'Grátis' : 'Free'}</span>
                    <span className="text-amber-400 font-extrabold flex items-center gap-1">
                      <Crown className="w-3 h-3" /> PRO
                    </span>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-200">
                    <span className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-sky-400" />
                      <span>{isPt ? 'Alcance da Previsão do Tempo' : 'Forecast Horizon'}</span>
                    </span>
                    <div className="flex items-center gap-6 text-[11px] font-mono">
                      <span className="text-slate-400">5 {isPt ? 'Dias' : 'Days'}</span>
                      <strong className="text-emerald-400">14 {isPt ? 'Dias (IA)' : 'Days (AI)'}</strong>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-slate-200">
                    <span className="flex items-center gap-2">
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                      <span>{isPt ? 'Radar de Raios & Células de Tempestade' : 'Lightning & Storm Cells'}</span>
                    </span>
                    <div className="flex items-center gap-6 text-[11px]">
                      <span className="text-slate-500">❌</span>
                      <span className="text-emerald-400 font-bold">✓ {isPt ? 'Ao Vivo' : 'Live'}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-slate-200">
                    <span className="flex items-center gap-2">
                      <Tractor className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{isPt ? 'Índice de Pulverização Agrícola & Lavoura' : 'Agriculture & Crop Spraying'}</span>
                    </span>
                    <div className="flex items-center gap-6 text-[11px]">
                      <span className="text-slate-500">❌</span>
                      <span className="text-emerald-400 font-bold">✓ {isPt ? 'Liberado' : 'Unlocked'}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-slate-200">
                    <span className="flex items-center gap-2">
                      <Activity className="w-3.5 h-3.5 text-sky-400" />
                      <span>{isPt ? 'Score para Esportes & Lavagem de Carro' : 'Outdoor Sports & Car Wash Index'}</span>
                    </span>
                    <div className="flex items-center gap-6 text-[11px]">
                      <span className="text-slate-500">❌</span>
                      <span className="text-emerald-400 font-bold">✓ 0-100</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-slate-200">
                    <span className="flex items-center gap-2">
                      <BellRing className="w-3.5 h-3.5 text-rose-400" />
                      <span>{isPt ? 'Sirene Sonora de Tempestade Iminente' : 'Emergency Storm Siren'}</span>
                    </span>
                    <div className="flex items-center gap-6 text-[11px]">
                      <span className="text-slate-500">❌</span>
                      <span className="text-emerald-400 font-bold">✓ {isPt ? 'Audível' : 'Audible'}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-slate-200">
                    <span className="flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                      <span>{isPt ? 'Anúncios Comerciais' : 'Commercial Ads'}</span>
                    </span>
                    <div className="flex items-center gap-6 text-[11px]">
                      <span className="text-slate-400">{isPt ? 'Com Banners' : 'With Ads'}</span>
                      <strong className="text-emerald-400">100% {isPt ? 'Livre' : 'Ad-Free'}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pricing Selector */}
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
                      <span className="text-base font-bold text-white">{monthlyDisplayPrice}</span>
                      <span className="text-[10px] text-slate-500 block">{isPt ? '/mês' : '/mo'}</span>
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
                    <div className="absolute -top-2.5 bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-extrabold text-[9px] px-2 py-0.5 rounded-full shadow-sm whitespace-nowrap">
                      {annualHasTrial
                        ? (isPt ? '3 Dias Grátis • -50%' : '3 Days Free • -50%')
                        : (isPt ? 'Mais Popular • -50%' : 'Best Value • -50%')}
                    </div>
                    <span className="text-[11px] font-semibold text-amber-300">{t.proModal.annual}</span>
                    <div className="my-1">
                      <span className="text-base font-bold text-white">{annualDisplayPrice}</span>
                      <span className="text-[10px] text-slate-400 block">{annualPeriodLabel}</span>
                    </div>
                    <span className="text-[9px] text-emerald-400 font-semibold">{isPt ? 'Economia 50%' : 'Save 50%'}</span>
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
                      <span className="text-base font-bold text-white">{lifetimeDisplayPrice}</span>
                      <span className="text-[10px] text-slate-500 block">{t.proModal.lifetimePeriod}</span>
                    </div>
                    <span className="text-[9px] text-amber-400 font-semibold">{isPt ? 'Para Sempre' : 'Lifetime'}</span>
                  </button>
                </div>

                {/* Primary Google Play Purchase Button */}
                <button
                  onClick={handlePurchase}
                  disabled={isProcessing}
                  className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-extrabold text-sm shadow-xl shadow-amber-500/25 flex items-center justify-center gap-2 transition-all active:scale-98 disabled:opacity-50 cursor-pointer"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>{t.proModal.processing}</span>
                    </>
                  ) : (
                    <>
                      <Crown className="w-4 h-4" />
                      <span>
                        {isPt
                          ? `Assinar Versão PRO no Google Play (${selectedPriceLabel})`
                          : `Subscribe to PRO on Google Play (${selectedPriceLabel})`}
                      </span>
                    </>
                  )}
                </button>

                {/* Native Android: Restore Purchases | Web Preview: Demo Preview Button */}
                {isNativeAndroid ? (
                  <button
                    onClick={handleRestorePurchases}
                    disabled={isRestoring}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${isRestoring ? 'animate-spin' : ''}`} />
                    <span>
                      {isRestoring
                        ? (isPt ? 'Verificando no Google Play...' : 'Checking Google Play...')
                        : (isPt ? 'Já sou assinante • Restaurar compras' : 'Already subscribed? Restore purchases')}
                    </span>
                  </button>
                ) : (
                  <button
                    onClick={() => handleWebPreviewToggle(true)}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>{isPt ? 'Testar Recursos PRO (Preview Web)' : 'Preview PRO Features (Web Demo)'}</span>
                  </button>
                )}

                {statusNotice && (
                  <div
                    className={`p-3 rounded-xl text-xs flex items-start gap-2 border ${
                      statusNotice.type === 'error'
                        ? 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                        : statusNotice.type === 'pending'
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                          : 'bg-sky-500/10 border-sky-500/30 text-sky-200'
                    }`}
                  >
                    {statusNotice.type === 'pending' ? (
                      <Clock className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>{statusNotice.text}</span>
                  </div>
                )}

                <div className="text-center space-y-1">
                  <p className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                    <Lock className="w-3 h-3 text-slate-400" />
                    <span>{isPt ? 'Pagamento seguro Google Play (Pix ou Cartão) • Cancele quando quiser' : 'Secure Google Play billing • Cancel anytime in 1 tap'}</span>
                  </p>
                </div>
              </div>
            </>
          )}

          {showSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs font-bold text-center animate-bounce">
              {isPt ? '🎉 Parabéns! Sua assinatura PRO foi ativada com sucesso!' : '🎉 Congratulations! Your PRO subscription is active!'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
