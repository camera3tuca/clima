import { Capacitor, registerPlugin } from '@capacitor/core';

export const PLAY_BILLING_PRODUCTS = {
  SUBSCRIPTION_ID: 'clima_radar_pro',
  BASE_PLAN_MONTHLY: 'mensal',
  BASE_PLAN_ANNUAL: 'anual',
  LIFETIME_ID: 'clima_radar_vitalicio',
} as const;

export const PLAY_STORE_PACKAGE = 'com.sciencebit.climaradarpro';
export const PLAY_STORE_MANAGE_SUBS_URL = `https://play.google.com/store/account/subscriptions?package=${PLAY_STORE_PACKAGE}`;
export const PLAY_STORE_APP_URL = `https://play.google.com/store/apps/details?id=${PLAY_STORE_PACKAGE}`;

export type PlanKey = 'monthly' | 'annual' | 'lifetime';

export interface PlayProductInfo {
  productId: string;
  productType: 'subs' | 'inapp';
  basePlanId?: string;
  offerId?: string | null;
  offerToken?: string;
  title?: string;
  description?: string;
  formattedPrice?: string;
  billingPeriod?: string;
  hasFreeTrial?: boolean;
}

interface PlayBillingPluginInterface {
  getProducts(): Promise<{ products: PlayProductInfo[] }>;
  purchase(options: {
    productId: string;
    productType: 'subs' | 'inapp';
    basePlanId?: string;
  }): Promise<{
    isPro: boolean;
    purchaseState: 'PURCHASED' | 'PENDING' | 'ALREADY_OWNED';
    products?: string[];
  }>;
  restorePurchases(): Promise<{
    isPro: boolean;
    activeProducts: string[];
  }>;
}

const PlayBilling = registerPlugin<PlayBillingPluginInterface>('PlayBilling');

export interface PurchaseOutcome {
  success: boolean;
  isPro: boolean;
  pending?: boolean;
  canceled?: boolean;
  message?: string;
}

export function isNativeAndroidBillingAvailable(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

export async function fetchPlayProducts(): Promise<Partial<Record<PlanKey, PlayProductInfo>>> {
  if (!isNativeAndroidBillingAvailable()) {
    return {};
  }

  try {
    const { products } = await PlayBilling.getProducts();
    const mapped: Partial<Record<PlanKey, PlayProductInfo>> = {};

    for (const item of products || []) {
      if (item.productId === PLAY_BILLING_PRODUCTS.SUBSCRIPTION_ID) {
        if (item.basePlanId === PLAY_BILLING_PRODUCTS.BASE_PLAN_MONTHLY) {
          mapped.monthly = item;
        } else if (item.basePlanId === PLAY_BILLING_PRODUCTS.BASE_PLAN_ANNUAL) {
          mapped.annual = item;
        }
      } else if (item.productId === PLAY_BILLING_PRODUCTS.LIFETIME_ID) {
        mapped.lifetime = item;
      }
    }

    return mapped;
  } catch (err) {
    console.warn('Could not load Play Billing product details:', err);
    return {};
  }
}

export async function purchasePlayPlan(plan: PlanKey): Promise<PurchaseOutcome> {
  if (!isNativeAndroidBillingAvailable()) {
    return {
      success: false,
      isPro: false,
      message: 'Assinaturas do Google Play estão disponíveis diretamente no aplicativo Android.',
    };
  }

  const request =
    plan === 'lifetime'
      ? {
          productId: PLAY_BILLING_PRODUCTS.LIFETIME_ID,
          productType: 'inapp' as const,
        }
      : {
          productId: PLAY_BILLING_PRODUCTS.SUBSCRIPTION_ID,
          productType: 'subs' as const,
          basePlanId:
            plan === 'annual'
              ? PLAY_BILLING_PRODUCTS.BASE_PLAN_ANNUAL
              : PLAY_BILLING_PRODUCTS.BASE_PLAN_MONTHLY,
        };

  try {
    const res = await PlayBilling.purchase(request);
    if (res.purchaseState === 'PENDING') {
      return {
        success: true,
        isPro: false,
        pending: true,
        message: 'Pagamento pendente de confirmação no Google Play. Assim que aprovado, o plano PRO será liberado automaticamente.',
      };
    }

    return {
      success: Boolean(res.isPro),
      isPro: Boolean(res.isPro),
    };
  } catch (err: any) {
    const code = err?.code || '';
    const msg = err?.message || '';
    if (code === 'USER_CANCELED' || msg.includes('USER_CANCELED') || msg.toLowerCase().includes('cancelad')) {
      return {
        success: false,
        isPro: false,
        canceled: true,
        message: 'Compra cancelada.',
      };
    }
    if (code === 'PRODUCT_NOT_FOUND' || code === 'BASE_PLAN_NOT_FOUND') {
      return {
        success: false,
        isPro: false,
        message: 'Este plano ainda está sendo sincronizado com o Google Play Console. Tente novamente em alguns minutos.',
      };
    }
    return {
      success: false,
      isPro: false,
      message: msg || 'Não foi possível concluir a assinatura no Google Play.',
    };
  }
}

export async function restorePlayPurchases(): Promise<{ isPro: boolean; activeProducts: string[]; error?: string }> {
  if (!isNativeAndroidBillingAvailable()) {
    return { isPro: false, activeProducts: [] };
  }

  try {
    const res = await PlayBilling.restorePurchases();
    return {
      isPro: Boolean(res.isPro),
      activeProducts: res.activeProducts || [],
    };
  } catch (err: any) {
    console.warn('Play Billing restore error:', err);
    return {
      isPro: false,
      activeProducts: [],
      error: err?.message || 'Não foi possível verificar suas assinaturas no Google Play.',
    };
  }
}

export function openPlayStoreSubscriptions(): void {
  window.open(PLAY_STORE_MANAGE_SUBS_URL, '_blank', 'noopener,noreferrer');
}
