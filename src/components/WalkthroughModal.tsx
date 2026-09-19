import React, { useState, useEffect } from 'react';
import { 
  X, 
  ChevronRight, 
  ChevronLeft, 
  Check, 
  CloudSun, 
  Satellite, 
  BarChart3, 
  Share2, 
  Star, 
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { ScienceBitLogo } from './ScienceBitLogo';

interface WalkthroughModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenPlayStoreRating?: () => void;
}

const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.sciencebit.climaradarpro';

export const WalkthroughModal: React.FC<WalkthroughModalProps> = ({
  isOpen,
  onClose,
  onOpenPlayStoreRating,
}) => {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const steps = [
    {
      badge: 'Bem-vindo ao Clima & Radar PRO',
      title: 'Previsão Hiperlocal em Tempo Real',
      icon: <CloudSun className="w-8 h-8 text-sky-400" />,
      desc: 'Visualize temperatura, sensação térmica, umidade, vento e pressão atualizados constantemente com detecção precisa por GPS ou busca de qualquer cidade do mundo.',
      feature: 'Detecção GPS automática e dados meteorológicos completos',
      color: 'from-sky-500/20 to-blue-600/20',
      border: 'border-sky-500/40',
    },
    {
      badge: 'Camadas de Satélite & Doppler',
      title: 'Radar Interativo de Chuva e Tempestades',
      icon: <Satellite className="w-8 h-8 text-teal-400" />,
      desc: 'Monitore nuvens ao vivo, precipitação, frentes frias e vento com nosso mapa interativo em alta definição. Alterne camadas e confira a evolução do tempo com precisão visual.',
      feature: 'Camadas de nuvens, precipitação, vento e pressão',
      color: 'from-teal-500/20 to-emerald-600/20',
      border: 'border-teal-500/40',
    },
    {
      badge: 'Análise Profissional',
      title: 'Gráficos Detalhados & Tendências',
      icon: <BarChart3 className="w-8 h-8 text-indigo-400" />,
      desc: 'Acompanhe a curva térmica horária das próximas 24 horas, probabilidade de chuva, umidade relativa e vento através de gráficos interativos e tabela exportável.',
      feature: 'Gráficos para planejamento de viagens e atividades ao ar livre',
      color: 'from-indigo-500/20 to-purple-600/20',
      border: 'border-indigo-500/40',
    },
    {
      badge: 'Compartilhamento Rápido',
      title: 'Boletim do Tempo para WhatsApp',
      icon: <Share2 className="w-8 h-8 text-emerald-400" />,
      desc: 'Gere informativos climáticos prontos com 1 clique para compartilhar em grupos de WhatsApp, redes sociais, avisando amigos e familiares sobre chuvas ou tempo aberto.',
      feature: 'Geração instantânea de boletim formatado com emojis',
      color: 'from-emerald-500/20 to-teal-600/20',
      border: 'border-emerald-500/40',
    },
    {
      badge: 'Sua Opinião Importa',
      title: 'Avalie nosso App na Google Play',
      icon: <Star className="w-8 h-8 text-amber-400 fill-amber-400" />,
      desc: 'Gostou do Clima & Radar PRO? Deixe 5 estrelas e sua avaliação na Google Play Store. Seu feedback nos ajuda a trazer novos radares e recursos ainda melhores!',
      feature: 'Avalie com 5 estrelas e ajude a comunidade ScienceBit',
      color: 'from-amber-500/20 to-yellow-600/20',
      border: 'border-amber-500/40',
      isRatingStep: true,
    },
  ];

  const step = steps[currentStep];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleRate = () => {
    if (onOpenPlayStoreRating) {
      onOpenPlayStoreRating();
    } else {
      window.open(PLAY_STORE_URL, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden flex flex-col">
        {/* Top Header */}
        <div className="bg-slate-800/90 border-b border-slate-700/60 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ScienceBitLogo theme="dark" size="sm" />
            <span className="text-xs text-slate-400">• Tour do Aplicativo</span>
          </div>

          <button
            onClick={onClose}
            className="text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors px-2 py-1 rounded-lg hover:bg-slate-700/60 cursor-pointer"
          >
            Pular Tutorial
          </button>
        </div>

        {/* Card Body */}
        <div className="p-6 md:p-8 space-y-6 flex-1 flex flex-col justify-between">
          <div>
            {/* Step Icon & Badge */}
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-800 text-sky-400 border border-slate-700">
                {step.badge}
              </span>
              <span className="text-xs text-slate-500 font-semibold">
                Passo {currentStep + 1} de {steps.length}
              </span>
            </div>

            {/* Visual Box */}
            <div className={`p-6 rounded-2xl bg-gradient-to-br ${step.color} border ${step.border} mb-5 flex items-center gap-4`}>
              <div className="w-14 h-14 rounded-2xl bg-slate-900/60 border border-slate-700/60 flex items-center justify-center shrink-0 shadow-inner">
                {step.icon}
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100">{step.title}</h3>
                <p className="text-xs text-slate-300 mt-1 font-medium">{step.feature}</p>
              </div>
            </div>

            {/* Description */}
            <p className="text-sm text-slate-300 leading-relaxed">
              {step.desc}
            </p>

            {/* Extra Button on Rating step */}
            {step.isRatingStep && (
              <div className="mt-5 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-left">
                  <p className="text-xs font-bold text-amber-200">Gostou da experiência?</p>
                  <p className="text-[11px] text-amber-300/80">Avalie agora no Google Play Console</p>
                </div>
                <button
                  onClick={handleRate}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-110 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/20 cursor-pointer"
                >
                  <Star className="w-4 h-4 fill-slate-950" />
                  <span>Avaliar com 5 Estrelas</span>
                  <ExternalLink className="w-3.5 h-3.5 ml-0.5" />
                </button>
              </div>
            )}
          </div>

          {/* Stepper Dots & Navigation Buttons */}
          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3">
            {/* Dots */}
            <div className="flex items-center gap-1.5">
              {steps.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentStep(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === currentStep ? 'w-6 bg-sky-400' : 'w-2 bg-slate-700 hover:bg-slate-600'
                  }`}
                  aria-label={`Ir para passo ${idx + 1}`}
                />
              ))}
            </div>

            {/* Buttons */}
            <div className="flex items-center gap-2">
              {currentStep > 0 && (
                <button
                  onClick={handlePrev}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Voltar</span>
                </button>
              )}

              <button
                onClick={handleNext}
                className="px-5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-md shadow-sky-500/20 transition-all cursor-pointer"
              >
                <span>{currentStep === steps.length - 1 ? 'Concluir' : 'Avançar'}</span>
                {currentStep === steps.length - 1 ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
