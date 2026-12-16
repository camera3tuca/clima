import React, { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { 
  SUPPORT_WHATSAPP_NUMBER_DISPLAY, 
  DEFAULT_WHATSAPP_MESSAGE, 
  openWhatsAppChat 
} from '../services/inAppReviewService';

interface WhatsAppFloatingButtonProps {
  onOpenReportModal?: () => void;
}

export const WhatsAppFloatingButton: React.FC<WhatsAppFloatingButtonProps> = () => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [dismissedTooltip, setDismissedTooltip] = useState(false);

  const handleClick = () => {
    openWhatsAppChat(DEFAULT_WHATSAPP_MESSAGE);
  };

  return (
    <aside 
      aria-label="Atendimento via WhatsApp"
      className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 flex items-center gap-3 select-none pointer-events-auto"
    >
      {/* Friendly Speech Bubble / Tooltip */}
      {!dismissedTooltip && (
        <div
          className={`hidden sm:flex items-center gap-2.5 bg-slate-900/95 backdrop-blur-md border border-emerald-500/40 text-slate-100 px-3.5 py-2 rounded-2xl shadow-xl transition-all duration-300 ${
            showTooltip || isHovered
              ? 'opacity-100 translate-x-0'
              : 'opacity-90 -translate-x-1 hover:opacity-100'
          }`}
        >
          <div className="flex flex-col text-left">
            <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
              WhatsApp Oficial
            </span>
            <span className="text-xs font-semibold text-slate-200">
              {SUPPORT_WHATSAPP_NUMBER_DISPLAY}
            </span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              setDismissedTooltip(true);
            }}
            className="text-slate-400 hover:text-slate-200 p-0.5 ml-1 transition-colors rounded-full hover:bg-slate-800"
            title="Fechar aviso"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Floating Action Button */}
      <button
        id="floating-whatsapp-btn"
        onClick={handleClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="group relative flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-tr from-[#128C7E] via-[#25D366] to-[#2ecc71] text-white shadow-2xl shadow-emerald-500/40 hover:scale-110 active:scale-95 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-emerald-400/40 cursor-pointer"
        title={`Fale conosco no WhatsApp: ${SUPPORT_WHATSAPP_NUMBER_DISPLAY}`}
        aria-label="Abrir WhatsApp para (62) 94263-2021"
      >
        {/* Pulsing ring animation */}
        <span className="absolute -inset-1 rounded-full bg-emerald-400/30 animate-ping pointer-events-none opacity-75" />

        {/* WhatsApp Icon (Official clean SVG) */}
        <svg
          className="w-7 h-7 fill-white drop-shadow-md transition-transform group-hover:scale-105"
          viewBox="0 0 24 24"
        >
          <path d="M12.031 2C6.516 2 2.023 6.492 2.023 12.008c0 1.953.564 3.782 1.54 5.342L2 22l4.814-1.523a9.96 9.96 0 0 0 5.217 1.453c5.515 0 10.008-4.492 10.008-10.008S17.546 2 12.031 2zm0 18.234a8.21 8.21 0 0 1-4.226-1.168l-.304-.18-3.13.99.998-3.05-.198-.316a8.225 8.225 0 0 1-1.344-4.502c0-4.544 3.697-8.241 8.204-8.241 4.507 0 8.24 3.697 8.24 8.241 0 4.544-3.733 8.226-8.24 8.226zm4.512-6.177c-.247-.124-1.464-.722-1.691-.805-.227-.083-.393-.124-.559.124-.165.248-.642.805-.787.97-.144.165-.289.186-.537.062a6.764 6.764 0 0 1-1.99-1.228 7.464 7.464 0 0 1-1.378-1.717c-.145-.248-.016-.382.108-.506.111-.111.247-.289.372-.434.124-.144.165-.248.247-.413.083-.165.042-.31-.021-.434-.062-.124-.558-1.344-.765-1.84-.202-.482-.407-.417-.559-.425l-.476-.008c-.165 0-.434.062-.661.31-.227.248-.868.848-.868 2.068s.889 2.399 1.013 2.564c.124.165 1.749 2.671 4.238 3.746.592.256 1.054.409 1.415.524.595.19 1.137.163 1.565.099.478-.072 1.464-.599 1.671-1.178.207-.579.207-1.075.145-1.178-.062-.104-.227-.166-.474-.29z" />
        </svg>

        {/* Small notification badge */}
        <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-amber-400 border-2 border-slate-900 rounded-full" />
      </button>
    </aside>
  );
};
