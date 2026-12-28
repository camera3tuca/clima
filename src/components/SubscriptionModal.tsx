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
  openPlayStoreOrders,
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

  const lifetimeDisplayPrice = storeProducts.lifetime?.formattedPrice || t.proModal.lifetimePrice;

  const handlePurchase = async () => {
    setStatusNotice(null);

    if (isNativeAndroid) {
      setIsProcessing(true);
      const outcome = await purchasePlayPlan('lifetime');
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
        ? 'Abrimos o Clima Pro ScienceBit no Google Play. O desbloqueio único vitalício é processado com segurança pelo aplicativo Android.'
        : 'Opened Clima Pro ScienceBit on Google Play. The lifetime one-time unlock is securely processed in the Android app.',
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
          ? 'Nenhuma compra PRO vitalícia foi encontrada nesta conta Google Play.'
          : 'No Lifetime PRO purchase was found on this Google Play account.'),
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
              <span>{isPt ? 'Clima PRO • Licença Vitalícia' : 'Clima PRO • Lifetime License'}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {isProUser
                ? (isPt ? 'Acesso PRO Vitalício Ativo!' : 'Lifetime PRO Unlocked!')
                : (isPt ? 'Desbloqueie o Clima PRO Para Sempre' : 'Unlock Clima PRO Forever')
              }
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
              {isPt
                ? 'Pagamento único, sem mensalidades: previsão estendida de 14 dias com IA, radar de raios, índices agrícolas e sirene de tempestade.'
                : 'One-time purchase, no subscriptions: 14-day AI forecasts, lightning radar layer, crop indices, and emergency storm siren.'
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
                  {isPt ? 'Licença PRO Vitalícia Ativa • Tudo Liberado' : 'Lifetime PRO Active • All Features Unlocked'}
                </h4>
                <p className="text-xs text-slate-300 max-w-sm mx-auto">
                  {isPt
                    ? 'Você tem acesso permanente ao radar de raios, previsão de 14 dias, índices de lavoura e alertas sonoros — sem cobranças mensais.'
                    : 'You have permanent access to lightning radar, 14-day AI models, agro metrics, and emergency sirens — with zero recurring fees.'
                  }
                </p>
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <button
                  onClick={openPlayStoreOrders}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isPt ? 'Ver Histórico de Compras no Google Play' : 'View Purchase History on Google Play'}</span>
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
                      <span>{isPt ? 'Tipo de Licença' : 'License Type'}</span>
                    </span>
                    <div className="flex items-center gap-6 text-[11px]">
                      <span className="text-slate-400">{isPt ? 'Básico' : 'Basic'}</span>
                      <strong className="text-emerald-400">{isPt ? 'Vitalícia' : 'Lifetime'}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Single One-Time Lifetime Offer Card */}
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-amber-500/10 to-yellow-500/10 border-2 border-amber-400/70 shadow-lg shadow-amber-500/10 relative">
                  <div className="absolute -top-2.5 left-4 bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-extrabold text-[10px] px-2.5 py-0.5 rounded-full shadow-sm uppercase tracking-wide">
                    {isPt ? 'Pagamento Único • Sem Mensalidade' : 'One-Time Payment • No Subscription'}
                  </div>

                  <div className="flex items-center justify-between gap-4 pt-1">
                    <div className="text-left">
                      <div className="text-sm sm:text-base font-extrabold text-white flex items-center gap-1.5">
                        <Crown className="w-4 h-4 text-amber-400" />
                        <span>{isPt ? 'Clima Pro ScienceBit Vitalício' : 'Clima Pro ScienceBit Lifetime'}</span>
                      </div>
                      <p className="text-[11px] text-slate-300 mt-0.5">
                        {isPt
                          ? 'Pague uma única vez no Google Play e use para sempre em sua conta.'
                          : 'Pay once on Google Play and keep every PRO module unlocked forever.'}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-2xl font-black text-amber-300 block leading-none">{lifetimeDisplayPrice}</span>
                      <span className="text-[10px] text-emerald-400 font-semibold uppercase tracking-wide">
                        {t.proModal.lifetimePeriod}
                      </span>
                    </div>
                  </div>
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
                          ? `Desbloquear PRO Vitalício (${lifetimeDisplayPrice})`
                          : `Unlock Lifetime PRO (${lifetimeDisplayPrice})`}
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
                        : (isPt ? 'Já comprei • Restaurar acesso PRO' : 'Already purchased? Restore PRO access')}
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
                    <span>{isPt ? 'Compra única segura no Google Play (Pix ou Cartão) • Sem cobranças recorrentes' : 'Secure one-time purchase on Google Play • No recurring charges'}</span>
                  </p>
                </div>
              </div>
            </>
          )}

          {showSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs font-bold text-center animate-bounce">
              {isPt ? '🎉 Parabéns! Seu acesso PRO vitalício foi ativado com sucesso!' : '🎉 Congratulations! Your Lifetime PRO access is now active!'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
