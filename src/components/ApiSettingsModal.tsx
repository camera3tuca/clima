import React, { useState } from 'react';
import { 
  X, 
  Key, 
  ExternalLink, 
  Check, 
  AlertCircle, 
  Trash2, 
  Globe, 
  Sparkles, 
  Clock, 
  Mail, 
  HelpCircle, 
  ShieldCheck, 
  Copy, 
  Zap,
  Info,
  CheckCircle2
} from 'lucide-react';
import { getStoredApiKey, setStoredApiKey } from '../services/weatherService';
import { useLanguage } from '../i18n/LanguageContext';
import { LanguageSelector } from './LanguageSelector';

const DEFAULT_SCIENCEBIT_KEY = 'ae915ec4ebfc5d9944943de20a49d04c';

interface ApiSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onKeySaved: () => void;
  onOpenRateApp?: () => void;
  onOpenWalkthrough?: () => void;
}

type TabType = 'settings' | 'tutorial' | 'faq';

export const ApiSettingsModal: React.FC<ApiSettingsModalProps> = ({
  isOpen,
  onClose,
  onKeySaved,
}) => {
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab] = useState<TabType>('settings');
  const [apiKey, setApiKey] = useState(getStoredApiKey());
  const [status, setStatus] = useState<'idle' | 'testing' | 'success' | 'warning' | 'error'>('idle');
  const [statusTitle, setStatusTitle] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [diagnosticDetails, setDiagnosticDetails] = useState<{
    httpCode?: number;
    latencyMs?: number;
    resolvedCity?: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);

  if (!isOpen) return null;

  const isPortuguese = language.startsWith('pt');

  const handleTestAndSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const keyToTest = apiKey.trim();

    if (!keyToTest) {
      setStoredApiKey('');
      setStatus('success');
      setStatusTitle(isPortuguese ? 'Chave Padrão Ativa' : 'Default Key Active');
      setStatusMsg(isPortuguese 
        ? 'A chave personalizada foi removida. O app utilizará a chave padrão gratuita da ScienceBit.'
        : 'Custom key removed. The app will use the default ScienceBit free key.'
      );
      setDiagnosticDetails(null);
      onKeySaved();
      return;
    }

    // Format validation (OpenWeather keys are 32 hexadecimal characters)
    if (keyToTest.length !== 32) {
      setStatus('warning');
      setStatusTitle(isPortuguese ? 'Aviso sobre o Formato da Chave' : 'Key Format Warning');
      setStatusMsg(isPortuguese
        ? `A chave digitada tem ${keyToTest.length} caracteres. As chaves do OpenWeatherMap têm exatamente 32 caracteres. Verifique se faltou algum dígito ou se há espaços extras.`
        : `The key has ${keyToTest.length} characters. OpenWeatherMap keys are exactly 32 characters. Please ensure no characters are missing.`
      );
      setDiagnosticDetails(null);
      return;
    }

    setStatus('testing');
    setStatusTitle(isPortuguese ? 'Diagnosticando Conexão...' : 'Testing Connection...');
    setStatusMsg(isPortuguese ? 'Conectando aos servidores do OpenWeatherMap...' : 'Connecting to OpenWeatherMap servers...');

    const startTime = performance.now();

    try {
      // Test with OpenWeatherMap API
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=Brasilia&appid=${keyToTest}`
      );
      const data = await res.json();
      const latency = Math.round(performance.now() - startTime);

      if (res.ok && (data.cod === 200 || data.cod === '200')) {
        setStoredApiKey(keyToTest);
        setStatus('success');
        setStatusTitle(isPortuguese ? '✅ Chave Ativa e Funcionando!' : '✅ Key Active and Working!');
        setStatusMsg(isPortuguese
          ? 'Sua chave do OpenWeatherMap foi validada com sucesso! Os dados meteorológicos em tempo real agora estão conectados à sua cota pessoal.'
          : 'Your OpenWeatherMap key was verified! Real-time weather data is now connected to your personal account.'
        );
        setDiagnosticDetails({
          httpCode: 200,
          latencyMs: latency,
          resolvedCity: data.name || 'Brasília',
        });
        onKeySaved();
      } else if (res.status === 401 || data.cod === 401 || data.cod === '401') {
        setStatus('warning');
        setStatusTitle(isPortuguese ? '⏳ Chave Nova em Ativação (Erro 401)' : '⏳ Key In Activation (Error 401)');
        setStatusMsg(isPortuguese
          ? 'O OpenWeatherMap retornou "Invalid API key". IMPORTANTE: Se você acabou de criar sua conta ou chave, os servidores globais do OpenWeather levam de 10 a 60 minutos para propagar e liberar a chave! Além disso, confirme se clicou no link de ativação que eles enviaram para o seu e-mail. Se já fez isso, aguarde alguns minutos e tente novamente.'
          : 'OpenWeatherMap returned "Invalid API key". IMPORTANT: If you just created this key, OpenWeather servers take 10 to 60 minutes to propagate and activate new keys globally! Also verify your account email address. If already done, please wait a few minutes and retest.'
        );
        setDiagnosticDetails({ httpCode: 401, latencyMs: latency });
      } else if (res.status === 429 || data.cod === 429) {
        setStatus('error');
        setStatusTitle(isPortuguese ? '⚠️ Limite de Cota Excedido (429)' : '⚠️ Rate Limit Exceeded (429)');
        setStatusMsg(isPortuguese
          ? 'O limite gratuito de 60 requisições por minuto foi atingido nesta chave. Aguarde 1 minuto para testar novamente.'
          : 'The free rate limit of 60 requests per minute was exceeded. Please wait 1 minute before testing again.'
        );
        setDiagnosticDetails({ httpCode: 429, latencyMs: latency });
      } else {
        setStatus('error');
        setStatusTitle(isPortuguese ? 'Erro de Conexão' : 'Connection Error');
        setStatusMsg(`${data.message || (isPortuguese ? 'Não foi possível validar' : 'Could not validate')} (Código ${data.cod || res.status})`);
        setDiagnosticDetails({ httpCode: res.status, latencyMs: latency });
      }
    } catch (err: any) {
      setStatus('error');
      setStatusTitle(isPortuguese ? 'Erro de Rede' : 'Network Error');
      setStatusMsg(isPortuguese 
        ? `Falha ao alcançar a API do OpenWeather: ${err.message || 'Verifique sua conexão de internet.'}`
        : `Network error reaching OpenWeather API: ${err.message || 'Check your internet connection.'}`
      );
      setDiagnosticDetails(null);
    }
  };

  const handleUseDefaultScienceBitKey = () => {
    setApiKey(DEFAULT_SCIENCEBIT_KEY);
    setStoredApiKey(DEFAULT_SCIENCEBIT_KEY);
    setStatus('success');
    setStatusTitle(isPortuguese ? 'Chave ScienceBit Aplicada' : 'ScienceBit Key Applied');
    setStatusMsg(isPortuguese
      ? 'A chave oficial padrão da ScienceBit foi configurada. Você pode usá-la imediatamente para previsões ao vivo!'
      : 'ScienceBit default key has been restored. You can use it immediately for live forecasts!'
    );
    onKeySaved();
  };

  const handleClear = () => {
    setApiKey('');
    setStoredApiKey('');
    setStatus('idle');
    setStatusTitle('');
    setStatusMsg('');
    setDiagnosticDetails(null);
    onKeySaved();
  };

  const handleCopyCurrentKey = () => {
    if (apiKey) {
      navigator.clipboard.writeText(apiKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-indigo-950/60 border-b border-slate-700/70 p-4 sm:p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0 shadow-sm">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base sm:text-lg text-slate-100">
                  {isPortuguese ? 'Central de Chave de API • OpenWeather' : 'OpenWeather API Key Settings'}
                </h3>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {isPortuguese ? 'Grátis' : 'Free Tier'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {isPortuguese 
                  ? 'Guia didático de ativação e conexão de dados meteorológicos'
                  : 'Didactic guide to activate and connect weather data'
                }
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center border-b border-slate-800 bg-slate-950/60 px-4 pt-2 gap-1 overflow-x-auto shrink-0">
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-lg transition-all border-b-2 cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'settings'
                ? 'text-sky-400 border-sky-400 bg-slate-900'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>{isPortuguese ? 'Minha Chave & Teste' : 'My Key & Test'}</span>
          </button>

          <button
            onClick={() => setActiveTab('tutorial')}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-lg transition-all border-b-2 cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'tutorial'
                ? 'text-amber-400 border-amber-400 bg-slate-900'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isPortuguese ? 'Como Ativar (Passo a Passo)' : 'Step-by-Step Guide'}</span>
          </button>

          <button
            onClick={() => setActiveTab('faq')}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-lg transition-all border-b-2 cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'faq'
                ? 'text-emerald-400 border-emerald-400 bg-slate-900'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{isPortuguese ? 'Dúvidas Frequentes' : 'FAQ'}</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">

          {/* TAB 1: SETTINGS & SMART DIAGNOSTIC */}
          {activeTab === 'settings' && (
            <div className="space-y-4">
              
              {/* Informative Didactic Banner */}
              <div className="p-3.5 rounded-xl bg-sky-950/30 border border-sky-500/30 text-xs text-slate-300 space-y-1.5">
                <div className="flex items-center gap-2 text-sky-300 font-bold">
                  <Info className="w-4 h-4 shrink-0 text-sky-400" />
                  <span>{isPortuguese ? 'Para que serve a Chave OpenWeather?' : 'What is the OpenWeather Key for?'}</span>
                </div>
                <p className="text-slate-300 leading-relaxed text-[11px] sm:text-xs">
                  {isPortuguese
                    ? 'O OpenWeatherMap é a fonte meteorológica que alimenta os dados de satélite e previsão do app. Cada conta gratuita tem direito a 1.000.000 de consultas por mês sem pagar nada. Se você não tiver chave própria, o app já inclui a chave padrão ScienceBit!'
                    : 'OpenWeatherMap is the global provider feeding satellite and forecast data. Free accounts receive 1,000,000 monthly calls at no charge. The app includes a default ScienceBit key ready to use!'
                  }
                </p>
              </div>

              {/* Key Input Form */}
              <form onSubmit={handleTestAndSave} className="space-y-3.5">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <span>{isPortuguese ? 'Chave de API OpenWeather (32 Caracteres)' : 'OpenWeather API Key (32 Chars)'}</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                        apiKey.trim().length === 32
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : apiKey.trim().length === 0
                          ? 'bg-slate-800 text-slate-400'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}>
                        {apiKey.trim().length}/32 {isPortuguese ? 'dígitos' : 'chars'}
                      </span>
                    </div>
                  </div>

                  <div className="relative">
                    <input
                      type="text"
                      value={apiKey}
                      onChange={(e) => {
                        setApiKey(e.target.value);
                        setStatus('idle');
                      }}
                      placeholder="Ex: ae915ec4ebfc5d9944943de20a49d04c"
                      className="w-full pl-3.5 pr-20 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 text-xs sm:text-sm text-slate-100 placeholder-slate-600 font-mono outline-none transition-all"
                    />

                    {apiKey && (
                      <button
                        type="button"
                        onClick={handleCopyCurrentKey}
                        className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                        title="Copiar Chave"
                      >
                        {copiedKey ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedKey ? 'Copiada' : 'Copiar'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Quick Action Helpers */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                  <button
                    type="button"
                    onClick={handleUseDefaultScienceBitKey}
                    className="text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1 cursor-pointer hover:underline text-[11px]"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>{isPortuguese ? 'Restaurar Chave Gratuita ScienceBit' : 'Use Default ScienceBit Key'}</span>
                  </button>

                  <a
                    href="https://home.openweathermap.org/api_keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 text-[11px]"
                  >
                    <span>{isPortuguese ? 'Pegar Minha Chave no OpenWeather' : 'Get My Key at OpenWeather'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                {/* Diagnostic Feedback Card */}
                {statusMsg && (
                  <div
                    className={`p-3.5 rounded-xl text-xs space-y-1.5 border transition-all animate-in fade-in ${
                      status === 'success'
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                        : status === 'warning'
                        ? 'bg-amber-500/10 border-amber-500/40 text-amber-200'
                        : status === 'error'
                        ? 'bg-rose-500/10 border-rose-500/40 text-rose-200'
                        : 'bg-sky-500/10 border-sky-500/40 text-sky-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold text-sm">
                      {status === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      {status === 'warning' && <Clock className="w-4 h-4 text-amber-400 shrink-0" />}
                      {status === 'error' && <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                      {status === 'testing' && <span className="animate-spin text-base">⏳</span>}
                      <span>{statusTitle}</span>
                    </div>

                    <p className="leading-relaxed text-[11px] sm:text-xs">
                      {statusMsg}
                    </p>

                    {diagnosticDetails && (
                      <div className="pt-1.5 border-t border-slate-700/40 flex flex-wrap items-center gap-3 font-mono text-[10px] text-slate-400">
                        {diagnosticDetails.httpCode && (
                          <span>Status HTTP: <strong className="text-slate-200">{diagnosticDetails.httpCode}</strong></span>
                        )}
                        {diagnosticDetails.latencyMs !== undefined && (
                          <span>Latência: <strong className="text-slate-200">{diagnosticDetails.latencyMs}ms</strong></span>
                        )}
                        {diagnosticDetails.resolvedCity && (
                          <span>Cidade Testada: <strong className="text-slate-200">{diagnosticDetails.resolvedCity}</strong></span>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Submit & Control Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
                  {apiKey ? (
                    <button
                      type="button"
                      onClick={handleClear}
                      className="flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 px-3 py-2 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{isPortuguese ? 'Limpar Chave' : 'Clear Key'}</span>
                    </button>
                  ) : <div />}

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('tutorial')}
                      className="px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
                    >
                      {isPortuguese ? 'Ver Tutorial Passo a Passo' : 'View Guide'}
                    </button>

                    <button
                      type="submit"
                      disabled={status === 'testing'}
                      className="px-5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold shadow-md shadow-sky-500/20 transition-all disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                    >
                      {status === 'testing' ? (
                        <>
                          <span className="animate-spin text-sm">⏳</span>
                          <span>{isPortuguese ? 'Testando...' : 'Testing...'}</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-3.5 h-3.5" />
                          <span>{isPortuguese ? 'Testar & Salvar Chave' : 'Test & Save Key'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: STEP-BY-STEP DIDACTIC TUTORIAL */}
          {activeTab === 'tutorial' && (
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  {isPortuguese
                    ? 'Siga as 4 etapas simples abaixo para criar e ativar sua chave gratuita do OpenWeatherMap em menos de 5 minutos.'
                    : 'Follow these 4 simple steps to generate and activate your free OpenWeatherMap key in under 5 minutes.'
                  }
                </p>
              </div>

              {/* Step 1 */}
              <div className="p-4 rounded-xl bg-slate-850 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-sky-500 text-slate-950 font-bold text-xs flex items-center justify-center shrink-0">
                      1
                    </span>
                    <h5 className="font-bold text-sm text-slate-100">
                      {isPortuguese ? 'Criar Conta Gratuita no OpenWeather' : 'Create Free OpenWeather Account'}
                    </h5>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                    {isPortuguese ? 'Sem Cartão de Crédito' : 'No Credit Card'}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed pl-8">
                  {isPortuguese
                    ? 'Acesse a página de cadastro oficial do OpenWeather. Preencha seu nome, e-mail e crie uma senha segura.'
                    : 'Visit the official OpenWeather registration page. Fill in your name, email, and choose a secure password.'
                  }
                </p>
                <div className="pl-8 pt-1">
                  <a
                    href="https://home.openweathermap.org/users/sign_up"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs transition-colors"
                  >
                    <span>{isPortuguese ? 'Abrir Página de Cadastro Grátis' : 'Open Registration Page'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Step 2 */}
              <div className="p-4 rounded-xl bg-slate-850 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-sky-500 text-slate-950 font-bold text-xs flex items-center justify-center shrink-0">
                      2
                    </span>
                    <h5 className="font-bold text-sm text-slate-100">
                      {isPortuguese ? 'Confirmar o E-mail de Ativação' : 'Confirm Your Email Address'}
                    </h5>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                    {isPortuguese ? 'Passo Obrigatório' : 'Mandatory Step'}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed pl-8">
                  {isPortuguese
                    ? 'O OpenWeather enviará um e-mail com o assunto "Please verify your email". Abra o e-mail e clique no botão de confirmação. Sem esta confirmação, a chave NÃO funcionará!'
                    : 'OpenWeather sends an email titled "Please verify your email". Click the confirmation link inside. Without verification, keys remain inactive!'
                  }
                </p>
              </div>

              {/* Step 3 */}
              <div className="p-4 rounded-xl bg-slate-850 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-sky-500 text-slate-950 font-bold text-xs flex items-center justify-center shrink-0">
                      3
                    </span>
                    <h5 className="font-bold text-sm text-slate-100">
                      {isPortuguese ? 'Copiar sua Chave (API Keys)' : 'Copy Your API Key'}
                    </h5>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed pl-8">
                  {isPortuguese
                    ? 'Acesse a aba "API keys" no menu do seu perfil. Lá você verá uma chave padrão gerada com 32 caracteres alfanuméricos. Copie essa sequência de letras e números.'
                    : 'Navigate to "API keys" under your account menu. Copy the 32-character key generated there.'
                  }
                </p>
                <div className="pl-8 pt-1">
                  <a
                    href="https://home.openweathermap.org/api_keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 border border-sky-500/30 font-semibold text-xs transition-colors"
                  >
                    <span>{isPortuguese ? 'Ir Direto para Minhas API Keys' : 'Go to My API Keys'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Step 4: The Golden Didactic Warning */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-amber-950/40 via-slate-850 to-amber-950/30 border-2 border-amber-500/40 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center shrink-0">
                      4
                    </span>
                    <h5 className="font-bold text-sm text-amber-200">
                      {isPortuguese ? 'Aguardar a Propagação (10 a 60 Minutos)' : 'Wait for Propagation (10 to 60 Minutes)'}
                    </h5>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    💡 {isPortuguese ? 'Dica de Ouro' : 'Key Tip'}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed pl-8">
                  {isPortuguese
                    ? 'Cole a chave na aba "Minha Chave & Teste". Se o teste retornar erro 401 nas primeiras tentativas, NÃO se preocupe! Os servidores globais do OpenWeather levam entre 10 e 60 minutos para sincronizar uma chave recém-criada. Basta aguardar alguns instantes e testar novamente.'
                    : 'Paste the key into "My Key & Test". If testing gives error 401 right away, DO NOT worry! OpenWeather global servers take 10 to 60 minutes to propagate new keys. Just wait a few minutes and retest.'
                  }
                </p>
                <div className="pl-8 pt-1">
                  <button
                    onClick={() => setActiveTab('settings')}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
                  >
                    {isPortuguese ? 'Inserir e Testar Minha Chave Agora' : 'Paste & Test Key Now'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: FAQ */}
          {activeTab === 'faq' && (
            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-slate-850 border border-slate-800 space-y-1.5">
                <h5 className="font-bold text-xs text-sky-300">
                  {isPortuguese ? '1. Sou obrigado a colocar uma chave para usar o aplicativo?' : '1. Do I need an API key to use the app?'}
                </h5>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {isPortuguese
                    ? 'Não! O aplicativo já vem configurado de fábrica com a chave padrão ScienceBit e suporte a radar Doppler gratuito (RainViewer e NASA). A chave própria é opcional para usuários avançados que querem cota exclusiva.'
                    : 'No! The app includes a preconfigured ScienceBit key and free live Doppler radar (RainViewer and NASA). A custom key is optional for users wanting a dedicated quota.'
                  }
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-850 border border-slate-800 space-y-1.5">
                <h5 className="font-bold text-xs text-sky-300">
                  {isPortuguese ? '2. Vou pagar alguma coisa para ter a chave do OpenWeather?' : '2. Does the OpenWeather key cost anything?'}
                </h5>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {isPortuguese
                    ? 'Não. O plano "Free Tier" do OpenWeatherMap é 100% gratuito para sempre, fornecendo até 1.000.000 de consultas por mês e 60 chamadas por minuto sem cobrar cartão.'
                    : 'No. OpenWeatherMap "Free Tier" is completely free forever, offering up to 1,000,000 calls per month with no credit card required.'
                  }
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-850 border border-slate-800 space-y-1.5">
                <h5 className="font-bold text-xs text-sky-300">
                  {isPortuguese ? '3. Por que deu erro 401 se acabei de criar a chave?' : '3. Why did error 401 happen on my brand new key?'}
                </h5>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {isPortuguese
                    ? 'Isso acontece porque o OpenWeather distribui novas chaves em servidores de cache espalhados pelo mundo. Essa replicação pode demorar de 10 a 60 minutos. Certifique-se também de ter confirmado o e-mail cadastrado.'
                    : 'New keys take 10 to 60 minutes to replicate across OpenWeather global cache servers. Also ensure you clicked the email confirmation link.'
                  }
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-850 border border-slate-800 space-y-1.5">
                <h5 className="font-bold text-xs text-sky-300">
                  {isPortuguese ? '4. O que acontece se eu apagar a chave?' : '4. What happens if I remove my key?'}
                </h5>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {isPortuguese
                    ? 'O aplicativo restaura automaticamente a chave padrão ScienceBit e dados simulados inteligentes, garantindo que você nunca fique sem previsão.'
                    : 'The app automatically reverts to the default ScienceBit key and smart simulated data so forecasts never fail.'
                  }
                </p>
              </div>
            </div>
          )}

          {/* Language Selection Row in Modal */}
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-sky-400" />
              <div>
                <span className="text-xs font-semibold text-slate-200 block">{t.header.language}</span>
                <span className="text-[11px] text-slate-400">Select app language / Selecionar idioma</span>
              </div>
            </div>
            <LanguageSelector />
          </div>

        </div>

        {/* Footer */}
        <div className="bg-slate-850 p-4 border-t border-slate-700/60 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-slate-400">
            OpenWeather API v2.5 • Free Tier
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
          >
            {isPortuguese ? 'Fechar' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
