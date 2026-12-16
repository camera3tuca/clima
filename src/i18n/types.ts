export type SupportedLanguage = 'pt' | 'en' | 'es' | 'fr' | 'de' | 'it' | 'ja' | 'zh';

export interface LanguageInfo {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  flag: string;
  openWeatherLang: string;
  locale: string;
}

export interface TranslationDictionary {
  // Navigation & Header
  header: {
    title: string;
    proBadge: string;
    searchPlaceholder: string;
    searchNoResults: string;
    useGps: string;
    searching: string;
    currentGpsLocation: string;
    upgradePro: string;
    proActive: string;
    exportApk: string;
    whatsappReport: string;
    apiOk: string;
    apiConfig: string;
    rateApp: string;
    tour: string;
    refreshTooltip: string;
    demoWarning: string;
    insertKey: string;
    language: string;
  };
  nav: {
    overview: string;
    satellite: string;
    charts: string;
    report: string;
    pro: string;
  };
  // Weather Hero & Cards
  weather: {
    realtimeTitle: string;
    updatedAt: string;
    feelsLike: string;
    maxTemp: string;
    minTemp: string;
    humidity: string;
    wind: string;
    pressure: string;
    visibility: string;
    clouds: string;
    sunCycle: string;
    sunrise: string;
    sunset: string;
    // Condition nuances
    humid: string;
    dry: string;
    comfortable: string;
    highPressure: string;
    lowPressure: string;
    excellentVis: string;
    reducedVis: string;
    sunny: string;
    partlyCloudy: string;
    cloudy: string;
    clearSky: string;
    scatteredClouds: string;
    brokenClouds: string;
    showerRain: string;
    rain: string;
    thunderstorm: string;
    snow: string;
    mist: string;
    windDirections: {
      N: string;
      NE: string;
      E: string;
      SE: string;
      S: string;
      SW: string;
      W: string;
      NW: string;
    };
  };
  // Satellite & Radar
  satellite: {
    title: string;
    subtitle: string;
    satelliteBase: string;
    darkBase: string;
    streetBase: string;
    radarRain: string;
    satelliteIr: string;
    precipOwm: string;
    cloudsOwm: string;
    windOwm: string;
    tempOwm: string;
    past: string;
    nowcast: string;
    forecast: string;
    play: string;
    pause: string;
    speed: string;
    apiKeyRequired: string;
    configureKey: string;
    legendRain: string;
    lightRain: string;
    moderateRain: string;
    heavyRain: string;
    extremeRain: string;
    satelliteNasa?: string;
    radarOperational?: string;
    radarScanning?: string;
    noRainDetected?: string;
    viewStorms?: string;
    recenterCity?: string;
    colorPalette?: string;
    liveScan?: string;
  };
  // Analytics & Charts
  charts: {
    temperatureTab: string;
    precipitationTab: string;
    comparativeTab: string;
    weeklyTab: string;
    period: string;
    days: string;
    maxTempStat: string;
    minTempStat: string;
    avgTempStat: string;
    tempVariationStat: string;
    maxRainStat: string;
    totalRainStat: string;
    rainyDaysStat: string;
    hourlyTempChart: string;
    rainProbabilityChart: string;
    hourlyBreakdown: string;
    weeklyOverview: string;
    feelsLikeCurve: string;
    actualTempCurve: string;
    rainMm: string;
    popPercent: string;
    windSpeedCurve: string;
    humidityCurve: string;
    pressureCurve: string;
  };
  // Raw Data Table
  table: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    exportCsv: string;
    totalRecords: string;
    colTime: string;
    colCondition: string;
    colTemp: string;
    colFeelsLike: string;
    colRain: string;
    colHumidity: string;
    colWind: string;
    colPressure: string;
  };
  // Modals
  rateModal: {
    title: string;
    subtitle: string;
    helpText: string;
    rating5praise: string;
    ratingLowPraise: string;
    buttonPlayStore: string;
    later: string;
  };
  tourModal: {
    stepOf: string;
    previous: string;
    next: string;
    startUsing: string;
    rateAppBtn: string;
    steps: Array<{
      badge: string;
      title: string;
      desc: string;
      feature: string;
    }>;
  };
  proModal: {
    title: string;
    subtitle: string;
    monthly: string;
    annual: string;
    annualBadge: string;
    lifetime: string;
    lifetimeBadge: string;
    monthlyPrice: string;
    annualPrice: string;
    annualPeriod: string;
    lifetimePrice: string;
    lifetimePeriod: string;
    features: string[];
    guarantee: string;
    activatePro: string;
    processing: string;
    activeProBadge: string;
    activatedSuccess: string;
  };
  whatsappModal: {
    title: string;
    subtitle: string;
    previewTitle: string;
    copyBtn: string;
    copiedBtn: string;
    directSendTitle: string;
    phoneLabel: string;
    phonePlaceholder: string;
    apiKeyLabel: string;
    apiKeyPlaceholder: string;
    helpText: string;
    sendBtn: string;
    sendingBtn: string;
    closeBtn: string;
    successMsg: string;
    bulletinHeader: string;
    weatherToday: string;
    conditions: string;
    expectedRain: string;
    wind: string;
    humidityAndPressure: string;
    sunCycle: string;
    haveGreatDay: string;
  };
  apiModal: {
    title: string;
    subtitle: string;
    explanation: string;
    freeAccount: string;
    keyLabel: string;
    keyPlaceholder: string;
    saveBtn: string;
    cancelBtn: string;
    removeKey: string;
    testSuccess: string;
    testError: string;
  };
  privacyModal: {
    title: string;
    lastUpdated: string;
    closeBtn: string;
    sections: Array<{
      heading: string;
      content: string;
    }>;
  };
  common: {
    loading: string;
    error: string;
    retry: string;
    close: string;
    copied: string;
    copy: string;
    allRightsReserved: string;
    developedBy: string;
    lastSync: string;
    privacyTerms: string;
  };
}
