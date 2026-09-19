import React, { useState } from 'react';
import { X, Key, ExternalLink, Check, AlertCircle, Trash2, Star, HelpCircle } from 'lucide-react';
import { getStoredApiKey, setStoredApiKey } from '../services/weatherService';

interface ApiSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onKeySaved: () => void;
  onOpenRateApp?: () => void;
  onOpenWalkthrough?: () => void;
}

export const ApiSettingsModal: React.FC<ApiSettingsModalProps> = ({
  isOpen,
  onClose,
  onKeySaved,
  onOpenRateApp,
  onOpenWalkthrough,
}) => {
  const [apiKey, setApiKey] = useState(getStoredApiKey());
  const [status, setStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [statusMsg, setStatusMsg] = useState('');

  if (!isOpen) return null;

  const handleTestAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const keyToTest = apiKey.trim();

    if (!keyToTest) {
      setStoredApiKey('');
      setStatus('success');
      setStatusMsg('Chave removida. O app utilizará dados de demonstração.');
      onKeySaved();
      return;
    }

    setStatus('testing');
    setStatusMsg('Testando conexão com OpenWeatherMap API...');

    try {
      // Test with a sample query to OpenWeatherMap
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=London&appid=${keyToTest}`
      );
      const data = await res.json();

      if (res.ok && (data.cod === 200 || data.cod === '200')) {
        setStoredApiKey(keyToTest);
        setStatus('success');
        setStatusMsg('Chave validada com sucesso! Dados em tempo real ativados.');
        onKeySaved();
        setTimeout(() => {
          onClose();
        }, 1200);
      } else {
        setStatus('error');
        setStatusMsg(`Erro da API (${data.cod}): ${data.message || 'Chave de API inválida'}`);
      }
    } catch (err: any) {
      setStatus('error');
      setStatusMsg(`Falha de conexão: ${err.message || 'Verifique sua conexão'}`);
    }
  };

  const handleClear = () => {
    setApiKey('');
    setStoredApiKey('');
    setStatus('success');
    setStatusMsg('Chave removida com sucesso.');
    onKeySaved();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-slate-800 border-b border-slate-700/60 p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center justify-center">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-100">
                Configuração da API OpenWeather
              </h3>
              <p className="text-xs text-slate-400">
                Obtenha dados meteorológicos reais ao vivo
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleTestAndSave} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Chave de API (OPENWEATHER_API_KEY)
            </label>
            <input
              type="text"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Cole aqui sua chave (ex: 3a2f8b9c...)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-slate-100 placeholder-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 outline-none font-mono"
            />
          </div>

          <div className="rounded-xl bg-slate-800/60 border border-slate-700/50 p-3.5 text-xs text-slate-300 space-y-2">
            <div className="font-semibold text-slate-200">Como obter uma chave gratuita:</div>
            <ol className="list-decimal list-inside space-y-1 text-slate-400">
              <li>Acesse <a href="https://openweathermap.org/api" target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:underline inline-flex items-center gap-0.5">openweathermap.org <ExternalLink className="w-3 h-3 inline" /></a></li>
              <li>Crie uma conta gratuita (Free Tier: 1.000 chamadas/dia)</li>
              <li>Vá em <strong>API Keys</strong> no dashboard e copie a chave padrão</li>
            </ol>
          </div>

          {statusMsg && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                status === 'success'
                  ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                  : status === 'error'
                  ? 'bg-rose-500/10 border border-rose-500/30 text-rose-300'
                  : 'bg-sky-500/10 border border-sky-500/30 text-sky-300'
              }`}
            >
              {status === 'success' && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
              {status === 'error' && <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />}
              <span>{statusMsg}</span>
            </div>
          )}

          {/* Rate Your App & Walkthrough Section (Recommended by Testers Community) */}
          <div className="pt-3 border-t border-slate-700/60 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {onOpenRateApp && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenRateApp();
                }}
                className="p-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-200 text-xs font-semibold flex items-center gap-2.5 transition-colors text-left cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-amber-500/20 flex items-center justify-center shrink-0">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                </div>
                <div>
                  <div className="font-bold text-amber-300">Avaliar Aplicativo</div>
                  <div className="text-[10px] text-amber-400/80">Deixe 5 estrelas no Google Play</div>
                </div>
              </button>
            )}

            {onOpenWalkthrough && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenWalkthrough();
                }}
                className="p-3 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-200 text-xs font-semibold flex items-center gap-2.5 transition-colors text-left cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-sky-500/20 flex items-center justify-center shrink-0">
                  <HelpCircle className="w-4 h-4 text-sky-400" />
                </div>
                <div>
                  <div className="font-bold text-sky-300">Tour do Aplicativo</div>
                  <div className="text-[10px] text-sky-400/80">Rever guia de recursos</div>
                </div>
              </button>
            )}
          </div>

          <div className="flex items-center justify-between pt-2">
            {apiKey && (
              <button
                type="button"
                onClick={handleClear}
                className="flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 px-2.5 py-1.5 rounded-lg hover:bg-rose-500/10 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remover Chave</span>
              </button>
            )}

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
              >
                Fechar
              </button>
              <button
                type="submit"
                disabled={status === 'testing'}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-md transition-colors disabled:opacity-50"
              >
                {status === 'testing' ? 'Testando...' : 'Salvar & Validar'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
