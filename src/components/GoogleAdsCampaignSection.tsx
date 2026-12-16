import React, { useState } from 'react';
import { 
  Copy, 
  Check, 
  Sparkles, 
  Download, 
  ExternalLink, 
  Smartphone, 
  Search, 
  Languages, 
  CheckCircle2, 
  Megaphone,
  Eye,
  Share2,
  FolderArchive,
  X,
  AlertCircle
} from 'lucide-react';
import { GOOGLE_ADS_DATA, GOOGLE_ADS_IMAGES } from '../lib/googleAdsData';
import { downloadFile, downloadImageViaCanvas, shareImageFile, getAbsoluteFileUrl } from '../utils/downloadHelper';

export const GoogleAdsCampaignSection: React.FC = () => {
  const [adsLang, setAdsLang] = useState<'pt' | 'en'>('pt');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewTab, setPreviewTab] = useState<'play' | 'search' | 'youtube'>('play');
  
  // Download states
  const [downloadingFile, setDownloadingFile] = useState<string | null>(null);
  const [downloadSuccessFile, setDownloadSuccessFile] = useState<string | null>(null);
  const [copiedZipLink, setCopiedZipLink] = useState(false);

  // High-res viewer modal
  const [viewerModal, setViewerModal] = useState<{
    url: string;
    filename: string;
    title: string;
    dimensions: string;
  } | null>(null);

  const currentPack = GOOGLE_ADS_DATA[adsLang];
  const zipRelativeUrl = '/google-ads-assets.zip';
  const zipAbsoluteUrl = getAbsoluteFileUrl(zipRelativeUrl);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 2200);
  };

  const handleCopyAllTitles = () => {
    const allTitles = currentPack.headlines.map((h, i) => `${i + 1}. ${h.text}`).join('\n');
    handleCopy(allTitles, 'all-titles');
  };

  const handleCopyAllDescriptions = () => {
    const allDesc = currentPack.descriptions.map((d, i) => `${i + 1}. ${d.text}`).join('\n\n');
    handleCopy(allDesc, 'all-desc');
  };

  const handleCopyZipLink = () => {
    navigator.clipboard.writeText(zipAbsoluteUrl);
    setCopiedZipLink(true);
    setTimeout(() => setCopiedZipLink(false), 2500);
  };

  const handleDownload = async (url: string, filename: string) => {
    setDownloadingFile(filename);
    try {
      const ok = await downloadImageViaCanvas(url, filename);
      if (ok) {
        setDownloadSuccessFile(filename);
        setTimeout(() => setDownloadSuccessFile(null), 2500);
      }
    } finally {
      setDownloadingFile(null);
    }
  };

  const handleDownloadZip = async () => {
    setDownloadingFile('google-ads-assets.zip');
    try {
      await downloadFile(zipRelativeUrl, 'google-ads-assets.zip');
      setDownloadSuccessFile('google-ads-assets.zip');
      setTimeout(() => setDownloadSuccessFile(null), 3000);
    } finally {
      setDownloadingFile(null);
    }
  };

  const handleShare = async (url: string, filename: string, title: string) => {
    const ok = await shareImageFile(url, filename, title);
    if (!ok) {
      // Fallback: open in new tab
      window.open(getAbsoluteFileUrl(url), '_blank');
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Banner Notice */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-950/60 via-indigo-950/50 to-slate-900 border-2 border-sky-500/40 text-slate-200 space-y-2.5 shadow-lg">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sky-300 font-bold text-sm">
            <div className="p-1.5 rounded-lg bg-sky-500/20 border border-sky-400/30">
              <Megaphone className="w-4 h-4 text-sky-400" />
            </div>
            <span>Recursos Oficiais para Google Ads • Campanha de Apps (UAC)</span>
          </div>

          {/* Language Toggle */}
          <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-xl border border-slate-800 shrink-0">
            <button
              onClick={() => setAdsLang('pt')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                adsLang === 'pt'
                  ? 'bg-sky-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              🇧🇷 Português
            </button>
            <button
              onClick={() => setAdsLang('en')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                adsLang === 'en'
                  ? 'bg-sky-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              🇺🇸 English
            </button>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          O Google Ads exige no mínimo <strong>2 títulos (até 30 caracteres)</strong> e <strong>1 descrição (até 90 caracteres)</strong> para desbloquear os formatos de anúncio no Google Play, YouTube e Rede de Pesquisa. Todos os textos abaixo respeitam rigorosamente os limites para aprovação instantânea.
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-slate-400">
          <span className="flex items-center gap-1 text-emerald-400 font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" /> 5 Títulos testados (≤ 30 caracteres)
          </span>
          <span>•</span>
          <span className="flex items-center gap-1 text-emerald-400 font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" /> 5 Descrições testadas (≤ 90 caracteres)
          </span>
          <span>•</span>
          <span className="flex items-center gap-1 text-sky-400 font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Banners 1200x628 e 1200x1200 prontos
          </span>
        </div>
      </div>

      {/* SEÇÃO 1: TÍTULOS (HEADLINES) */}
      <div className="p-4 rounded-2xl bg-slate-850 border border-slate-700/80 space-y-3.5 shadow-md">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-sm text-slate-100">
                1. Títulos do Anúncio (Headlines)
              </h4>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                5 de 5 disponíveis • Máx 30 caracteres
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Cole estes títulos no campo <em>"Títulos"</em> da sua campanha no Google Ads:
            </p>
          </div>

          <button
            onClick={handleCopyAllTitles}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 border border-sky-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copiedId === 'all-titles' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedId === 'all-titles' ? 'Todos Copiados!' : 'Copiar Todos (1 a 5)'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {currentPack.headlines.map((item, index) => (
            <div 
              key={item.id}
              className="p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-400 font-bold text-[11px] flex items-center justify-center shrink-0">
                    {index + 1}
                  </span>
                  <span className="font-bold text-sm text-slate-100 truncate">
                    {item.text}
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-semibold border border-emerald-500/30 shrink-0">
                    {item.charCount}/{item.maxChars}
                  </span>
                </div>
                {item.tip && (
                  <p className="text-[11px] text-slate-400 pl-7">
                    💡 {item.tip}
                  </p>
                )}
              </div>

              <button
                onClick={() => handleCopy(item.text, item.id)}
                className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                {copiedId === item.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === item.id ? 'Copiado!' : 'Copiar'}</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* SEÇÃO 2: DESCRIÇÕES (DESCRIPTIONS) */}
      <div className="p-4 rounded-2xl bg-slate-850 border border-slate-700/80 space-y-3.5 shadow-md">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-sm text-slate-100">
                2. Descrições do Anúncio (Descriptions)
              </h4>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                5 de 5 disponíveis • Máx 90 caracteres
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Cole estas frases no campo <em>"Descrições"</em> do Google Ads:
            </p>
          </div>

          <button
            onClick={handleCopyAllDescriptions}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 border border-sky-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copiedId === 'all-desc' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedId === 'all-desc' ? 'Todas Copiadas!' : 'Copiar Todas (1 a 5)'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {currentPack.descriptions.map((item, index) => (
            <div 
              key={item.id}
              className="p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-400 font-bold text-[11px] flex items-center justify-center shrink-0">
                    {index + 1}
                  </span>
                  <span className="text-xs text-slate-200 leading-relaxed">
                    {item.text}
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-semibold border border-emerald-500/30 shrink-0">
                    {item.charCount}/{item.maxChars}
                  </span>
                </div>
                {item.tip && (
                  <p className="text-[11px] text-slate-400 pl-7">
                    💡 {item.tip}
                  </p>
                )}
              </div>

              <button
                onClick={() => handleCopy(item.text, item.id)}
                className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                {copiedId === item.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === item.id ? 'Copiado!' : 'Copiar'}</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* SEÇÃO 3: IMAGENS PRONTAS PARA O GOOGLE ADS */}
      <div className="p-4 rounded-2xl bg-slate-850 border border-slate-700/80 space-y-4 shadow-md">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="font-bold text-sm text-slate-100">
              3. Imagens de Alta Conversão para Google Ads
            </h4>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Formatos Oficiais Google
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Baixe as imagens abaixo ou pegue o pacote completo em arquivo .ZIP para enviar ao Google Ads:
          </p>
        </div>

        {/* PACOTE COMPLETO .ZIP (DESTAQUE) */}
        <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/50 via-slate-900 to-sky-950/40 border-2 border-emerald-500/50 space-y-3 shadow-lg">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-2xl shrink-0">
              <FolderArchive className="w-6 h-6 text-emerald-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h5 className="font-bold text-sm text-emerald-200">
                  Pacote Completo Google Ads (.ZIP)
                </h5>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  758 KB • Todas as Imagens + Textos
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Inclui os 3 banners (1200x628, 1200x1200 e 1080x1920), o ícone 512px e o arquivo com todos os títulos e descrições.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
            <button
              onClick={handleDownloadZip}
              disabled={downloadingFile === 'google-ads-assets.zip'}
              className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-500/25 transition-all cursor-pointer"
            >
              {downloadingFile === 'google-ads-assets.zip' ? (
                <>
                  <span className="animate-spin text-base">⏳</span>
                  <span>Baixando ZIP...</span>
                </>
              ) : downloadSuccessFile === 'google-ads-assets.zip' ? (
                <>
                  <Check className="w-4 h-4 text-slate-950" />
                  <span>Download Iniciado!</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Baixar Pacote Completo (.ZIP)</span>
                </>
              )}
            </button>

            <a
              href={zipAbsoluteUrl}
              target="_blank"
              rel="noopener noreferrer"
              download="google-ads-assets.zip"
              className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              title="Abrir link do ZIP em nova aba"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Abrir em Nova Aba</span>
            </a>

            <button
              onClick={handleCopyZipLink}
              className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              title="Copiar link direto do ZIP"
            >
              {copiedZipLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedZipLink ? 'Link Copiado!' : 'Copiar Link'}</span>
            </button>
          </div>

          {copiedZipLink && (
            <p className="text-[11px] text-emerald-400 bg-emerald-950/40 p-2 rounded-lg border border-emerald-500/30">
              Link direto copiado! Você pode colar diretamente na barra de endereço do seu navegador Chrome para iniciar o download do arquivo ZIP.
            </p>
          )}
        </div>

        {/* Dica para Android/Tablet */}
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Dica para Celular ou Tablet Android:</strong> Se o download automático for bloqueado pelo navegador, clique em <strong>"Visualizar / Salvar no Aparelho"</strong> abaixo, toque e segure o dedo sobre a imagem por 1 segundo e selecione <em>"Fazer download da imagem"</em> ou <em>"Salvar imagem"</em>.
          </p>
        </div>

        {/* GRID DE IMAGENS INDIVIDUAIS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {GOOGLE_ADS_IMAGES.map((img) => {
            const absUrl = getAbsoluteFileUrl(img.url);
            const isDownloading = downloadingFile === img.filename;
            const isSuccess = downloadSuccessFile === img.filename;

            return (
              <div 
                key={img.filename}
                className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-sky-300">{img.type}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      {img.dimensions}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mb-2 line-clamp-2">{img.label}</p>
                  
                  {/* Image Preview clickable */}
                  <div 
                    onClick={() => setViewerModal({
                      url: img.url,
                      filename: img.filename,
                      title: img.type,
                      dimensions: img.dimensions
                    })}
                    className="group relative rounded-lg overflow-hidden border border-slate-800 bg-slate-950 h-36 flex items-center justify-center cursor-pointer hover:border-sky-500 transition-colors"
                    title="Clique para ver imagem grande e salvar no aparelho"
                  >
                    <img 
                      src={img.url} 
                      alt={img.type} 
                      className="w-full h-full object-contain p-1 group-hover:scale-105 transition-transform duration-200"
                    />
                    <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-xs text-sky-300 font-bold">
                      <Eye className="w-4 h-4" />
                      <span>Ver & Salvar</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-1.5 pt-1">
                  <button
                    onClick={() => handleDownload(img.url, img.filename)}
                    disabled={isDownloading}
                    className="w-full py-2 px-3 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:bg-sky-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {isDownloading ? (
                      <>
                        <span className="animate-spin text-sm">⏳</span>
                        <span>Baixando...</span>
                      </>
                    ) : isSuccess ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-slate-950" />
                        <span>Baixado!</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        <span>Baixar Imagem</span>
                      </>
                    )}
                  </button>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => setViewerModal({
                        url: img.url,
                        filename: img.filename,
                        title: img.type,
                        dimensions: img.dimensions
                      })}
                      className="py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-[11px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      title="Abrir para salvar segurando o dedo"
                    >
                      <Eye className="w-3 h-3 text-sky-400" />
                      <span>Ver & Salvar</span>
                    </button>

                    <a
                      href={absUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-[11px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      title="Abrir arquivo direto em nova aba"
                    >
                      <ExternalLink className="w-3 h-3 text-amber-400" />
                      <span>Nova Aba</span>
                    </a>
                  </div>

                  <button
                    onClick={() => handleShare(img.url, img.filename, img.type)}
                    className="w-full py-1.5 px-2 rounded-lg bg-slate-850 hover:bg-slate-800 border border-slate-700 text-slate-300 font-medium text-[11px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  >
                    <Share2 className="w-3 h-3 text-emerald-400" />
                    <span>Compartilhar / Salvar na Galeria</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SEÇÃO 4: SIMULAÇÃO VISUAL DE ANÚNCIO (PREVIEW) */}
      <div className="p-4 rounded-2xl bg-slate-850 border border-slate-700/80 space-y-3.5 shadow-md">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h4 className="font-bold text-sm text-slate-100">
              4. Como Seu Anúncio Ficará na Tela dos Usuários
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Simulação de renderização nos 3 formatos principais da Universal App Campaign
            </p>
          </div>

          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setPreviewTab('play')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                previewTab === 'play'
                  ? 'bg-slate-800 text-sky-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Google Play
            </button>
            <button
              onClick={() => setPreviewTab('search')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                previewTab === 'search'
                  ? 'bg-slate-800 text-sky-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Pesquisa Google
            </button>
            <button
              onClick={() => setPreviewTab('youtube')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                previewTab === 'youtube'
                  ? 'bg-slate-800 text-sky-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              YouTube
            </button>
          </div>
        </div>

        {/* Mock Preview Cards */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
          {previewTab === 'play' && (
            <div className="max-w-md mx-auto bg-slate-900 border border-slate-700 rounded-2xl p-4 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                  Anúncio • Sugerido para você
                </span>
                <span className="text-xs text-slate-400">Google Play</span>
              </div>
              <div className="flex items-center gap-3">
                <img 
                  src="/icon-512.png" 
                  alt="Icon" 
                  className="w-14 h-14 rounded-2xl shadow-md border border-slate-700 bg-slate-950"
                />
                <div className="flex-1 min-w-0">
                  <h5 className="font-bold text-sm text-slate-100 truncate">
                    {currentPack.headlines[0].text}
                  </h5>
                  <p className="text-xs text-slate-400 truncate">ScienceBit • Clima</p>
                  <div className="flex items-center gap-1 text-[11px] text-amber-400 font-semibold mt-0.5">
                    <span>★ 4.8</span>
                    <span className="text-slate-500">• Grátis</span>
                  </div>
                </div>
                <button className="px-3.5 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md">
                  Instalar
                </button>
              </div>
              <p className="text-xs text-slate-300 border-t border-slate-800 pt-2 leading-relaxed">
                {currentPack.descriptions[0].text}
              </p>
            </div>
          )}

          {previewTab === 'search' && (
            <div className="max-w-md mx-auto bg-slate-900 border border-slate-700 rounded-2xl p-4 shadow-xl space-y-2">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <span className="font-bold text-slate-200">Patrocinado</span>
                <span>•</span>
                <span className="text-slate-400 font-mono text-[11px]">play.google.com/store/apps</span>
              </div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h5 className="font-bold text-sm text-sky-400 hover:underline cursor-pointer">
                    {currentPack.headlines[0].text} - {currentPack.headlines[1].text}
                  </h5>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    {currentPack.descriptions[0].text}
                  </p>
                </div>
                <img 
                  src="/icon-512.png" 
                  alt="App icon" 
                  className="w-10 h-10 rounded-xl border border-slate-700 shrink-0"
                />
              </div>
              <div className="pt-2 flex items-center gap-2">
                <button className="px-3 py-1 rounded-lg bg-sky-600 text-white font-bold text-xs">
                  Instalar App
                </button>
                <span className="text-[11px] text-emerald-400 font-medium">Classificação 4.8 ★★★★★</span>
              </div>
            </div>
          )}

          {previewTab === 'youtube' && (
            <div className="max-w-md mx-auto bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-xl">
              <img 
                src="/google-ads-landscape-1200x628.png" 
                alt="Banner" 
                className="w-full h-auto object-cover"
              />
              <div className="p-3.5 flex items-center justify-between gap-3 bg-slate-950">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img 
                    src="/icon-512.png" 
                    alt="Logo" 
                    className="w-9 h-9 rounded-xl border border-slate-700 shrink-0"
                  />
                  <div className="truncate">
                    <h6 className="font-bold text-xs text-slate-100 truncate">
                      {currentPack.headlines[0].text}
                    </h6>
                    <p className="text-[11px] text-slate-400 truncate">
                      {currentPack.descriptions[0].text}
                    </p>
                  </div>
                </div>
                <button className="px-3 py-1.5 rounded-lg bg-sky-500 text-slate-950 font-bold text-xs shrink-0">
                  Instalar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MODAL DE VISUALIZAÇÃO EM ALTA RESOLUÇÃO COM INSTRUÇÃO DE TOQUE LONGO */}
      {viewerModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* Header */}
            <div className="p-4 bg-slate-850 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="font-bold text-sm text-slate-100">{viewerModal.title}</span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700">
                  {viewerModal.dimensions}
                </span>
              </div>
              <button
                onClick={() => setViewerModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Android / Tablet instructions */}
            <div className="bg-amber-500/15 border-b border-amber-500/30 p-3 text-xs text-amber-200 flex items-center gap-2">
              <span className="text-base">👆</span>
              <span>
                <strong>No Celular / Tablet:</strong> Toque e segure o dedo sobre a imagem abaixo por 1 segundo e selecione <strong>"Fazer download da imagem"</strong> ou <strong>"Salvar imagem"</strong>.
              </span>
            </div>

            {/* High-res Image display */}
            <div className="p-4 bg-slate-950 flex-1 overflow-auto flex items-center justify-center min-h-[220px]">
              <img 
                src={viewerModal.url} 
                alt={viewerModal.title} 
                className="max-w-full max-h-[60vh] object-contain rounded-lg shadow-lg border border-slate-800 select-all"
              />
            </div>

            {/* Footer Buttons */}
            <div className="p-4 bg-slate-850 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDownload(viewerModal.url, viewerModal.filename)}
                  className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Baixar Arquivo</span>
                </button>

                <a
                  href={getAbsoluteFileUrl(viewerModal.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ExternalLink className="w-4 h-4 text-amber-400" />
                  <span>Abrir em Nova Aba</span>
                </a>

                <button
                  onClick={() => handleShare(viewerModal.url, viewerModal.filename, viewerModal.title)}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-emerald-400" />
                  <span>Compartilhar</span>
                </button>
              </div>

              <button
                onClick={() => setViewerModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
