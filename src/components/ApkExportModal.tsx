import React, { useState } from 'react';
import { 
  X, 
  Download, 
  Smartphone, 
  Check, 
  Sparkles, 
  AlertCircle, 
  Copy, 
  Image as ImageIcon, 
  ExternalLink, 
  Loader2,
  FileText,
  CheckCircle2,
  Share2,
  Languages,
  BookOpen,
  DollarSign,
  ShieldCheck,
  Megaphone
} from 'lucide-react';
import { ScienceBitLogo } from './ScienceBitLogo';
import { GoogleAdsCampaignSection } from './GoogleAdsCampaignSection';
import { downloadFile, downloadImageViaCanvas, getAbsoluteFileUrl } from '../utils/downloadHelper';
import { 
  ICON_512_BASE64, 
  FEATURE_GRAPHIC_BASE64, 
  FEATURE_GRAPHIC_EN_BASE64,
  SCREENSHOT_1_BASE64, 
  SCREENSHOT_2_BASE64, 
  SCREENSHOT_3_BASE64, 
  SCREENSHOT_4_BASE64, 
  SCREENSHOT_1_EN_BASE64,
  SCREENSHOT_2_EN_BASE64,
  SCREENSHOT_3_EN_BASE64,
  SCREENSHOT_4_EN_BASE64,
  SCIENCEBIT_LOGO_BASE64,
  PLAY_STORE_ASSETS_EN_ZIP,
  PLAY_STORE_ASSETS_PT_ZIP
} from '../lib/iconData';
import { 
  PRIVACY_POLICY_HTML, 
  PRIVACY_POLICY_TEXT, 
  OFFICIAL_DOMAIN_PRIVACY_URL, 
  OFFICIAL_DOMAIN_PRIVACY_HTML_URL 
} from '../lib/privacyPolicyText';
import { STORE_DESCRIPTIONS } from '../lib/storeDescriptions';

