/**
 * Google Play In-App Review Service
 * Reference: https://developer.android.com/guide/playcore/in-app-review?hl=pt-br
 *
 * Implements Google Play In-App Review invocation logic:
 * - Direct native bridge invocation if available in Capacitor / Android WebView
 * - Market deep link 'market://details?id=...' for Android devices
 * - Web fallback to Google Play Store listing
 * - Smart 5-star review funnel (5/4 stars -> Play Store; 1-3 stars -> WhatsApp support)
 */

export const PLAY_STORE_PACKAGE_ID = 'com.sciencebit.climaradarpro';
export const PLAY_STORE_WEB_URL = `https://play.google.com/store/apps/details?id=${PLAY_STORE_PACKAGE_ID}`;
export const PLAY_STORE_MARKET_URL = `market://details?id=${PLAY_STORE_PACKAGE_ID}&showAllReviews=true`;

export const SUPPORT_WHATSAPP_PHONE = '5562942632021';
export const SUPPORT_WHATSAPP_NUMBER_DISPLAY = '(62) 94263-2021';
export const DEFAULT_WHATSAPP_MESSAGE = 'Eu estou usando o app Clima Pro ScienceBit';

const STORAGE_KEY_REVIEWED = 'google_play_in_app_reviewed';
const STORAGE_KEY_LAST_PROMPT = 'google_play_review_last_prompt';
const STORAGE_KEY_DISMISSED = 'google_play_review_dismissed';

export interface InAppReviewResult {
  success: boolean;
  channel: 'native_bridge' | 'market_intent' | 'web_store' | 'whatsapp_support';
  message: string;
}

/**
 * Check if the user is browsing on an Android device or WebView
 */
export function isAndroidDevice(): boolean {
  if (typeof window === 'undefined' || !window.navigator) return false;
  const ua = window.navigator.userAgent.toLowerCase();
  return ua.includes('android');
}

/**
 * Open WhatsApp with pre-filled message
 */
export function openWhatsAppChat(customMessage?: string): void {
  const msg = customMessage || DEFAULT_WHATSAPP_MESSAGE;
  const encoded = encodeURIComponent(msg);
  const url = `https://wa.me/${SUPPORT_WHATSAPP_PHONE}?text=${encoded}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

/**
 * Launch the official Google Play In-App Review flow
 * according to Android Play Core In-App Review API guidelines
 */
export async function launchPlayStoreReview(): Promise<InAppReviewResult> {
  // Mark review as initiated so we do not spam user
  try {
    localStorage.setItem(STORAGE_KEY_REVIEWED, 'true');
    localStorage.setItem(STORAGE_KEY_LAST_PROMPT, String(Date.now()));
  } catch {
    // Ignore storage quota errors
  }

  // 1. Check for native Android WebView JavaScript interface (e.g., WebIntoApp or Custom Android Bridge)
  const win = window as any;
  if (win?.AndroidInAppReview?.requestReview) {
    try {
      win.AndroidInAppReview.requestReview();
      return {
        success: true,
        channel: 'native_bridge',
        message: 'Google Play In-App Review iniciado via Android bridge.',
      };
    } catch (e) {
      console.warn('Native AndroidInAppReview error, falling back:', e);
    }
  }

  if (win?.Android?.showInAppReview) {
    try {
      win.Android.showInAppReview();
      return {
        success: true,
        channel: 'native_bridge',
        message: 'Google Play In-App Review invocado via Android interface.',
      };
    } catch (e) {
      console.warn('Native Android.showInAppReview error:', e);
    }
  }

  // 2. Check for Capacitor InAppReview plugin if installed
  if (win?.Capacitor?.Plugins?.InAppReview?.requestReview) {
    try {
      await win.Capacitor.Plugins.InAppReview.requestReview();
      return {
        success: true,
        channel: 'native_bridge',
        message: 'Google Play In-App Review iniciado via Capacitor InAppReview.',
      };
    } catch (e) {
      console.warn('Capacitor InAppReview error, falling back:', e);
    }
  }

  // 3. If running on Android device or WebView: launch market intent (opens Play Store directly)
  if (isAndroidDevice()) {
    try {
      // Using window.location.href or window.open for market:// triggers the native Google Play app dialog
      window.location.href = PLAY_STORE_MARKET_URL;
      return {
        success: true,
        channel: 'market_intent',
        message: 'Google Play Store aberto diretamente no dispositivo Android.',
      };
    } catch {
      window.open(PLAY_STORE_WEB_URL, '_blank', 'noopener,noreferrer');
      return {
        success: true,
        channel: 'web_store',
        message: 'Página do Google Play Store aberta no navegador.',
      };
    }
  }

  // 4. Default web fallback
  window.open(PLAY_STORE_WEB_URL, '_blank', 'noopener,noreferrer');
  return {
    success: true,
    channel: 'web_store',
    message: 'Página do Google Play Store aberta com sucesso.',
  };
}

/**
 * Handle smart review rating submission
 * - 4 or 5 stars: Official Google Play In-App Review flow
 * - 1, 2, or 3 stars: Open direct WhatsApp VIP support to solve problems first!
 */
export async function submitRating(stars: number, feedbackNotes?: string): Promise<InAppReviewResult> {
  if (stars >= 4) {
    return launchPlayStoreReview();
  }

  // Lower rating: send to WhatsApp customer support
  const msg = feedbackNotes?.trim()
    ? `Olá! Avaliei o app Clima Pro ScienceBit com ${stars} estrela(s) e gostaria de relatar: ${feedbackNotes}`
    : `Olá! Estou usando o Clima Pro ScienceBit e tenho sugestões para melhorar o app antes de avaliar no Google Play.`;

  openWhatsAppChat(msg);
  return {
    success: true,
    channel: 'whatsapp_support',
    message: 'Suporte VIP via WhatsApp aberto para atendimento personalizado.',
  };
}

/**
 * Check if the review banner/modal should be shown to the user
 */
export function shouldShowReviewPrompt(): boolean {
  try {
    const hasReviewed = localStorage.getItem(STORAGE_KEY_REVIEWED) === 'true';
    if (hasReviewed) return false;

    const dismissedUntil = localStorage.getItem(STORAGE_KEY_DISMISSED);
    if (dismissedUntil && Date.now() < Number(dismissedUntil)) {
      return false;
    }

    return true;
  } catch {
    return true;
  }
}

/**
 * Temporarily dismiss review prompt (e.g., for 3 days)
 */
export function dismissReviewPrompt(days = 3): void {
  try {
    const cooldownMs = days * 24 * 60 * 60 * 1000;
    localStorage.setItem(STORAGE_KEY_DISMISSED, String(Date.now() + cooldownMs));
  } catch {
    // Ignore storage errors
  }
}
