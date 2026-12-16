import React, { useState } from 'react';
import { ShieldCheck, X, Copy, Check, Download, ExternalLink, Globe, FileCode } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { ScienceBitLogo } from './ScienceBitLogo';
import { 
  PRIVACY_POLICY_HTML, 
  PRIVACY_POLICY_TEXT, 
  OFFICIAL_DOMAIN_PRIVACY_URL, 
  OFFICIAL_DOMAIN_PRIVACY_HTML_URL 
} from '../lib/privacyPolicyText';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDevMode?: boolean;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({
  isOpen,
  onClose,
  isDevMode = false,
}) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'summary' | 'legal' | 'deploy'>('summary');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [copiedHtml, setCopiedHtml] = useState(false);

  if (!isOpen) return null;

  const handleCopy = (text: string, type: 'url' | 'text' | 'html') => {
    navigator.clipboard.writeText(text);
    if (type === 'url') {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } else if (type === 'text') {
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2000);
    } else {
      setCopiedHtml(true);
      setTimeout(() => setCopiedHtml(false), 2000);
    }
  };

  const handleDownloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-slate-800/90 border-b border-slate-700 p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base sm:text-lg text-slate-100">
                  {t.privacyModal.title}
                </h3>
                <div className="hidden sm:flex items-center pl-2 border-l border-slate-700/80">
                  <ScienceBitLogo theme="dark" size="sm" showComputer={true} />
                </div>
                {isDevMode && (
                  <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/20 text-sky-300 border border-sky-500/30">
                    Dev Mode
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                {t.privacyModal.lastUpdated} • Google Play & LGPD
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

        {/* Domain Banner & Quick URL - Developer Mode Only */}
        {isDevMode && (
          <div className="bg-slate-950 px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-sky-400 shrink-0" />
              <span className="text-slate-400">URL Oficial no seu site:</span>
              <code className="text-sky-300 font-mono font-bold select-all">{OFFICIAL_DOMAIN_PRIVACY_URL}</code>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleCopy(OFFICIAL_DOMAIN_PRIVACY_URL, 'url')}
                className="px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white font-semibold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
              >
                {copiedUrl ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
                <span>{copiedUrl ? 'Copiado!' : 'Copiar URL'}</span>
              </button>
              <a
                href="/privacy.html"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-[11px] flex items-center gap-1 transition-colors"
              >
                <ExternalLink className="w-3 h-3" />
                <span>Ver Web</span>
              </a>
            </div>
          </div>
        )}

        {/* Sub Navigation Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-900/50 px-4 pt-2 gap-2 text-xs">
          <button
            onClick={() => setActiveTab('summary')}
            className={`pb-2 px-2 font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'summary' 
                ? 'border-sky-500 text-sky-400' 
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Resumo do App
          </button>
          <button
            onClick={() => setActiveTab('legal')}
            className={`pb-2 px-2 font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'legal' 
                ? 'border-sky-500 text-sky-400' 
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Texto Oficial Play Store
          </button>
          {isDevMode && (
            <button
              onClick={() => setActiveTab('deploy')}
              className={`pb-2 px-2 font-semibold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'deploy' 
                  ? 'border-emerald-500 text-emerald-400' 
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Publicar no seu Domínio
            </button>
          )}
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 space-y-4 text-xs text-slate-300 overflow-y-auto leading-relaxed flex-1">
          {activeTab === 'summary' && (
            <div className="space-y-4">
              {t.privacyModal.sections.map((sec, idx) => (
                <div key={idx} className="space-y-1 bg-slate-800/40 p-3 rounded-xl border border-slate-800">
                  <h4 className="font-bold text-sm text-white">{sec.heading}</h4>
                  <p>{sec.content}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'legal' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-800/50 rounded-xl border border-slate-700/60">
                <span className="text-[11px] text-slate-300">
                  Texto pronto em conformidade com Google Play e LGPD:
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopy(PRIVACY_POLICY_TEXT, 'text')}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-sky-300 font-semibold text-[11px] flex items-center gap-1 border border-sky-500/30 cursor-pointer"
                  >
                    {copiedText ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedText ? 'Copiado!' : 'Copiar Texto'}</span>
                  </button>
                  <button
                    onClick={() => handleCopy(PRIVACY_POLICY_HTML, 'html')}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold text-[11px] flex items-center gap-1 border border-amber-500/30 cursor-pointer"
                  >
                    {copiedHtml ? <Check className="w-3 h-3 text-emerald-400" /> : <FileCode className="w-3 h-3" />}
                    <span>{copiedHtml ? 'Copiado!' : 'Copiar HTML'}</span>
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 font-mono text-[11px] text-slate-300 whitespace-pre-wrap border border-slate-800 max-h-[350px] overflow-y-auto leading-relaxed select-all">
                {PRIVACY_POLICY_TEXT}
              </div>
            </div>
          )}

          {activeTab === 'deploy' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-sky-950/40 border border-sky-500/30 text-sky-200 space-y-2">
                <h4 className="font-bold text-sm text-sky-300 flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  <span>Publicar no seu Domínio https://sciencebit.com.br</span>
                </h4>
                <p className="text-xs text-slate-300">
                  Para que a aprovação do Google Play seja garantida, basta colocar o arquivo da política de privacidade no seu site oficial. Baixe os arquivos prontos abaixo:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href="/sciencebit-privacy-files.zip"
                  download="sciencebit-privacy-files.zip"
                  className="p-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center justify-between transition-colors shadow-md cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <Download className="w-5 h-5 text-emerald-200 shrink-0" />
                    <div className="text-left">
                      <div className="text-xs">Baixar Pacote Completo</div>
                      <div className="text-[10px] text-emerald-200 font-mono font-normal">sciencebit-privacy-files.zip</div>
                    </div>
                  </div>
                  <span className="text-[11px] bg-emerald-700/80 px-2 py-0.5 rounded">ZIP</span>
                </a>

                <button
                  onClick={() => handleDownloadFile('privacy.html', PRIVACY_POLICY_HTML, 'text/html')}
                  className="p-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 border border-sky-500/40 font-bold flex items-center justify-between transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <Download className="w-5 h-5 text-sky-400 shrink-0" />
                    <div className="text-left">
                      <div className="text-xs">Baixar Arquivo Único</div>
                      <div className="text-[10px] text-slate-400 font-mono font-normal">privacy.html</div>
                    </div>
                  </div>
                  <span className="text-[11px] bg-slate-900 px-2 py-0.5 rounded border border-slate-700">HTML</span>
                </button>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2 text-[11px] text-slate-300">
                <span className="font-bold text-amber-300 block">Passo a Passo Rápido:</span>
                <ol className="list-decimal list-inside space-y-1 pl-1 text-slate-300">
                  <li>Se seu site <code className="text-sky-300 font-mono">sciencebit.com.br</code> usa React/Vite/Firebase, coloque <code className="text-emerald-300 font-mono">privacy.html</code> na pasta <code className="text-slate-200 font-mono">public/</code> e faça o deploy.</li>
                  <li>Se usa hospedagem cPanel/Hostinger, envie <code className="text-emerald-300 font-mono">privacy.html</code> para a pasta <code className="text-slate-200 font-mono">public_html</code>.</li>
                  <li>No Google Play Console, cole a URL: <code className="text-sky-300 font-mono font-bold select-all">https://sciencebit.com.br/privacidade</code> (ou <code className="text-sky-300 font-mono">https://sciencebit.com.br/privacy.html</code>).</li>
                </ol>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-800/60 border-t border-slate-700 flex items-center justify-between">
          <div className="text-[11px] text-slate-400 hidden sm:block">
            Desenvolvido por <strong className="text-slate-200">ScienceBit</strong>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-md transition-colors cursor-pointer ml-auto"
          >
            {t.privacyModal.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
