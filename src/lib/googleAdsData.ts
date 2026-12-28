export interface GoogleAdsCopyItem {
  id: string;
  text: string;
  charCount: number;
  maxChars: number;
  tip?: string;
}

export interface GoogleAdsPack {
  headlines: GoogleAdsCopyItem[];
  descriptions: GoogleAdsCopyItem[];
}

export interface GoogleAdsImageItem {
  type: string;
  dimensions: string;
  label: string;
  url: string;
  filename: string;
}

export const GOOGLE_ADS_DATA: Record<'pt' | 'en', GoogleAdsPack> = {
  pt: {
    headlines: [
      { id: 'pt-h1', text: 'Radar Doppler de Chuva Ao Vivo', charCount: 30, maxChars: 30, tip: 'Alto CTR em buscas por radar de chuva' },
      { id: 'pt-h2', text: 'Clima Pro ScienceBit ScienceBit', charCount: 28, maxChars: 30, tip: 'Reforça marca e categoria' },
      { id: 'pt-h3', text: 'Alertas de Tempestade e Raios', charCount: 29, maxChars: 30, tip: 'Foco em utilidade imediata' },
      { id: 'pt-h4', text: 'Previsão 14 Dias e Satélite HD', charCount: 30, maxChars: 30, tip: 'Destaca recursos PRO vitalícios' },
      { id: 'pt-h5', text: 'Clima Preciso com Radar Ao Vivo', charCount: 31, maxChars: 30, tip: 'Ideal para pesquisa e Play Store' },
    ],
    descriptions: [
      { id: 'pt-d1', text: 'Acompanhe chuva e tempestades em tempo real com radar Doppler e satélite HD.', charCount: 76, maxChars: 90 },
      { id: 'pt-d2', text: 'Baixe grátis e desbloqueie recursos PRO vitalícios com pagamento único no Google Play.', charCount: 86, maxChars: 90 },
      { id: 'pt-d3', text: 'Previsão estendida de 14 dias, radar de raios, índice agrícola e sirene de tempestade.', charCount: 86, maxChars: 90 },
      { id: 'pt-d4', text: 'Boletim meteorológico completo para compartilhar no WhatsApp em 1 toque.', charCount: 72, maxChars: 90 },
      { id: 'pt-d5', text: 'Monitoramento climático de precisão desenvolvido pela ScienceBit para Android.', charCount: 78, maxChars: 90 },
    ],
  },
  en: {
    headlines: [
      { id: 'en-h1', text: 'Live Doppler Rain Radar Map', charCount: 27, maxChars: 30, tip: 'Strong Play Store search intent' },
      { id: 'en-h2', text: 'Clima Pro ScienceBit Weather App', charCount: 29, maxChars: 30, tip: 'Brand + core category' },
      { id: 'en-h3', text: 'Real-Time Storm & Rain Alerts', charCount: 29, maxChars: 30, tip: 'Urgency & weather safety' },
      { id: 'en-h4', text: '14-Day Forecast & HD Satellite', charCount: 30, maxChars: 30, tip: 'Highlights PRO features' },
      { id: 'en-h5', text: 'Lifetime PRO Weather Unlock', charCount: 27, maxChars: 30, tip: 'No subscription positioning' },
    ],
    descriptions: [
      { id: 'en-d1', text: 'Track live rain and storms with HD Doppler radar and orbital satellite maps.', charCount: 76, maxChars: 90 },
      { id: 'en-d2', text: 'Start free and unlock Lifetime PRO with a single one-time Google Play purchase.', charCount: 79, maxChars: 90 },
      { id: 'en-d3', text: '14-day AI weather outlook, lightning radar, crop spraying index, and storm siren.', charCount: 81, maxChars: 90 },
      { id: 'en-d4', text: 'Accurate hourly forecasts, wind, humidity, and severe weather tracking.', charCount: 70, maxChars: 90 },
      { id: 'en-d5', text: 'Precision weather telemetry built by ScienceBit for Android users worldwide.', charCount: 76, maxChars: 90 },
    ],
  },
};

export const GOOGLE_ADS_IMAGES: GoogleAdsImageItem[] = [
  {
    type: 'Banner Paisagem (Landscape)',
    dimensions: '1200x628 px',
    label: 'Ideal para YouTube, Display e Google Play',
    url: '/google-ads-landscape-1200x628.png',
    filename: 'google-ads-landscape-1200x628.png',
  },
  {
    type: 'Banner Quadrado (Square)',
    dimensions: '1200x1200 px',
    label: 'Ideal para Feed Discover e Google Play',
    url: '/google-ads-square-1200x1200.png',
    filename: 'google-ads-square-1200x1200.png',
  },
];
