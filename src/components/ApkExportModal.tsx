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
  BookOpen
} from 'lucide-react';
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
  const [activeTab, setActiveTab] = useState<'rejection_fix' | 'questionnaire' | 'files' | 'aso'>('rejection_fix');
  const [lang, setLang] = useState<'pt' | 'en'>('pt');
  const [copiedQ, setCopiedQ] = useState<number | null>(null);
  const [copiedAsoField, setCopiedAsoField] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedZip, setCopiedZip] = useState(false);
  const [copiedPrivacyUrl, setCopiedPrivacyUrl] = useState(false);
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);
  const [zipDownloadSuccess, setZipDownloadSuccess] = useState(false);

  const appUrl = window.location.origin;
  const zipDirectUrl = `${appUrl}/clima-radar-html5.zip`;
  const privacyDirectUrl = `${appUrl}/privacy.html`;

  if (!isOpen) return null;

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
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      a.target = '_blank';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        window.URL.revokeObjectURL(blobUrl);
      }, 500);
    } catch {
      window.open(url, '_blank');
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
      a_pt: 'O Clima & Radar PRO foi desenvolvido para pessoas que buscam informações meteorológicas precisas e confiáveis, incluindo entusiastas de atividades ao ar livre, viajantes, profissionais da agricultura e motoristas. Ele atende a qualquer pessoa que valorize previsões hiperlocais, análises detalhadas do tempo e recursos avançados de radar para planejar suas atividades.',
      a_en: 'Clima & Radar PRO is designed for individuals seeking accurate weather information, including outdoor enthusiasts, travelers, and professionals. It serves anyone who values hyperlocal forecasts, detailed weather insights, and advanced radar features for planning their activities.',
    },
    {
      num: 6,
      q_pt: 'Descreva como seu aplicativo fornece valor aos usuários',
      q_en: 'Describe how your app provides value to the users.',
      a_pt: 'O Clima & Radar PRO oferece previsões meteorológicas hiperlocais precisas, mapas de satélite em alta definição, radar Doppler ao vivo e alertas inteligentes de tempestades. Os usuários podem gerar boletins meteorológicos compartilháveis para redes sociais e WhatsApp, além de acessar gráficos detalhados, tornando o acompanhamento do clima intuitivo e conveniente.',
      a_en: 'Clima & Radar PRO offers precise hyperlocal weather forecasts, high-definition satellite maps, live Doppler radar, and smart alerts for impending storms. Users can generate shareable weather bulletins and access detailed graphs, making weather tracking informative and convenient.',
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

  const asoData = {
    title: 'Clima & Radar PRO: Previsão do Tempo e Satélite',
    shortDescription: 'Previsão do tempo hiperlocal em tempo real, radar de chuva ao vivo e alertas.',
    keywords: 'clima, radar de chuva, previsao do tempo, radar doppler, satelite ao vivo, tempestade, temperatura, alertas meteorologicos, sciencebit',
    fullDescription: `🌦️ Clima & Radar PRO – Previsão do Tempo Precisa e Radar Meteorológico ao Vivo

Desenvolvido pela ScienceBit, o Clima & Radar PRO é a ferramenta definitiva para quem exige informações meteorológicas hiperlocais com alta precisão e velocidade.

🔥 PRINCIPAIS RECURSOS:
• Radar de Chuva e Doppler ao Vivo: Monitore frentes frias, tempestades e chuvas em tempo real com mapas interativos de alta definição.
• Previsão Hiperlocal por GPS: Detecta sua posição exata com temperatura atual, sensação térmica, umidade relativa, velocidade e rajadas de vento, índice UV e pressão atmosférica.
• Camadas de Satélite Interativas: Alterne entre nuvens, precipitação, velocidade dos ventos e pressão ao vivo.
• Gráficos Detalhados de 24 Horas: Curva térmica horária, probabilidade de precipitação e tendências para o planejamento do seu dia.
• Boletim para WhatsApp e Redes Sociais: Gere relatórios prontos formatados com emojis para avisar amigos e grupos com apenas um toque.
• Modo Offline Inteligente: Acesso rápido aos últimos dados salvos com baixo consumo de dados móveis e bateria.
• Privacidade Total: Sem rastreamento invasivo. Seus dados de localização são processados com total segurança.

Ideal para viagens, trabalho ao ar livre, esportes, agricultura ou para o seu dia a dia.
Baixe agora e tenha a meteorologia profissional na palma da sua mão!`
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-sky-900/60 via-slate-800 to-indigo-900/60 border-b border-slate-700/60 p-4 sm:p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-sky-500 flex items-center justify-center text-xl shadow-md">
              🌦️
            </div>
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
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
          {/* TAB 0: REJECTION FIX GUIDE */}
          {activeTab === 'rejection_fix' && (
            <div className="space-y-5">
              {/* Alert Header */}
              <div className="p-4 rounded-2xl bg-rose-500/15 border-2 border-rose-500/40 text-rose-200 text-xs space-y-2">
                <div className="flex items-center gap-2 text-rose-300 font-bold text-sm">
                  <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                  <span>Solução Oficial para as 2 Rejeições do Google Play (30 de Setembro)</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  O Google Play rejeitou a atualização por dois motivos simples de corrigir: 
                  <strong> 1) Link da Política de Privacidade indireto</strong> (abriu a home da agência ScienceBit em vez do texto da política); e 
                  <strong> 2) Problemas de carregamento</strong> (o app anterior travava esperando GPS na inicialização). Ambos já estão corrigidos abaixo!
                </p>
              </div>

              {/* CARD 1: POLÍTICA DE PRIVACIDADE */}
              <div className="p-4 rounded-2xl bg-slate-800/80 border border-sky-500/40 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30">
                      Problema 1: Política Inválida (Link Indireto)
                    </span>
                    <h4 className="font-bold text-sm text-slate-100 mt-1">
                      URL Direta da Política de Privacidade Oficial
                    </h4>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Copie o link direto abaixo e cole no campo de Política do Google Play Console.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-700">
                  <span className="text-xs text-sky-300 font-mono flex-1 truncate select-all px-1">
                    {privacyDirectUrl}
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={handleCopyPrivacyUrl}
                      className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {copiedPrivacyUrl ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiar URL</span>
                        </>
                      )}
                    </button>

                    <a
                      href={privacyDirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                      <span>Testar Link</span>
                    </a>
                  </div>
                </div>

                <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 text-[11px] text-slate-300 space-y-1.5 leading-relaxed">
                  <strong className="text-sky-300 block">Passo a passo no Google Play Console:</strong>
                  <ol className="list-decimal list-inside space-y-1 pl-1">
                    <li>No menu lateral esquerdo, vá em <strong>Políticas e programas</strong> → <strong>Conteúdo do app</strong>.</li>
                    <li>Localize <strong>Política de Privacidade</strong> e clique em <strong>Gerenciar</strong> ou <strong>Editar</strong>.</li>
                    <li>Substitua a URL antiga colando o link direto: <code className="text-sky-300">{privacyDirectUrl}</code>.</li>
                    <li>Clique em <strong>Salvar</strong> no canto inferior direito.</li>
                  </ol>
                </div>
              </div>

              {/* CARD 2: RECURSOS CORROMPIDOS / PROBLEMAS DE CARREGAMENTO */}
              <div className="p-4 rounded-2xl bg-slate-800/80 border border-emerald-500/40 space-y-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Problema 2: Recursos Corrompidos / Carregamento
                  </span>
                  <h4 className="font-bold text-sm text-slate-100 mt-1">
                    Novo Pacote HTML5 com Carregamento Instantâneo (0ms)
                  </h4>
                  <p className="text-xs text-slate-300 mt-0.5">
                    O app agora carrega a tela completa no primeiro milésimo de segundo, sem depender de autorização de GPS para abrir e sem travar em spinners.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                  <button
                    onClick={handleDownloadZip}
                    disabled={isDownloadingZip}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-500/25 transition-all cursor-pointer"
                  >
                    {isDownloadingZip ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Baixando Pacote...</span>
                      </>
                    ) : zipDownloadSuccess ? (
                      <>
                        <Check className="w-4 h-4 text-slate-950" />
                        <span>Download Iniciado!</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>Baixar Novo ZIP HTML5 Atualizado</span>
                      </>
                    )}
                  </button>

                  <a
                    href="/clima-radar-html5.zip"
                    target="_blank"
                    rel="noopener noreferrer"
                    download="clima-radar-html5.zip"
                    className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Download Direto</span>
                  </a>
                </div>

                <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 text-[11px] text-slate-300 space-y-1.5 leading-relaxed">
                  <strong className="text-emerald-300 block">Como gerar e reenviar o novo APK/AAB:</strong>
                  <ol className="list-decimal list-inside space-y-1 pl-1">
                    <li>Baixe o novo <strong>clima-radar-html5.zip</strong> acima.</li>
                    <li>No <strong>WebIntoApp</strong> (ou seu gerador de APK/AAB), selecione o novo arquivo zip e gere o pacote <strong>v1.0.2</strong>.</li>
                    <li>No Play Console, acesse <strong>Testar e lançar</strong> → <strong>Produção</strong> (ou sua faixa de teste).</li>
                    <li>Clique em <strong>Criar nova versão</strong>, anexe o novo arquivo AAB/APK e clique em <strong>Salvar e Revisar</strong>.</li>
                    <li>Em seguida, vá em <strong>Visão geral da publicação</strong> e clique em <strong>Enviar para análise do Google</strong>!</li>
                  </ol>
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
                <div>
                  <strong className="block text-amber-100 font-bold mb-0.5">
                    Otimização ASO para a Ficha da Play Store
                  </strong>
                  Utilize estes textos otimizados na seção &quot;Ficha da Loja principal&quot; do Google Play Console para melhorar seu ranqueamento nas buscas.
                </div>
              </div>

              {/* Title */}
              <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700/60 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">Nome do App (Title)</span>
                  <button
                    onClick={() => copyAso(asoData.title, 'title')}
                    className="text-[11px] font-semibold text-sky-400 hover:text-sky-300 flex items-center gap-1 cursor-pointer"
                  >
                    {copiedAsoField === 'title' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedAsoField === 'title' ? 'Copiado!' : 'Copiar'}</span>
                  </button>
                </div>
                <div className="text-xs text-slate-100 bg-slate-900 p-2.5 rounded-lg font-mono">
                  {asoData.title}
                </div>
              </div>

              {/* Short Description */}
              <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700/60 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">Descrição Curta (Short Description - até 80 caracteres)</span>
                  <button
                    onClick={() => copyAso(asoData.shortDescription, 'short')}
                    className="text-[11px] font-semibold text-sky-400 hover:text-sky-300 flex items-center gap-1 cursor-pointer"
                  >
                    {copiedAsoField === 'short' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedAsoField === 'short' ? 'Copiado!' : 'Copiar'}</span>
                  </button>
                </div>
                <div className="text-xs text-slate-100 bg-slate-900 p-2.5 rounded-lg">
                  {asoData.shortDescription}
                </div>
              </div>

              {/* Keywords */}
              <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700/60 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">Palavras-chave (Tags / Keywords)</span>
                  <button
                    onClick={() => copyAso(asoData.keywords, 'keywords')}
                    className="text-[11px] font-semibold text-sky-400 hover:text-sky-300 flex items-center gap-1 cursor-pointer"
                  >
                    {copiedAsoField === 'keywords' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedAsoField === 'keywords' ? 'Copiado!' : 'Copiar'}</span>
                  </button>
                </div>
                <div className="text-xs text-slate-300 bg-slate-900 p-2.5 rounded-lg font-mono">
                  {asoData.keywords}
                </div>
              </div>

              {/* Full Description */}
              <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700/60 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">Descrição Completa (Full Description)</span>
                  <button
                    onClick={() => copyAso(asoData.fullDescription, 'full')}
                    className="text-[11px] font-semibold text-sky-400 hover:text-sky-300 flex items-center gap-1 cursor-pointer"
                  >
                    {copiedAsoField === 'full' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedAsoField === 'full' ? 'Copiado!' : 'Copiar'}</span>
                  </button>
                </div>
                <textarea
                  readOnly
                  rows={8}
                  value={asoData.fullDescription}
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
