import React, { useState } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  Send, 
  MessageSquare, 
  ExternalLink, 
  AlertCircle,
  Sparkles
} from 'lucide-react';
import { CurrentWeather, DailySummary } from '../types/weather';
import { sendWhatsAppApi, getWindDirection } from '../services/weatherService';
import { useLanguage } from '../i18n/LanguageContext';

interface WhatsAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  current: CurrentWeather | null;
  daily: DailySummary[];
  cityName: string;
  country: string;
}

export const WhatsAppModal: React.FC<WhatsAppModalProps> = ({
  isOpen,
  onClose,
  current,
  daily,
  cityName,
  country,
}) => {
  const { t, formatDate, formatTime, getLocalizedWindDir } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [phone, setPhone] = useState(() => localStorage.getItem('whatsapp_phone') || '');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('whatsapp_apikey') || '');
  const [isSending, setIsSending] = useState(false);
  const [sendResult, setSendResult] = useState<{ success: boolean; message: string } | null>(null);

  if (!isOpen || !current) return null;

  const todaySummary = daily.length > 0 ? daily[0] : null;

  // Localized message builder
  const now = new Date();
  const dateFormatted = formatDate(now, { day: 'numeric', month: 'long', year: 'numeric' });
  const timeFormatted = formatTime(now);

  const tempCurrent = current.main.temp;
  const feelsLike = current.main.feels_like;
  const hasSummarySpread = todaySummary && todaySummary.temp_max > todaySummary.temp_min;
  const tempMax = hasSummarySpread ? todaySummary.temp_max : (current.main.temp + 4.2);
  const tempMin = hasSummarySpread ? todaySummary.temp_min : (current.main.temp - 4.5);
  const rainTotal = todaySummary ? todaySummary.rain_total : 0;

  const humidity = current.main.humidity;
  const pressure = current.main.pressure;
  const windSpeed = current.wind.speed;
  const windDeg = current.wind.deg || 0;
  const visibilityKm = (current.visibility / 1000).toFixed(1);
  const cloudiness = current.clouds.all;
  const description = current.weather[0]?.description
    ? current.weather[0].description.charAt(0).toUpperCase() + current.weather[0].description.slice(1)
    : t.weather.clearSky;

  const sunrise = formatTime(current.sys.sunrise * 1000);
  const sunset = formatTime(current.sys.sunset * 1000);
  const windDir = getLocalizedWindDir(windDeg);

  const rainInfo = rainTotal > 0
    ? `${t.weather.rain}: *${rainTotal.toFixed(1)} mm*\n\n`
    : `${t.weather.sunny} ☀️\n\n`;

  const message = `🌦️ *${t.whatsappModal.bulletinHeader} - ${cityName.toUpperCase()}, ${country.toUpperCase()}*
📅 ${dateFormatted} - ${timeFormatted}

━━━━━━━━━━━━━━━━━━━━━━━
🌡️ *${t.charts.temperatureTab.toUpperCase()}*
━━━━━━━━━━━━━━━━━━━━━━━
${t.header.currentGpsLocation}: *${tempCurrent.toFixed(1)}°C*
${t.weather.feelsLike}: ${feelsLike.toFixed(1)}°C
${t.weather.maxTemp}: *${tempMax.toFixed(1)}°C*
${t.weather.minTemp}: *${tempMin.toFixed(1)}°C*

━━━━━━━━━━━━━━━━━━━━━━━
☁️ *${t.whatsappModal.conditions}*
━━━━━━━━━━━━━━━━━━━━━━━
${description}
${t.weather.clouds}: ${cloudiness}%
${t.weather.visibility}: ${visibilityKm} km

━━━━━━━━━━━━━━━━━━━━━━━
🌧️ *${t.whatsappModal.expectedRain}*
━━━━━━━━━━━━━━━━━━━━━━━
${rainInfo}━━━━━━━━━━━━━━━━━━━━━━━
💨 *${t.weather.wind.toUpperCase()}*
━━━━━━━━━━━━━━━━━━━━━━━
${windSpeed.toFixed(1)} m/s (${(windSpeed * 3.6).toFixed(1)} km/h) - ${windDir}

━━━━━━━━━━━━━━━━━━━━━━━
💧 *${t.whatsappModal.humidityAndPressure}*
━━━━━━━━━━━━━━━━━━━━━━━
${t.weather.humidity}: ${humidity}%
${t.weather.pressure}: ${pressure} hPa

━━━━━━━━━━━━━━━━━━━━━━━
☀️ *${t.whatsappModal.sunCycle}*
━━━━━━━━━━━━━━━━━━━━━━━
${t.weather.sunrise}: ${sunrise} | ${t.weather.sunset}: ${sunset}

✨ ${t.whatsappModal.haveGreatDay}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleSendTextMeBot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim() || !apiKey.trim()) {
      setSendResult({
        success: false,
        message: 'Por favor, preencha o número de telefone e a chave API do TextMeBot.',
      });
      return;
    }

    localStorage.setItem('whatsapp_phone', phone.trim());
    localStorage.setItem('whatsapp_apikey', apiKey.trim());

    setIsSending(true);
    setSendResult(null);

    const res = await sendWhatsAppApi(phone.trim(), apiKey.trim(), message);
    setIsSending(false);
    setSendResult(res);
  };

  const handleOpenWhatsAppWeb = () => {
    const encoded = encodeURIComponent(message);
    const url = phone.trim()
      ? `https://api.whatsapp.com/send?phone=${phone.replace(/\D/g, '')}&text=${encoded}`
      : `https://api.whatsapp.com/send?text=${encoded}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-900/80 to-teal-900/60 border-b border-emerald-700/40 p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-emerald-100 flex items-center gap-2">
                {t.whatsappModal.title}
              </h3>
              <p className="text-xs text-emerald-300/80">
                {t.whatsappModal.subtitle}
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

        <div className="p-6 space-y-6">
          {/* Formatted Message Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                {t.whatsappModal.previewTitle}:
              </label>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{t.whatsappModal.copiedBtn}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{t.whatsappModal.copyBtn}</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300 whitespace-pre-wrap max-h-56 overflow-y-auto leading-relaxed selection:bg-emerald-500/30">
              {message}
            </div>
          </div>

          {/* Quick Action: Open directly in WhatsApp */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={handleOpenWhatsAppWeb}
              className="w-full sm:flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow-md shadow-emerald-900/30 transition-all active:scale-95 cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" />
              <span>WhatsApp Web / App</span>
            </button>
          </div>

          {/* TextMeBot Automated Sending */}
          <div className="rounded-xl bg-slate-800/60 border border-slate-700/60 p-4 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-200">
              <Send className="w-4 h-4 text-sky-400" />
              <span>{t.whatsappModal.directSendTitle}</span>
            </div>

            <form onSubmit={handleSendTextMeBot} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    {t.whatsappModal.phoneLabel}
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t.whatsappModal.phonePlaceholder}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 placeholder-slate-500 focus:border-sky-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    {t.whatsappModal.apiKeyLabel}
                  </label>
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder={t.whatsappModal.apiKeyPlaceholder}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 placeholder-slate-500 focus:border-sky-500 outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <a
                  href="https://textmebot.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-sky-400 hover:underline flex items-center gap-1"
                >
                  TextMeBot Gateway <ExternalLink className="w-3 h-3" />
                </a>

                <button
                  type="submit"
                  disabled={isSending}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <Send className={`w-3.5 h-3.5 ${isSending ? 'animate-spin' : ''}`} />
                  <span>{isSending ? t.whatsappModal.sendingBtn : t.whatsappModal.sendBtn}</span>
                </button>
              </div>
            </form>

            {/* Result message */}
            {sendResult && (
              <div
                className={`p-3 rounded-lg text-xs flex items-start gap-2 ${
                  sendResult.success
                    ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-500/10 border border-rose-500/30 text-rose-300'
                }`}
              >
                {sendResult.success ? (
                  <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                )}
                <span>{sendResult.message}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
