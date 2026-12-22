/// <reference types="astro/client" />

interface Window {
  dataLayer: unknown[];
  gtag?: (...args: unknown[]) => void;
  fbq?: ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean; version?: string; callMethod?: (...args: unknown[]) => void; push?: (...args: unknown[]) => void };
  _fbq?: Window['fbq'];
  clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
}
