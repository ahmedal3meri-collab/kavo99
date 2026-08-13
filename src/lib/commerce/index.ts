import type { CommerceAdapter } from './types';
import { mockAdapter } from './mock';
import { shopifyAdapter } from './shopify';

/** Single switch. TEST until real credentials and KAVO products exist. */
const LIVE = process.env.NEXT_PUBLIC_COMMERCE_MODE === 'LIVE'
  && !!process.env.NEXT_PUBLIC_SHOPIFY_DOMAIN
  && !!process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN;

export const commerce: CommerceAdapter = LIVE ? shopifyAdapter : mockAdapter;
export const isTestMode = commerce.mode === 'TEST';
export * from './types';
