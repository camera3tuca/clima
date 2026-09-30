import React, { useState } from 'react';
import { X, Key, ExternalLink, Check, AlertCircle, Trash2, Star, HelpCircle } from 'lucide-react';
import { getStoredApiKey, setStoredApiKey } from '../services/weatherService';
import { useLanguage } from '../i18n/LanguageContext';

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
  const { t } = useLanguage();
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
      setStatusMsg(t.apiModal.removeKey);
      onKeySaved();
      return;
    }

    setStatus('testing');
    setStatusMsg(t.common.loading);

    try {
      // Test with a sample query to OpenWeatherMap
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=London&appid=${keyToTest}`
      );
      const data = await res.json();

      if (res.ok && (data.cod === 200 || data.cod === '200')) {
        setStoredApiKey(keyToTest);
        setStatus('success');
        setStatusMsg(t.apiModal.testSuccess);
        onKeySaved();
        setTimeout(() => {
          onClose();
        }, 1200);
      } else {
        setStatus('error');
        setStatusMsg(`${t.apiModal.testError} (${data.cod}): ${data.message || ''}`);
      }
    } catch (err: any) {
      setStatus('error');
      setStatusMsg(`${t.apiModal.testError}: ${err.message || ''}`);
    }
  };

  const handleClear = () => {
    setApiKey('');
    setStoredApiKey('');
    setStatus('success');
    setStatusMsg(t.apiModal.removeKey);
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
                {t.apiModal.title}
              </h3>
              <p className="text-xs text-slate-400">
                {t.apiModal.subtitle}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleTestAndSave} className="p-6 space-y-4">
          <div className="p-4 rounded-xl bg-slate-850 border border-slate-800 space-y-2 text-xs text-slate-300 leading-relaxed">
            <p>{t.apiModal.explanation}</p>
            <a
              href="https://openweathermap.org/api"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sky-400 hover:text-sky-300 font-semibold"
            >
              <span>{t.apiModal.freeAccount}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              {t.apiModal.keyLabel}
            </label>
            <input
              type="text"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={t.apiModal.keyPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 text-sm text-slate-100 placeholder-slate-500 font-mono outline-none transition-all"
            />
          </div>

          {statusMsg && (
            <div
              className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
                status === 'success'
                  ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                  : status === 'error'
                  ? 'bg-rose-500/10 border border-rose-500/30 text-rose-300'
                  : 'bg-sky-500/10 border border-sky-500/30 text-sky-300'
              }`}
            >
              {status === 'success' && <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />}
              {status === 'error' && <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />}
              <span>{statusMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            {apiKey ? (
              <button
                type="button"
                onClick={handleClear}
                className="flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 px-3 py-2 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.apiModal.removeKey}</span>
              </button>
            ) : <div />}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              >
                {t.apiModal.cancelBtn}
              </button>
              <button
                type="submit"
                disabled={status === 'testing'}
                className="px-5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold shadow-md shadow-sky-500/20 transition-all disabled:opacity-50 cursor-pointer"
              >
                {status === 'testing' ? t.common.loading : t.apiModal.saveBtn}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
