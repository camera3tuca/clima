import React from 'react';
import { 
  CloudSun, 
  Satellite, 
  BarChart3, 
  TableProperties, 
  Crown, 
  MessageSquare 
} from 'lucide-react';

export type MobileTab = 'overview' | 'satellite' | 'charts' | 'data' | 'whatsapp';

interface MobileNavBarProps {
  activeTab: MobileTab;
  onSelectTab: (tab: MobileTab) => void;
  isProUser: boolean;
  onOpenProModal: () => void;
}

export const MobileNavBar: React.FC<MobileNavBarProps> = ({
  activeTab,
  onSelectTab,
  isProUser,
  onOpenProModal,
}) => {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800/80 px-2 py-1.5 safe-area-inset-bottom">
      <div className="flex items-center justify-around">
        {/* Overview / Clima */}
        <button
          onClick={() => onSelectTab('overview')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all ${
            activeTab === 'overview'
              ? 'text-sky-400 font-bold'
              : 'text-slate-400 hover:text-slate-200 font-medium'
          }`}
        >
          <div className={`p-1 rounded-lg ${activeTab === 'overview' ? 'bg-sky-500/20' : ''}`}>
            <CloudSun className="w-5 h-5" />
          </div>
          <span className="text-[10px] mt-0.5">Clima</span>
        </button>

        {/* Satélite / Radar */}
        <button
          onClick={() => onSelectTab('satellite')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all ${
            activeTab === 'satellite'
              ? 'text-teal-400 font-bold'
              : 'text-slate-400 hover:text-slate-200 font-medium'
          }`}
        >
          <div className={`p-1 rounded-lg ${activeTab === 'satellite' ? 'bg-teal-500/20' : ''}`}>
            <Satellite className="w-5 h-5" />
          </div>
          <span className="text-[10px] mt-0.5">Satélite</span>
        </button>

        {/* Gráficos */}
        <button
          onClick={() => onSelectTab('charts')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all ${
            activeTab === 'charts'
              ? 'text-indigo-400 font-bold'
              : 'text-slate-400 hover:text-slate-200 font-medium'
          }`}
        >
          <div className={`p-1 rounded-lg ${activeTab === 'charts' ? 'bg-indigo-500/20' : ''}`}>
            <BarChart3 className="w-5 h-5" />
          </div>
          <span className="text-[10px] mt-0.5">Gráficos</span>
        </button>

        {/* WhatsApp Relatório */}
        <button
          onClick={() => onSelectTab('whatsapp')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all ${
            activeTab === 'whatsapp'
              ? 'text-emerald-400 font-bold'
              : 'text-slate-400 hover:text-slate-200 font-medium'
          }`}
        >
          <div className={`p-1 rounded-lg ${activeTab === 'whatsapp' ? 'bg-emerald-500/20' : ''}`}>
            <MessageSquare className="w-5 h-5" />
          </div>
          <span className="text-[10px] mt-0.5">Relatório</span>
        </button>

        {/* Planos PRO */}
        <button
          onClick={onOpenProModal}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all ${
            isProUser
              ? 'text-emerald-400 font-bold'
              : 'text-amber-400 hover:text-amber-300 font-bold'
          }`}
        >
          <div className="p-1 rounded-lg bg-amber-500/20 text-amber-400">
            <Crown className="w-5 h-5" />
          </div>
          <span className="text-[10px] mt-0.5">{isProUser ? 'PRO Ativo' : 'Seja PRO'}</span>
        </button>
      </div>
    </div>
  );
};
