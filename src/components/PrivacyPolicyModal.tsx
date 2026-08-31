import React from 'react';
import { ShieldCheck, ArrowLeft, Lock, Smartphone, RefreshCw } from 'lucide-react';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden my-auto max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="bg-slate-800/90 border-b border-slate-700 p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-100">
                Política de Privacidade & Termos
              </h3>
              <p className="text-xs text-slate-400">
                Conformidade com Google Play Store & LGPD/GDPR
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-semibold text-slate-200 transition-colors"
          >
            Fechar
          </button>
        </div>

        {/* Text Content */}
        <div className="p-6 space-y-4 text-xs text-slate-300 overflow-y-auto leading-relaxed">
          <div className="space-y-1">
            <h4 className="font-bold text-sm text-white">1. Informações Coletadas</h4>
            <p>
              O aplicativo <strong>Clima & Radar PRO</strong> utiliza a localização geográfica do seu dispositivo (GPS e/ou rede) exclusivamente para consultar as condições climáticas locais em tempo real e fornecer previsões hiperlocais.
            </p>
          </div>

          <div className="space-y-1">
            <h4 className="font-bold text-sm text-white">2. Uso e Compartilhamento de Dados</h4>
            <p>
              Nenhum dado pessoal, histórico de localização ou informação de identidade é vendido, comercializado ou compartilhado com terceiros para fins de marketing. As coordenadas geográficas são transmitidas de forma anônima e segura através de conexões criptografadas (HTTPS/SSL) aos serviços meteorológicos (OpenWeatherMap / RainViewer).
            </p>
          </div>

          <div className="space-y-1">
            <h4 className="font-bold text-sm text-white">3. Armazenamento Local</h4>
            <p>
              Preferências de uso (como unidades de medida Celsius/Fahrenheit, cidades pesquisadas recentemente e estado da assinatura PRO) são armazenadas localmente no seu dispositivo através de armazenamento seguro local (LocalStorage/Preferences).
            </p>
          </div>

          <div className="space-y-1">
            <h4 className="font-bold text-sm text-white">4. Compras e Assinaturas (Google Play Billing)</h4>
            <p>
              Todas as transações de assinatura e compra única são processadas diretamente pelo sistema seguro da Google Play Store. O aplicativo não possui acesso nem armazena números de cartões de crédito ou dados bancários.
            </p>
          </div>

          <div className="space-y-1">
            <h4 className="font-bold text-sm text-white">5. Contato do Desenvolvedor</h4>
            <p>
              Para dúvidas sobre privacidade, exclusão de dados ou suporte técnico, entre em contato através do e-mail do desenvolvedor cadastrado no Google Play Console.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-800/60 border-t border-slate-700 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-md transition-colors"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
