export interface StoreDescriptionEntry {
  langCode: string;
  langName: string;
  flag: string;
  appTitle: string;
  shortDescription: string;
  keywords: string;
  fullDescription: string;
}

export const STORE_DESCRIPTIONS: Record<'en' | 'pt' | 'es' | 'fr' | 'de', StoreDescriptionEntry> = {
  en: {
    langCode: 'en-US',
    langName: 'English',
    flag: '🇺🇸',
    appTitle: 'Clima Pro ScienceBit: Weather',
    shortDescription: 'Live Doppler rain radar, satellite maps, storm alerts & 14-day forecast.',
    keywords: 'weather radar, doppler rain map, storm alert, 14 day forecast, climate pro',
    fullDescription: 'Clima Pro ScienceBit by ScienceBit delivers live Doppler rain radar, orbital satellite layers, hourly forecasts, and severe weather alerts. Unlock Lifetime PRO with a single one-time Google Play purchase for 14-day AI outlook, lightning radar, agricultural spraying index, outdoor score, and audible storm siren.',
  },
  pt: {
    langCode: 'pt-BR',
    langName: 'Português (Brasil)',
    flag: '🇧🇷',
    appTitle: 'Clima Pro ScienceBit: Previsão',
    shortDescription: 'Radar Doppler de chuva ao vivo, satélite HD, alertas de tempestade e 14 dias.',
    keywords: 'clima tempo, radar doppler chuva, previsao do tempo, alerta tempestade, agro',
    fullDescription: 'Clima Pro ScienceBit da ScienceBit oferece radar Doppler de chuva ao vivo, mapa de satélite HD, previsão horária e alertas meteorológicos. Desbloqueie o PRO Vitalício com pagamento único no Google Play para liberar previsão de 14 dias com IA, radar de raios, índice agrícola de pulverização, score esportivo e sirene sonora.',
  },
  es: {
    langCode: 'es-ES',
    langName: 'Español',
    flag: '🇪🇸',
    appTitle: 'Clima Pro ScienceBit: Tiempo',
    shortDescription: 'Radar Doppler de lluvia en vivo, satélite HD, alertas de tormenta y 14 días.',
    keywords: 'clima, radar doppler lluvia, pronostico 14 dias, alerta tormenta, satelite',
    fullDescription: 'Clima Pro ScienceBit de ScienceBit ofrece radar Doppler de lluvia en tiempo real, mapas satelitales HD y alertas de tormentas. Desbloquea PRO Vitalicio con un solo pago único en Google Play.',
  },
  fr: {
    langCode: 'fr-FR',
    langName: 'Français',
    flag: '🇫🇷',
    appTitle: 'Clima Pro ScienceBit : Météo',
    shortDescription: 'Radar Doppler pluie en direct, satellite HD, alertes orages et 14 jours.',
    keywords: 'meteo, radar pluie doppler, alerte orage, previsions 14 jours, satellite',
    fullDescription: 'Clima Pro ScienceBit par ScienceBit propose un radar Doppler pluie en direct, des cartes satellite HD et des alertes orages. Débloquez PRO à vie en un seul paiement unique sur Google Play.',
  },
  de: {
    langCode: 'de-DE',
    langName: 'Deutsch',
    flag: '🇩🇪',
    appTitle: 'Clima Pro ScienceBit: Wetter',
    shortDescription: 'Live-Doppler-Regenradar, HD-Satellit, Unwetterwarnungen und 14-Tage-Trend.',
    keywords: 'wetter, regenradar live, unwetterwarnung, 14 tage wetter, satellit',
    fullDescription: 'Clima Pro ScienceBit von ScienceBit bietet Live-Doppler-Regenradar, HD-Satellitenkarten und Unwetterwarnungen. Schalten Sie lebenslanges PRO per Einmalzahlung bei Google Play frei.',
  },
};