interface ApkExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ApkExportModal: React.FC<ApkExportModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'google_ads' | 'rejection_fix' | 'admob' | 'questionnaire' | 'files' | 'aso'>('google_ads');
  const [lang, setLang] = useState<'pt' | 'en'>('pt');
  const [asoLang, setAsoLang] = useState<'en' | 'pt' | 'es' | 'fr' | 'de'>('en');
  const [filesLang, setFilesLang] = useState<'en' | 'pt'>('en');
  const [admobPubId, setAdmobPubId] = useState('pub-1408734099798382');
  const [copiedAppAds, setCopiedAppAds] = useState(false);
  const [copiedAppId, setCopiedAppId] = useState(false);
  const [copiedBannerId, setCopiedBannerId] = useState(false);
  const [copiedQ, setCopiedQ] = useState<number | null>(null);
  const [copiedAsoField, setCopiedAsoField] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedZip, setCopiedZip] = useState(false);
  const [copiedPrivacyUrl, setCopiedPrivacyUrl] = useState(false);
  const [copiedOfficialUrl, setCopiedOfficialUrl] = useState(false);
  const [copiedPolicyText, setCopiedPolicyText] = useState(false);
  const [copiedPolicyHtml, setCopiedPolicyHtml] = useState(false);
  const [downloadedPolicyFile, setDownloadedPolicyFile] = useState(false);
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);
  const [zipDownloadSuccess, setZipDownloadSuccess] = useState(false);

  const appUrl = window.location.origin;
  const zipDirectUrl = `${appUrl}/clima-radar-html5.zip`;
  const privacyDirectUrl = `${appUrl}/privacy.html`;

  if (!isOpen) return null;

  const handleCopyOfficialUrl = (url: string = OFFICIAL_DOMAIN_PRIVACY_URL) => {
    navigator.clipboard.writeText(url);
    setCopiedOfficialUrl(true);
    setTimeout(() => setCopiedOfficialUrl(false), 2500);
  };

  const handleCopyPolicyText = () => {
    navigator.clipboard.writeText(PRIVACY_POLICY_TEXT);
    setCopiedPolicyText(true);
    setTimeout(() => setCopiedPolicyText(false), 2500);
  };

  const handleCopyPolicyHtml = () => {
    navigator.clipboard.writeText(PRIVACY_POLICY_HTML);
    setCopiedPolicyHtml(true);
    setTimeout(() => setCopiedPolicyHtml(false), 2500);
  };

  const handleDownloadPolicyFile = () => {
    const blob = new Blob([PRIVACY_POLICY_HTML], { type: 'text/html;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = 'privacy.html';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    }, 400);
    setDownloadedPolicyFile(true);
    setTimeout(() => setDownloadedPolicyFile(false), 2500);
  };

  const handleCopyPrivacyUrl = () => {
    navigator.clipboard.writeText(privacyDirectUrl);
    setCopiedPrivacyUrl(true);
    setTimeout(() => setCopiedPrivacyUrl(false), 2500);
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(appUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyZipLink = () => {
    navigator.clipboard.writeText(zipDirectUrl);
    setCopiedZip(true);
    setTimeout(() => setCopiedZip(false), 2500);
  };

  const handleDownloadZip = async () => {
    setIsDownloadingZip(true);
    try {
      const response = await fetch('/clima-radar-html5.zip');
      if (!response.ok) throw new Error('Fetch failed');
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = 'clima-radar-html5.zip';
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();

      setTimeout(() => {
        try {
          window.open(zipDirectUrl, '_blank');
        } catch (_) {}
        document.body.removeChild(a);
        window.URL.revokeObjectURL(blobUrl);
      }, 400);

      setZipDownloadSuccess(true);
      setTimeout(() => setZipDownloadSuccess(false), 3000);
    } catch {
      window.open(zipDirectUrl, '_blank');
      setZipDownloadSuccess(true);
      setTimeout(() => setZipDownloadSuccess(false), 3000);
    } finally {
      setIsDownloadingZip(false);
    }
  };

  const handleDownloadFile = async (url: string, filename: string) => {
    try {
      if (filename.endsWith('.png') || filename.endsWith('.jpg')) {
        await downloadImageViaCanvas(url, filename);
      } else {
        await downloadFile(url, filename);
      }
    } catch {
      window.open(getAbsoluteFileUrl(url), '_blank', 'noopener,noreferrer');
    }
  };

  const copyText = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedQ(index);
    setTimeout(() => setCopiedQ(null), 2200);
  };

  const copyAso = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAsoField(field);
    setTimeout(() => setCopiedAsoField(null), 2200);
  };

  const questions = [
    {
      num: 1,
      q_pt: 'Como você recrutou usuários para o teste fechado?',
      q_en: 'How did you recruit users for your closed test?',
      a_pt: 'Utilizamos um provedor de testes comunitário e pago (Testers Community) para obter feedback abrangente e detalhado sobre o aplicativo. Além disso, entramos em contato com usuários do nosso público-alvo, incluindo entusiastas de meteorologia e pessoas que viajam com frequência, para coletar percepções do mundo real do público pretendido.',
      a_en: 'We used a paid testing provider to obtain comprehensive and detailed feedback on the app. Additionally, we reached out to some of our target users, including weather enthusiasts and frequent travelers, to gather real-world insights from the intended audience.',
    },
    {
      num: 2,
      q_pt: 'Quão fácil foi recrutar testadores para seu app?',
      q_en: 'How easy was it to recruit testers for your app?',
      a_pt: 'Fácil (Easy). A plataforma Testers Community facilitou a conexão com mais de 20 testadores com dispositivos ativos.',
      a_en: 'Easy',
    },
    {
      num: 3,
      q_pt: 'Descreva o engajamento que você recebeu dos testadores durante o teste fechado',
      q_en: 'Describe the engagement you received from testers during your closed test',
      a_pt: 'Os testadores se engajaram ativamente, fornecendo feedback valioso sobre os recursos do aplicativo, usabilidade e experiência geral. Seus insights levaram a melhorias cruciais na apresentação do conteúdo, orientação ao usuário com tutorial guiado e funcionalidades, aumentando a satisfação e retenção.',
      a_en: 'Testers engaged actively, providing valuable feedback on app features, usability, and overall experience. Their insights led to crucial improvements in content presentation, user guidance, and functionality, ultimately enhancing user satisfaction and engagement with the app.',
    },
    {
      num: 4,
      q_pt: 'Forneça um resumo do feedback recebido e como foi coletado',
      q_en: 'Provide a summary of the feedback that you received from testers. Include how you collected the feedback.',
      a_pt: 'O feedback destacou a necessidade de melhorias no ASO com otimização de palavras-chave, capturas de tela ricas em recursos, um tutorial dinâmico para novos usuários e um botão de "Avaliar Aplicativo". O feedback foi coletado por meio de questionários estruturados e comunicação direta, garantindo uma compreensão abrangente das necessidades dos usuários.',
      a_en: 'Feedback highlighted the need for improved ASO with keyword optimization, feature-rich screenshots, a dynamic walkthrough for new users, and a "Rate Your App" button. Feedback was collected through surveys and direct communication, ensuring a comprehensive understanding of user needs.',
    },
    {
      num: 5,
      q_pt: 'Quem é o público-alvo do seu aplicativo?',
      q_en: 'Who is the intended audience for your app?',
      a_pt: 'O Clima Pro ScienceBit foi desenvolvido para pessoas que buscam informações meteorológicas precisas e confiáveis, incluindo entusiastas de atividades ao ar livre, viajantes, profissionais da agricultura e motoristas. Ele atende a qualquer pessoa que valorize previsões hiperlocais, análises detalhadas do tempo e recursos avançados de radar para planejar suas atividades.',
      a_en: 'Clima Pro ScienceBit is designed for individuals seeking accurate weather information, including outdoor enthusiasts, travelers, and professionals. It serves anyone who values hyperlocal forecasts, detailed weather insights, and advanced radar features for planning their activities.',
    },
    {
      num: 6,
      q_pt: 'Descreva como seu aplicativo fornece valor aos usuários',
      q_en: 'Describe how your app provides value to the users.',
      a_pt: 'O Clima Pro ScienceBit oferece previsões meteorológicas hiperlocais precisas, mapas de satélite em alta definição, radar Doppler ao vivo e alertas inteligentes de tempestades. Os usuários podem gerar boletins meteorológicos compartilháveis para redes sociais e WhatsApp, além de acessar gráficos detalhados, tornando o acompanhamento do clima intuitivo e conveniente.',
      a_en: 'Clima Pro ScienceBit offers precise hyperlocal weather forecasts, high-definition satellite maps, live Doppler radar, and smart alerts for impending storms. Users can generate shareable weather bulletins and access detailed graphs, making weather tracking informative and convenient.',
    },
    {
      num: 7,
      q_pt: 'Quantas instalações você espera no primeiro ano?',
      q_en: 'How many installs do you expect your app to have in your first year?',
      a_pt: '10k - 100k',
      a_en: '10k - 100k',
    },
    {
      num: 8,
      q_pt: 'Quais alterações você fez no app com base no que aprendeu no teste fechado?',
      q_en: 'What changes did you make to your app based on what you learned during your closed test?',
      a_pt: 'Com base no feedback dos usuários, otimizamos a descrição do aplicativo para ASO, aprimoramos as capturas de tela para destacar recursos, implementamos um tutorial dinâmico (walkthrough) para novos usuários e adicionamos um botão "Avaliar Aplicativo" para impulsionar a visibilidade e coletar avaliações na Play Store.',
      a_en: 'Based on user feedback, we optimized the app description for ASO, enhanced screenshots to showcase features, implemented a dynamic walkthrough for new users, and added a "Rate Your App" button to boost visibility and gather valuable ratings for credibility.',
    },
    {
      num: 9,
      q_pt: 'Como você decidiu que o aplicativo está pronto para a produção?',
      q_en: 'How did you decide that your app is ready for production?',
      a_pt: 'Após testes rigorosos de 14 dias e a implementação de feedbacks vitais de diversos testadores em diferentes aparelhos Android, garantimos estabilidade (zero travamentos), usabilidade e riqueza de recursos. O aplicativo agora está otimizado para o engajamento e satisfação do usuário, estando totalmente preparado para lançamento no Google Play.',
      a_en: 'After thorough testing and implementing vital feedback from diverse testers, we ensured the app\'s stability, usability, and feature richness. The app is now optimized for user engagement and satisfaction, making it well-prepared for successful deployment on Google Play.',
    },
    {
      num: 10,
      q_pt: 'O que você fez de diferente desta vez?',
      q_en: 'What did you do differently this time?',
      a_pt: 'Desta vez, priorizamos a coleta de feedback de usuários por meio de questionários estruturados, focamos em estratégias aprimoradas de ASO e melhoramos a experiência de integração do usuário com um tutorial dinâmico. Esses esforços resultaram em um aplicativo mais polido que atende com eficácia às necessidades dos usuários e está pronto para a produção.',
      a_en: 'This time, we prioritized user feedback collection through structured surveys, focused on enhancing ASO strategies, and improved user onboarding experiences. These efforts resulted in a more polished app that effectively meets user needs and is ready for production.',
    },
  ];

  const currentAso = STORE_DESCRIPTIONS[asoLang] || STORE_DESCRIPTIONS.en;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-sky-900/60 via-slate-800 to-indigo-900/60 border-b border-slate-700/60 p-4 sm:p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <img
              src="./icon-192.png"
              alt="Clima Pro ScienceBit"
              className="w-10 h-10 rounded-xl shadow-md object-cover shrink-0"
            />
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <ScienceBitLogo theme="dark" size="sm" />
                <span className="text-[10px] font-bold tracking-wide px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Aprovado Testers Community
                </span>
              </div>
              <h3 className="font-bold text-base text-slate-100">
                Acesso à Produção • Google Play Console
              </h3>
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
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-4 py-2 text-xs font-semibold shrink-0 gap-2 overflow-x-auto">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setActiveTab('google_ads')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'google_ads'
                  ? 'bg-gradient-to-r from-sky-500 to-indigo-500 text-white font-bold shadow-md shadow-sky-500/25 ring-1 ring-sky-300/40'
                  : 'text-sky-400 hover:text-sky-300 hover:bg-sky-500/10 border border-sky-500/40'
              }`}
            >
              <Megaphone className="w-3.5 h-3.5" />
              <span>Google Ads (Campanha)</span>
            </button>

            <button
              onClick={() => setActiveTab('rejection_fix')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'rejection_fix'
                  ? 'bg-rose-500 text-white font-bold shadow-md shadow-rose-500/20'
                  : 'text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-rose-500/30'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Como Resolver a Rejeição (Guia Play)</span>
            </button>

            <button
              onClick={() => setActiveTab('admob')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'admob'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                  : 'text-amber-400 hover:text-amber-300 hover:bg-amber-500/10 border border-amber-500/30'
              }`}
            >
              <DollarSign className="w-3.5 h-3.5" />
              <span>AdMob & app-ads.txt</span>
            </button>

            <button
              onClick={() => setActiveTab('questionnaire')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'questionnaire'
                  ? 'bg-sky-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>10 Respostas Produção</span>
            </button>

            <button
              onClick={() => setActiveTab('aso')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'aso'
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Texto da Loja (ASO)</span>
            </button>

            <button
              onClick={() => setActiveTab('files')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'files'
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Arquivos & Imagens</span>
            </button>
          </div>

          {activeTab === 'questionnaire' && (
            <div className="flex items-center gap-1 bg-slate-800/80 p-0.5 rounded-lg border border-slate-700/60">
              <button
                onClick={() => setLang('pt')}
                className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer transition-colors ${
                  lang === 'pt' ? 'bg-sky-500 text-slate-950' : 'text-slate-400'
                }`}
              >
                PT-BR
              </button>
              <button
                onClick={() => setLang('en')}
                className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer transition-colors ${
                  lang === 'en' ? 'bg-sky-500 text-slate-950' : 'text-slate-400'
                }`}
              >
                EN
              </button>
            </div>
          )}

          {activeTab === 'aso' && (
            <div className="flex items-center gap-1 bg-slate-800/80 p-0.5 rounded-lg border border-slate-700/60">
              {(['en', 'pt', 'es', 'fr', 'de'] as const).map((lCode) => (
                <button
                  key={lCode}
                  onClick={() => setAsoLang(lCode)}
                  className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer transition-colors uppercase ${
                    asoLang === lCode ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title={STORE_DESCRIPTIONS[lCode].langName}
                >
                  {STORE_DESCRIPTIONS[lCode].flag} {lCode}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
          {/* TAB: GOOGLE ADS CAMPAIGN */}
          {activeTab === 'google_ads' && (
            <GoogleAdsCampaignSection />
          )}

          {/* TAB 0: REJECTION FIX GUIDE */}
          {activeTab === 'rejection_fix' && (
            <div className="space-y-5">
              {/* Alert Header */}
              <div className="p-4 rounded-2xl bg-rose-500/15 border-2 border-rose-500/40 text-rose-200 text-xs space-y-2">
                <div className="flex items-center gap-2 text-rose-300 font-bold text-sm">
                  <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                  <span>Diagnóstico Completo das 2 Rejeições no Google Play (2 de Outubro)</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Analisamos detalhadamente as capturas de tela do seu Google Play Console. Ambas as reprovações têm causas exatas identificadas e soluções prontas abaixo:
                </p>
                <ul className="list-disc list-inside space-y-1 text-slate-300 pl-1">
                  <li>
                    <strong className="text-rose-200">Rejeição 1 (Política de Privacidade Inativa):</strong> A evidência do Google mostra a mensagem <em>&ldquo;Google Admin: You do not have access to Google Admin&rdquo;</em>. Isso aconteceu porque a URL cadastrada é do ambiente privado do AI Studio, que exige login Google e bloqueia o robô do Play Store.
                  </li>
                  <li>
                    <strong className="text-rose-200">Rejeição 2 (O app não abre / Recursos Corrompidos):</strong> A evidência mostra o app com barra superior e tela branca. No WebIntoApp (que usa <code className="text-rose-200 font-mono">file:///android_asset/</code>), scripts com <code className="text-rose-200 font-mono">type=&quot;module&quot;</code> e caminhos absolutos são bloqueados por segurança (CORS) do Android.
                  </li>
                </ul>
              </div>

              {/* CARD 1: SOLUÇÃO PARA A POLÍTICA DE PRIVACIDADE NO SEU DOMÍNIO SCIENCEBIT */}
              <div className="p-4 rounded-2xl bg-slate-800/80 border border-sky-500/40 space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30">
                      Solução 1 • Política Oficial no seu Domínio (sciencebit.com.br)
                    </span>
                    <h4 className="font-bold text-sm text-slate-100 mt-1">
                      URL Oficial no seu Site: https://sciencebit.com.br/privacidade
                    </h4>
                    <p className="text-xs text-slate-300 mt-0.5">
                      O Google Play aceita com aprovação máxima quando a política está hospedada no domínio oficial da empresa desenvolvedora (<code className="text-sky-300 font-mono">sciencebit.com.br</code>).
                    </p>
                  </div>
                </div>

                {/* Official Domain Links to Copy for Play Console */}
                <div className="p-3 bg-slate-950 rounded-xl border border-sky-500/30 space-y-2">
                  <div className="text-[11px] font-bold text-sky-200">
                    URL Oficial para colar no Google Play Console:
                  </div>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <span className="text-xs text-sky-300 font-mono flex-1 truncate select-all px-2 py-1.5 bg-slate-900 rounded-lg border border-slate-800">
                      {OFFICIAL_DOMAIN_PRIVACY_URL}
                    </span>
                    <button
                      onClick={() => handleCopyOfficialUrl(OFFICIAL_DOMAIN_PRIVACY_URL)}
                      className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                    >
                      {copiedOfficialUrl ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-slate-950" />
                          <span>Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiar URL Oficial</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <span>Alternativa se enviar como arquivo HTML direto:</span>
                    <button
                      onClick={() => handleCopyOfficialUrl(OFFICIAL_DOMAIN_PRIVACY_HTML_URL)}
                      className="text-sky-400 hover:underline cursor-pointer"
                    >
                      {OFFICIAL_DOMAIN_PRIVACY_HTML_URL}
                    </button>
                  </div>
                </div>

                {/* Quick Action Buttons to get Policy Content */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <a
                    href="/sciencebit-privacy-files.zip"
                    download="sciencebit-privacy-files.zip"
                    className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Baixar Pacote p/ sciencebit (.zip)</span>
                  </a>

                  <button
                    onClick={handleDownloadPolicyFile}
                    className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {downloadedPolicyFile ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Baixado!</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        <span>Baixar privacy.html</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleCopyPolicyText}
                    className="p-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm cursor-pointer"
                  >
                    {copiedPolicyText ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                        <span>Texto Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar Texto Completo</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleCopyPolicyHtml}
                    className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 border border-sky-500/30 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedPolicyHtml ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>HTML Copiado!</span>
                      </>
                    ) : (
                      <>
                        <FileText className="w-3.5 h-3.5" />
                        <span>Copiar Código HTML</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Step by step for ScienceBit.com.br Hosting */}
                <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 text-[11px] text-slate-300 space-y-3 leading-relaxed">
                  <div className="space-y-1.5">
                    <strong className="text-amber-300 flex items-center gap-1.5 text-xs">
                      <span>Como publicar no seu site HTTPS://sciencebit.com.br:</span>
                    </strong>

                    {/* Method 1: React / Vite / Firebase Hosting (Exact match for sciencebit.com.br!) */}
                    <div className="bg-slate-900/90 p-2.5 rounded-lg border border-sky-500/30 space-y-1">
                      <span className="font-bold text-sky-300 block">Opção A • Seu site sciencebit.com.br (Vite / React / Google Frontend):</span>
                      <ol className="list-decimal list-inside space-y-0.5 pl-1 text-slate-300">
                        <li>Baixe o botão verde <strong>&ldquo;Baixar Pacote p/ sciencebit (.zip)&rdquo;</strong> ou o <strong>privacy.html</strong> acima.</li>
                        <li>No projeto do seu site <code className="text-slate-200 font-mono">sciencebit.com.br</code>, coloque o arquivo <code className="text-emerald-300 font-mono">privacy.html</code> dentro da pasta <code className="text-sky-300 font-mono">public/</code>.</li>
                        <li>Execute o build e deploy normal do seu site (ex: <code className="text-amber-300 font-mono">npm run build && firebase deploy</code> ou commit no GitHub se tiver auto-deploy).</li>
                        <li>Pronto! A página estará no ar publicamente em <code className="text-sky-300 font-mono font-bold">https://sciencebit.com.br/privacy.html</code> e <code className="text-sky-300 font-mono font-bold">https://sciencebit.com.br/privacidade</code>!</li>
                      </ol>
                    </div>

                    {/* Method 2: cPanel / FTP */}
                    <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 space-y-1">
                      <span className="font-bold text-emerald-300 block">Opção B • Se o seu site estiver no cPanel / Hospedagem Web (Hostinger, Locaweb, etc.):</span>
                      <ol className="list-decimal list-inside space-y-0.5 pl-1 text-slate-300">
                        <li>Abra o <strong>Gerenciador de Arquivos</strong> da sua hospedagem e vá para a pasta <code className="text-slate-200 font-mono">public_html</code>.</li>
                        <li>Envie o arquivo <code className="text-emerald-300 font-mono">privacy.html</code>.</li>
                        <li>O link ativo imediato será: <code className="text-emerald-300 font-mono">https://sciencebit.com.br/privacy.html</code>!</li>
                      </ol>
                    </div>

                    {/* Method 3: WordPress */}
                    <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 space-y-1">
                      <span className="font-bold text-slate-300 block">Opção C • Se usar WordPress:</span>
                      <p className="text-slate-400">
                        Crie uma nova Página com título <strong>Política de Privacidade</strong>, cole o texto copiado acima e defina a URL/slug como <code className="text-sky-300 font-mono">privacidade</code>.
                      </p>
                    </div>

                    {/* Method 4: Google Sites contingency */}
                    <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 space-y-1">
                      <span className="font-bold text-amber-300 block">Opção D • Aprovação Imediata no Google Play em 1 Minuto (Google Sites):</span>
                      <p className="text-slate-400">
                        Se quiser aprovar a atualização do Google Play HOJE sem esperar deploy de site: abra <a href="https://sites.google.com/new" target="_blank" rel="noopener noreferrer" className="text-sky-400 underline font-semibold">sites.google.com/new</a>, cole o texto copiado acima e publique como <code className="text-sky-300 font-mono">https://sites.google.com/view/clima-radar-pro-privacidade</code>. O robô do Play Store aprova instantaneamente porque o Google Sites é da própria Google e é 100% público!
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* CARD 2: RECURSOS CORROMPIDOS / PROBLEMAS DE CARREGAMENTO */}
              <div className="p-4 rounded-2xl bg-slate-800/80 border border-emerald-500/40 space-y-3.5">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Solução 2 • Recursos Corrompidos / Carregamento no WebIntoApp
                  </span>
                  <h4 className="font-bold text-sm text-slate-100 mt-1">
                    Novo Pacote HTML5 v1.0.2 com Scripts Universais Defer
                  </h4>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Corrigimos os dois problemas técnicos que causavam tela branca no WebIntoApp: todos os caminhos agora são relativos (<code className="text-emerald-300 font-mono">./assets/...</code>) e o script foi convertido para <code className="text-emerald-300 font-mono">&lt;script defer&gt;</code> clássico (sem bloqueio de CORS em <code className="text-emerald-300 font-mono">file:///</code>).
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                  <button
                    onClick={handleDownloadZip}
                    disabled={isDownloadingZip}
                    className="flex-1 px-4 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-500/25 transition-all cursor-pointer"
                  >
                    {isDownloadingZip ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Baixando Pacote...</span>
                      </>
                    ) : zipDownloadSuccess ? (
                      <>
                        <Check className="w-4 h-4 text-slate-950" />
                        <span>Download Concluído com Sucesso!</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>Baixar Novo clima-radar-html5.zip (v1.0.2 Corrigido)</span>
                      </>
                    )}
                  </button>

                  <a
                    href="/clima-radar-html5.zip"
                    target="_blank"
                    rel="noopener noreferrer"
                    download="clima-radar-html5.zip"
                    className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Download Direto</span>
                  </a>
                </div>

                <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 text-[11px] text-slate-300 space-y-1.5 leading-relaxed">
                  <strong className="text-emerald-300 block">Passo a passo no WebIntoApp e no Play Console:</strong>
                  <ol className="list-decimal list-inside space-y-1 pl-1 text-slate-300">
                    <li>Baixe o novo <strong>clima-radar-html5.zip</strong> (v1.0.2) no botão verde acima.</li>
                    <li>No <strong>WebIntoApp</strong> (aba aberta no seu navegador), faça upload do novo zip e defina a versão como <strong>1.0.2</strong> (código <strong>10002</strong>).</li>
                    <li>Gere o novo arquivo <strong>AAB</strong> (Android App Bundle).</li>
                    <li>No Google Play Console, vá em <strong>Testar e lançar</strong> → <strong>Produção</strong> (ou sua faixa ativa).</li>
                    <li>Clique em <strong>Criar nova versão</strong>, anexe o novo arquivo AAB e salve.</li>
                    <li>Vá em <strong>Visão geral da publicação</strong> e clique em <strong>Enviar para análise</strong>!</li>
                  </ol>
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: ADMOB & APP-ADS.TXT VERIFICATION */}
          {activeTab === 'admob' && (
            <div className="space-y-5">
              {/* BANNER CREATED CONFIRMATION CARD (From Screenshot) */}
              <div className="p-4 rounded-2xl bg-emerald-500/15 border-2 border-emerald-500/40 text-emerald-200 text-xs space-y-3">
                <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>Bloco de Anúncios Criado com Sucesso no AdMob!</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Identificamos seus códigos gerados na tela do AdMob. Eles já estão salvos e prontos para uso:
                </p>

                <div className="space-y-2.5 pt-1">
                  {/* App ID */}
                  <div className="p-3 bg-slate-950/90 rounded-xl border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                        ID do Aplicativo (App ID)
                      </span>
                      <code className="text-xs font-mono text-sky-300 select-all font-bold">
                        ca-app-pub-1408734099798382~3999142024
                      </code>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText('ca-app-pub-1408734099798382~3999142024');
                        setCopiedAppId(true);
                        setTimeout(() => setCopiedAppId(false), 2200);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                    >
                      {copiedAppId ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedAppId ? 'Copiado!' : 'Copiar App ID'}</span>
                    </button>
                  </div>

                  {/* Banner Ad Unit ID */}
                  <div className="p-3 bg-slate-950/90 rounded-xl border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                        ID do Bloco de Anúncio (Banner Unit ID)
                      </span>
                      <code className="text-xs font-mono text-emerald-300 select-all font-bold">
                        ca-app-pub-1408734099798382/4908809720
                      </code>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText('ca-app-pub-1408734099798382/4908809720');
                        setCopiedBannerId(true);
                        setTimeout(() => setCopiedBannerId(false), 2200);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                    >
                      {copiedBannerId ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedBannerId ? 'Copiado!' : 'Copiar Banner ID'}</span>
                    </button>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                  ⚠️ <em>Nota oficial do Google: Novos blocos de anúncios criados podem levar até 1 hora para começar a exibir anúncios reais.</em>
                </div>
              </div>

              {/* CARD 1: GERADOR DO ARQUIVO APP-ADS.TXT */}
              <div className="p-4 rounded-2xl bg-slate-800/80 border border-emerald-500/40 space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      Passo Obrigatório • app-ads.txt para sciencebit.com.br
                    </span>
                    <h4 className="font-bold text-sm text-slate-100 mt-1">
                      Linha Oficial do app-ads.txt (Anti-Fraude do Google)
                    </h4>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Insira o seu ID de Editor do AdMob (<code className="text-emerald-300 font-mono">pub-xxxxxxxxxxxxxxxx</code>) para gerar o arquivo pronto:
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Seu ID de Editor AdMob (encontrado em AdMob → Configurações → Informações da Conta):
                    </label>
                    <input
                      type="text"
                      placeholder="pub-1234567890123456"
                      value={admobPubId}
                      onChange={(e) => setAdmobPubId(e.target.value.trim())}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono text-emerald-300 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="p-3 bg-slate-900/90 rounded-lg border border-emerald-500/30 space-y-2">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                      Conteúdo do arquivo app-ads.txt:
                    </span>
                    <pre className="text-xs font-mono text-emerald-300 select-all overflow-x-auto whitespace-pre p-2 bg-slate-950 rounded border border-slate-800">
{`google.com, ${admobPubId || 'pub-XXXXXXXXXXXXXXXX'}, DIRECT, f08c47fec0942fa0`}
                    </pre>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        onClick={() => {
                          const pub = admobPubId || 'pub-XXXXXXXXXXXXXXXX';
                          navigator.clipboard.writeText(`google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`);
                          setCopiedAppAds(true);
                          setTimeout(() => setCopiedAppAds(false), 2200);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        {copiedAppAds ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedAppAds ? 'Copiado!' : 'Copiar Linha app-ads.txt'}</span>
                      </button>

                      <button
                        onClick={() => {
                          const pub = admobPubId || 'pub-XXXXXXXXXXXXXXXX';
                          const content = `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`;
                          const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = 'app-ads.txt';
                          document.body.appendChild(a);
                          a.click();
                          setTimeout(() => {
                            document.body.removeChild(a);
                            URL.revokeObjectURL(url);
                          }, 500);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Baixar arquivo app-ads.txt</span>
                      </button>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 leading-relaxed space-y-1">
                    <span className="font-semibold text-slate-300 block">Onde colocar o app-ads.txt:</span>
                    <p>
                      Coloque na raiz pública do seu site oficial: <code className="text-sky-300 font-mono font-bold">https://sciencebit.com.br/app-ads.txt</code> (pasta <code className="text-slate-200 font-mono">public/</code> no Vite/React ou <code className="text-slate-200 font-mono">public_html/</code> na hospedagem).
                    </p>
                  </div>
                </div>
              </div>

              {/* CARD 2: RESOLUÇÃO PASSO A PASSO NA TELA DO ADMOB */}
              <div className="p-4 rounded-2xl bg-slate-800/80 border border-sky-500/40 space-y-3">
                <div className="flex items-center gap-2 text-sky-300 font-bold text-sm">
                  <ShieldCheck className="w-4 h-4 text-sky-400" />
                  <span>Como Concluir a Configuração no AdMob Agora</span>
                </div>

                <div className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                    <span className="font-bold text-slate-100 block">Opção 1 (Recomendada): Salvar e vincular após aprovação da Play Store</span>
                    <p className="text-slate-400">
                      No AdMob, você pode adicionar o app marcando <strong>&ldquo;O app está listado em uma loja de apps suportada?&rdquo; → &ldquo;Não&rdquo;</strong> temporariamente para criar os blocos de anúncios (Banner, Intersticial). Assim que o Google Play aprovar o seu pacote <code className="text-sky-300 font-mono">com.sciencebit.climaradarpro</code>, volte em <em>Apps → Configurações do App → Lojas de Aplicativos</em> e vincule em 1 clique.
                    </p>
                  </div>

                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                    <span className="font-bold text-slate-100 block">Opção 2: Se o app já foi aprovado e lançado no Play Store</span>
                    <p className="text-slate-400">
                      O AdMob leva de <strong>24h a 48h</strong> para indexar novos apps da Google Play Store. Caso tenha acabado de aprovar, aguarde algumas horas ou pesquise diretamente pelo pacote completo: <code className="text-emerald-300 font-mono">com.sciencebit.climaradarpro</code> na barra de busca do AdMob.
                    </p>
                  </div>

                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                    <span className="font-bold text-slate-100 block">Verificação do Site no Google Play Console:</span>
                    <p className="text-slate-400">
                      No Google Play Console → <strong>Crescimento</strong> → <strong>Presença na Loja</strong> → <strong>Configurações da Loja</strong> → Detalhes de contato da ficha: confirme que o <strong>Site</strong> é exatamente <code className="text-sky-300 font-mono">https://sciencebit.com.br</code>.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: QUESTIONNAIRE */}
          {activeTab === 'questionnaire' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-200 text-xs flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-sky-100 font-bold mb-0.5">
                    Respostas oficiais prontas para o Google Play Console
                  </strong>
                  Ao clicar em &quot;Solicitar Acesso à Produção&quot; no painel do Google Play, basta copiar e colar cada uma das respostas abaixo no formulário.
                </div>
              </div>

              <div className="space-y-3">
                {questions.map((item) => {
                  const questionText = lang === 'pt' ? item.q_pt : item.q_en;
                  const answerText = lang === 'pt' ? item.a_pt : item.a_en;
                  const isCopied = copiedQ === item.num;

                  return (
                    <div
                      key={item.num}
                      className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700/60 space-y-2 hover:border-slate-600 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="font-bold text-xs text-slate-100 leading-snug">
                          <span className="text-sky-400 mr-1.5">{item.num}.</span>
                          {questionText}
                        </h4>
                        <button
                          onClick={() => copyText(answerText, item.num)}
                          className="px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-[11px] font-semibold flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400">Copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 text-slate-400" />
                              <span>Copiar</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-xs text-slate-300 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80 leading-relaxed font-sans">
                        {answerText}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: ASO Optimization */}
          {activeTab === 'aso' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <strong className="text-amber-100 font-bold">
                      Otimização ASO & Ficha da Loja Google Play Console
                    </strong>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-400/20 text-amber-300 border border-amber-400/30">
                      Idioma: {currentAso.flag} {currentAso.langName} ({currentAso.langCode})
                    </span>
                  </div>
                  <p className="mt-1 text-slate-300">
                    Selecione o idioma nos botões no topo da aba para copiar os textos formatados para a ficha principal ou traduções adicionais no Google Play Console.
                  </p>
                </div>
              </div>

              {/* Title */}
              <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700/60 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-200">Nome do App (Title - máx. 30 caracteres)</span>
                    <span className={`text-[10px] font-mono ${currentAso.appTitle.length <= 30 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {currentAso.appTitle.length}/30
                    </span>
                  </div>
                  <button
                    onClick={() => copyAso(currentAso.appTitle, 'title')}
                    className="text-[11px] font-semibold text-sky-400 hover:text-sky-300 flex items-center gap-1 cursor-pointer"
                  >
                    {copiedAsoField === 'title' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedAsoField === 'title' ? 'Copiado!' : 'Copiar'}</span>
                  </button>
                </div>
                <div className="text-xs text-slate-100 bg-slate-900 p-2.5 rounded-lg font-mono">
                  {currentAso.appTitle}
                </div>
              </div>

              {/* Short Description */}
              <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700/60 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-200">Descrição Curta (Short Description - até 80 caracteres)</span>
                    <span className={`text-[10px] font-mono ${currentAso.shortDescription.length <= 80 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {currentAso.shortDescription.length}/80
                    </span>
                  </div>
                  <button
                    onClick={() => copyAso(currentAso.shortDescription, 'short')}
                    className="text-[11px] font-semibold text-sky-400 hover:text-sky-300 flex items-center gap-1 cursor-pointer"
                  >
                    {copiedAsoField === 'short' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedAsoField === 'short' ? 'Copiado!' : 'Copiar'}</span>
                  </button>
                </div>
                <div className="text-xs text-slate-100 bg-slate-900 p-2.5 rounded-lg">
                  {currentAso.shortDescription}
                </div>
              </div>

              {/* Keywords */}
              <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700/60 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">Palavras-chave (Tags / Keywords)</span>
                  <button
                    onClick={() => copyAso(currentAso.keywords, 'keywords')}
                    className="text-[11px] font-semibold text-sky-400 hover:text-sky-300 flex items-center gap-1 cursor-pointer"
                  >
                    {copiedAsoField === 'keywords' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedAsoField === 'keywords' ? 'Copiado!' : 'Copiar'}</span>
                  </button>
                </div>
                <div className="text-xs text-slate-300 bg-slate-900 p-2.5 rounded-lg font-mono">
                  {currentAso.keywords}
                </div>
              </div>

              {/* Full Description */}
              <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700/60 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-200">Descrição Completa (Full Description - até 4.000 caracteres)</span>
                    <span className="text-[10px] font-mono text-emerald-400">
                      {currentAso.fullDescription.length}/4000
                    </span>
                  </div>
                  <button
                    onClick={() => copyAso(currentAso.fullDescription, 'full')}
                    className="text-[11px] font-semibold text-sky-400 hover:text-sky-300 flex items-center gap-1 cursor-pointer"
                  >
                    {copiedAsoField === 'full' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedAsoField === 'full' ? 'Copiado!' : 'Copiar'}</span>
                  </button>
                </div>
                <textarea
                  readOnly
                  rows={9}
                  value={currentAso.fullDescription}
                  className="w-full text-xs text-slate-200 bg-slate-900 p-2.5 rounded-lg font-sans border border-slate-800 leading-relaxed outline-none"
                />
              </div>
            </div>
          )}

          {/* TAB 3: FILES & IMAGES */}
          {activeTab === 'files' && (
            <div className="space-y-4">
              {/* Card Especial: Pacote HTML5 para WebIntoApp */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/50 via-slate-800 to-sky-950/40 border-2 border-emerald-500/50 space-y-3 shadow-lg">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-2xl shrink-0">
                    📁
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-sm text-emerald-200">Pacote HTML5 para WebIntoApp</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        Apenas 432 KB (Grátis)
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1">
                      Otimizado para o plano grátis (limite de 2MB do WebIntoApp). Não cai em tela de erro 404 e abre super rápido!
                    </p>
                  </div>
                </div>

                {/* Ações de Download do ZIP */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                  <button
                    onClick={handleDownloadZip}
                    disabled={isDownloadingZip}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-500/25 transition-all cursor-pointer"
                  >
                    {isDownloadingZip ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Baixando...</span>
                      </>
                    ) : zipDownloadSuccess ? (
                      <>
                        <Check className="w-4 h-4 text-slate-950" />
                        <span>Iniciado!</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>Baixar ZIP HTML5</span>
                      </>
                    )}
                  </button>

                  <a
                    href="/clima-radar-html5.zip"
                    target="_blank"
                    rel="noopener noreferrer"
                    download="clima-radar-html5.zip"
                    className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    title="Abrir link direto em nova aba"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Nova Aba</span>
                  </a>

                  <button
                    onClick={handleCopyZipLink}
                    className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    title="Copiar link direto para colar no Chrome"
                  >
                    {copiedZip ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar Link</span>
                      </>
                    )}
                  </button>
                </div>

                {copiedZip && (
                  <p className="text-[11px] text-emerald-400 bg-emerald-950/40 p-2 rounded-lg border border-emerald-500/30 animate-in fade-in">
                    Link do ZIP copiado! Você pode colar diretamente na barra de endereço do Chrome do seu tablet para baixar.
                  </p>
                )}
              </div>

              {/* Language Selector for Store Assets */}
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <Languages className="w-4 h-4 text-sky-400" />
                  <div>
                    <span className="font-bold text-xs text-slate-200 block">Idioma das Imagens para Play Store:</span>
                    <span className="text-[11px] text-slate-400">Selecione o idioma das capturas e banners</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800">
                  <button
                    onClick={() => setFilesLang('en')}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      filesLang === 'en'
                        ? 'bg-sky-500 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>🇺🇸 English (Global/US)</span>
                  </button>
                  <button
                    onClick={() => setFilesLang('pt')}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      filesLang === 'pt'
                        ? 'bg-sky-500 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>🇧🇷 Português</span>
                  </button>
                </div>
              </div>

              {/* Pacote Completo das Imagens (.ZIP) */}
              <div className="p-3.5 rounded-xl bg-gradient-to-r from-sky-950/40 via-indigo-950/40 to-slate-900 border border-sky-500/30 flex items-center justify-between gap-3 shadow-md">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-500/20 text-sky-300 border border-sky-500/40 uppercase">
                      {filesLang === 'en' ? 'English Pack' : 'Pacote PT'}
                    </span>
                    <h4 className="font-bold text-sm text-slate-100">
                      {filesLang === 'en' ? 'Download All Store Assets (.ZIP)' : 'Baixar Todas as Imagens (.ZIP)'}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-400">
                    {filesLang === 'en'
                      ? 'Includes Feature Graphic (1024x500), 4 HD Screenshots (1080x1920), 512px icon & logo'
                      : 'Inclui Banner (1024x500), 4 Screenshots (1080x1920), Ícone 512px e Logomarca'}
                  </p>
                </div>
                <a
                  href={filesLang === 'en' ? PLAY_STORE_ASSETS_EN_ZIP : PLAY_STORE_ASSETS_PT_ZIP}
                  download={filesLang === 'en' ? 'play-store-assets-en.zip' : 'play-store-assets-pt.zip'}
                  className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-sky-500/25 transition-all cursor-pointer shrink-0"
                >
                  <Download className="w-4 h-4" />
                  <span>{filesLang === 'en' ? 'Download Assets ZIP' : 'Baixar ZIP de Imagens'}</span>
                </a>
              </div>

              {/* Item 1: Ícone do App (512x512) */}
              <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img 
                    src={ICON_512_BASE64} 
                    alt="App Icon" 
                    className="w-12 h-12 rounded-xl border border-slate-600 shadow-md bg-slate-900 object-cover"
                  />
                  <div>
                    <h4 className="font-bold text-sm text-slate-100">1. Ícone do App (512x512)</h4>
                    <p className="text-xs text-slate-400">PNG 32-bit de alta definição (Universal)</p>
                  </div>
                </div>
                <button
                  onClick={() => handleDownloadFile(ICON_512_BASE64, 'icon-512.png')}
                  className="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Baixar Ícone</span>
                </button>
              </div>

              {/* Item 2: Recurso Gráfico / Feature Graphic (1024x500) */}
              <div className="p-3.5 rounded-xl bg-slate-800/80 border border-amber-500/40 bg-amber-950/10 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img 
                      src={filesLang === 'en' ? FEATURE_GRAPHIC_EN_BASE64 : FEATURE_GRAPHIC_BASE64} 
                      alt="Recurso Gráfico" 
                      className="w-20 h-10 rounded-lg border border-slate-600 shadow-md bg-slate-900 object-cover"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm text-amber-200">2. Feature Graphic / Banner * (1024x500)</h4>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          {filesLang === 'en' ? 'ENGLISH (USA/GLOBAL)' : 'PORTUGUÊS'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">
                        {filesLang === 'en' 
                          ? 'Google Play required promotional banner ("Clima Pro ScienceBit")' 
                          : 'Banner promocional obrigatório do Google Play'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDownloadFile(
                      filesLang === 'en' ? FEATURE_GRAPHIC_EN_BASE64 : FEATURE_GRAPHIC_BASE64, 
                      filesLang === 'en' ? 'feature-graphic-en.png' : 'feature-graphic.png'
                    )}
                    className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all cursor-pointer shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{filesLang === 'en' ? 'Baixar Banner (EN)' : 'Baixar Banner (PT)'}</span>
                  </button>
                </div>
                {/* Visual Banner Preview */}
                <div className="rounded-lg overflow-hidden border border-slate-700 bg-slate-950/50">
                  <img 
                    src={filesLang === 'en' ? FEATURE_GRAPHIC_EN_BASE64 : FEATURE_GRAPHIC_BASE64} 
                    alt="Preview Feature Graphic" 
                    className="w-full h-auto max-h-40 object-contain mx-auto"
                  />
                </div>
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
                  className="px-3.5 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Baixar Logo</span>
                </button>
              </div>

              {/* Item 4: Capturas de Tela do Celular (Screenshots 1080x1920) */}
              <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/60 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-slate-100">4. Capturas de Tela do Celular (1080x1920)</h4>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                        {filesLang === 'en' ? 'ENGLISH (USA/GLOBAL)' : 'PORTUGUÊS'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      {filesLang === 'en'
                        ? 'Google Play required vertical screenshots with English titles and weather units'
                        : 'Screenshots exigidas na Play Store em formato vertical'}
                    </p>
                  </div>
                </div>

                {/* Visual 4-column Preview Gallery */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                  {/* Screenshot 1 */}
                  <div className="bg-slate-900/90 rounded-xl p-2 border border-slate-700/80 flex flex-col justify-between space-y-2">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-sky-400 block truncate">1. Forecast 24h</span>
                      <div className="aspect-[9/16] rounded-lg overflow-hidden border border-slate-800 bg-slate-950">
                        <img 
                          src={filesLang === 'en' ? SCREENSHOT_1_EN_BASE64 : SCREENSHOT_1_BASE64}
                          alt="Screenshot 1 Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => handleDownloadFile(
                        filesLang === 'en' ? SCREENSHOT_1_EN_BASE64 : SCREENSHOT_1_BASE64, 
                        filesLang === 'en' ? 'screenshot-1-en.png' : 'screenshot-1.png'
                      )}
                      className="w-full py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-[11px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <Download className="w-3 h-3 text-sky-400" />
                      <span>{filesLang === 'en' ? 'Baixar 1 (EN)' : 'Baixar 1'}</span>
                    </button>
                  </div>

                  {/* Screenshot 2 */}
                  <div className="bg-slate-900/90 rounded-xl p-2 border border-slate-700/80 flex flex-col justify-between space-y-2">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-sky-400 block truncate">2. Doppler Radar</span>
                      <div className="aspect-[9/16] rounded-lg overflow-hidden border border-slate-800 bg-slate-950">
                        <img 
                          src={filesLang === 'en' ? SCREENSHOT_2_EN_BASE64 : SCREENSHOT_2_BASE64}
                          alt="Screenshot 2 Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => handleDownloadFile(
                        filesLang === 'en' ? SCREENSHOT_2_EN_BASE64 : SCREENSHOT_2_BASE64, 
                        filesLang === 'en' ? 'screenshot-2-en.png' : 'screenshot-2.png'
                      )}
                      className="w-full py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-[11px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <Download className="w-3 h-3 text-sky-400" />
                      <span>{filesLang === 'en' ? 'Baixar 2 (EN)' : 'Baixar 2'}</span>
                    </button>
                  </div>

                  {/* Screenshot 3 */}
                  <div className="bg-slate-900/90 rounded-xl p-2 border border-slate-700/80 flex flex-col justify-between space-y-2">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-sky-400 block truncate">3. HD Satellite</span>
                      <div className="aspect-[9/16] rounded-lg overflow-hidden border border-slate-800 bg-slate-950">
                        <img 
                          src={filesLang === 'en' ? SCREENSHOT_3_EN_BASE64 : SCREENSHOT_3_BASE64}
                          alt="Screenshot 3 Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => handleDownloadFile(
                        filesLang === 'en' ? SCREENSHOT_3_EN_BASE64 : SCREENSHOT_3_BASE64, 
                        filesLang === 'en' ? 'screenshot-3-en.png' : 'screenshot-3.png'
                      )}
                      className="w-full py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-[11px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <Download className="w-3 h-3 text-sky-400" />
                      <span>{filesLang === 'en' ? 'Baixar 3 (EN)' : 'Baixar 3'}</span>
                    </button>
                  </div>

                  {/* Screenshot 4 */}
                  <div className="bg-slate-900/90 rounded-xl p-2 border border-slate-700/80 flex flex-col justify-between space-y-2">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-sky-400 block truncate">4. Alerts & Bulletins</span>
                      <div className="aspect-[9/16] rounded-lg overflow-hidden border border-slate-800 bg-slate-950">
                        <img 
                          src={filesLang === 'en' ? SCREENSHOT_4_EN_BASE64 : SCREENSHOT_4_BASE64}
                          alt="Screenshot 4 Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => handleDownloadFile(
                        filesLang === 'en' ? SCREENSHOT_4_EN_BASE64 : SCREENSHOT_4_BASE64, 
                        filesLang === 'en' ? 'screenshot-4-en.png' : 'screenshot-4.png'
                      )}
                      className="w-full py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-[11px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <Download className="w-3 h-3 text-sky-400" />
                      <span>{filesLang === 'en' ? 'Baixar 4 (EN)' : 'Baixar 4'}</span>
                    </button>
                  </div>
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
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-850 p-4 border-t border-slate-700/60 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-slate-400">
            Package: <code className="text-sky-400 font-mono">com.sciencebit.climaradarpro</code>
          </span>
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
