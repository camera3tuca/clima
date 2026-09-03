import React from 'react';
import { X, Download, Smartphone, Check, Sparkles, AlertCircle, Copy, Image as ImageIcon } from 'lucide-react';
import { ScienceBitLogo } from './ScienceBitLogo';
import { 
  ICON_512_BASE64, 
  FEATURE_GRAPHIC_BASE64, 
  SCREENSHOT_1_BASE64, 
  SCREENSHOT_2_BASE64,
  SCREENSHOT_3_BASE64,
  SCREENSHOT_4_BASE64,
  SCIENCEBIT_LOGO_BASE64
} from '../lib/iconData';

interface ApkExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ApkExportModal: React.FC<ApkExportModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = React.useState(false);
  const appUrl = window.location.origin;

  if (!isOpen) return null;

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(appUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadFile = (base64: string, filename: string) => {
    const a = document.createElement('a');
    a.href = base64;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="bg-gradient-to-r from-sky-900/60 via-slate-800 to-indigo-900/60 border-b border-slate-700/60 p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-sky-500 flex items-center justify-center text-xl shadow-md">
              🌦️
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <ScienceBitLogo theme="dark" size="sm" />
                <span className="text-[10px] font-bold tracking-wide px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Pronto
                </span>
              </div>
              <h3 className="font-bold text-base text-slate-100">
                Publicar no Google Play
              </h3>
              <p className="text-xs text-slate-400">
                Imagens, logo oficial e recursos da Play Store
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

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Card Especial: Pacote HTML5 para WebIntoApp */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/50 via-slate-800 to-sky-950/40 border-2 border-emerald-500/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-2xl shrink-0">
                📁
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm text-emerald-200">Pacote HTML5 para WebIntoApp (Recomendado)</h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    Offline / Sem Erro
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  No WebIntoApp, escolha a aba <strong>&quot;HTML Files&quot;</strong> e envie este arquivo ZIP. O app roda 100% dentro do celular e nunca dá erro 404 de página fora do ar!
                </p>
              </div>
            </div>
            <a
              href="/clima-radar-html5.zip"
              download="clima-radar-html5.zip"
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-500/25 transition-all shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Baixar ZIP HTML5</span>
            </a>
          </div>

          {/* Item 0: Projeto Completo Capacitor / Android Studio */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-950/40 via-slate-800 to-sky-950/40 border border-sky-500/40 flex items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-2xl shrink-0">
                ⚡
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm text-sky-200">Projeto Android Studio (Capacitor)</h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/40">
                    v1.0.1 (10001)
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  Código-fonte nativo Android pronto: abra direto no Android Studio e gere o AAB/APK assinado.
                </p>
              </div>
            </div>
            <a
              href="/clima-radar-pro-android-studio.zip"
              download="clima-radar-pro-android-studio.zip"
              className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-sky-500/25 transition-all shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Baixar Projeto</span>
            </a>
          </div>

          {/* Item 1: Ícone */}
          <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img 
                src={ICON_512_BASE64} 
                alt="App Icon" 
                className="w-12 h-12 rounded-xl border border-slate-600 shadow-md bg-slate-900 object-cover"
              />
              <div>
                <h4 className="font-bold text-sm text-slate-100">1. Ícone do App (512x512)</h4>
                <p className="text-xs text-slate-400">PNG 32-bit de alta definição</p>
              </div>
            </div>
            <button
              onClick={() => handleDownloadFile(ICON_512_BASE64, 'icon-512.png')}
              className="px-3 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-sky-500/20 transition-all cursor-pointer shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Baixar</span>
            </button>
          </div>

          {/* Item 2: Recurso Gráfico (1024x500) */}
          <div className="p-3.5 rounded-xl bg-slate-800/80 border border-amber-500/40 bg-amber-950/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img 
                src={FEATURE_GRAPHIC_BASE64} 
                alt="Recurso Gráfico" 
                className="w-16 h-8 rounded-lg border border-slate-600 shadow-md bg-slate-900 object-cover"
              />
              <div>
                <h4 className="font-bold text-sm text-amber-200">2. Recurso Gráfico * (1024x500)</h4>
                <p className="text-xs text-slate-400">Banner promocional da Play Store</p>
              </div>
            </div>
            <button
              onClick={() => handleDownloadFile(FEATURE_GRAPHIC_BASE64, 'feature-graphic.png')}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all cursor-pointer shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Baixar Banner</span>
            </button>
          </div>

          {/* Item 3: Logomarca Oficial ScienceBit */}
          <div className="p-3.5 rounded-xl bg-slate-800/80 border border-sky-500/30 bg-sky-950/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-700/80 shadow-md flex items-center justify-center">
                <ScienceBitLogo theme="dark" size="md" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-sky-200">3. Logomarca Oficial ScienceBit</h4>
                <p className="text-xs text-slate-400">PNG transparente de alta definição</p>
              </div>
            </div>
            <button
              onClick={() => handleDownloadFile(SCIENCEBIT_LOGO_BASE64, 'sciencebit-logo.png')}
              className="px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-sky-500/20 transition-all cursor-pointer shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Baixar Logo</span>
            </button>
          </div>

          {/* Item 4: Capturas de Tela (Screenshots) */}
          <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/60 space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm text-slate-100">4. Capturas de Tela do Celular</h4>
                <p className="text-xs text-slate-400">Screenshots (1080x1920) exigidas na Play Store</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => handleDownloadFile(SCREENSHOT_1_BASE64, 'screenshot-1.png')}
                className="p-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-sky-400" />
                <span>Screenshot 1</span>
              </button>
              <button
                onClick={() => handleDownloadFile(SCREENSHOT_2_BASE64, 'screenshot-2.png')}
                className="p-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-sky-400" />
                <span>Screenshot 2</span>
              </button>
              <button
                onClick={() => handleDownloadFile(SCREENSHOT_3_BASE64, 'screenshot-3.png')}
                className="p-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-sky-400" />
                <span>Screenshot 3</span>
              </button>
              <button
                onClick={() => handleDownloadFile(SCREENSHOT_4_BASE64, 'screenshot-4.png')}
                className="p-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-sky-400" />
                <span>Screenshot 4</span>
              </button>
            </div>
          </div>

          {/* App Info summary */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2 text-xs">
            <div className="truncate">
              <span className="text-slate-500 block">URL da Política de Privacidade:</span>
              <span className="font-mono text-sky-400 text-[11px] truncate block">{appUrl}</span>
            </div>
            <button
              onClick={handleCopyUrl}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copiado!' : 'Copiar'}</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-850 p-4 border-t border-slate-700/60 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
