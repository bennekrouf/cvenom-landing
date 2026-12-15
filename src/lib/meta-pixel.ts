// The Meta advertising pixel, loaded only after the visitor has agreed.
//
// Two rules hold everywhere in this file:
//
//   1. Nothing is injected, and no `fbq` call is queued, before `getConsent()`
//      says 'granted'. The snippet Meta hands out creates `window.fbq` and
//      buffers calls *before* the script arrives, so queueing early and
//      loading late would still send everything the moment it does.
//   2. Events carry no personal data. Each `track*` function takes a small,
//      named set of parameters and nothing else, so a future caller cannot
//      quietly pass an email or a CV through one.
//
// What this file can and cannot see: cvenom.com is the landing site, and the
// product lives on studio.cvenom.com — a different origin. A pixel here sees
// the click that leaves for the studio and nothing after it. The signup and
// the credit purchase happen over there, so they are not measurable from
// this file at all; they need the same pixel id on the studio, or better, a
// Conversions API call from backend-cvenom, which knows the real amount and
// is not stopped by an ad blocker.

import { adsPixelId, getConsent } from './consent';

type Fbq = {
  (...args: unknown[]): void;
  queue?: unknown[];
  loaded?: boolean;
  version?: string;
  push?: unknown;
  callMethod?: (...args: unknown[]) => void;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

const SCRIPT_ID = 'meta-pixel';

/** Whether `load` has already run to completion in this page. */
function alreadyLoaded(): boolean {
  return typeof document !== 'undefined' && !!document.getElementById(SCRIPT_ID);
}

/** The three conditions every event shares. Keeps each `track*` honest. */
function ready(): boolean {
  if (typeof window === 'undefined') return false;
  if (getConsent() !== 'granted') return false;
  return alreadyLoaded();
}

/**
 * Inject the pixel and send the first PageView.
 *
 * Safe to call repeatedly: the second call does nothing. Does nothing at all
 * without consent or without a configured id, so callers do not have to check.
 */
export function load(): void {
  if (typeof window === 'undefined') return;
  const id = adsPixelId();
  if (!id) return;
  if (getConsent() !== 'granted') return;
  if (alreadyLoaded()) return;

  // Meta's standard snippet, written out rather than eval'd from a string so
  // it is reviewable and so no inline script is needed in the CSP.
  const fbq: Fbq = function (...args: unknown[]) {
    const f = window.fbq as Fbq;
    if (f.callMethod) {
      f.callMethod(...args);
    } else {
      f.queue?.push(args);
    }
  } as Fbq;
  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = '2.0';
  window.fbq = window.fbq ?? fbq;
  window._fbq = window._fbq ?? window.fbq;

  const script = document.createElement('script');
  script.id = SCRIPT_ID;
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(script);

  window.fbq('init', id);
  window.fbq('track', 'PageView');
}

/**
 * A page view for a client-side navigation. The app router does not reload
 * the document, so without this every visit counts as one page.
 */
export function pageView(): void {
  if (!ready()) return;
  window.fbq?.('track', 'PageView');
}

/** Where on the page the visitor left for the studio. No names, no ids of
 *  people — only which button was pressed. */
export type Placement = 'nav' | 'hero' | 'pricing' | 'cta' | 'earn' | 'footer';

/**
 * The visitor leaving for studio.cvenom.com — the closest thing to a
 * conversion this site can observe, since signup happens on the other origin.
 *
 * Sent as `Lead`, a standard event, so it can be used as a campaign
 * objective. A no-op without consent, which is what makes it safe to call
 * unconditionally from a click handler.
 */
export function trackStudioClick(placement: Placement): void {
  if (!ready()) return;
  window.fbq?.('track', 'Lead', {
    content_name: 'studio',
    content_category: placement,
  });
}

/** Which way they got in touch. */
export type ContactChannel = 'contact_form' | 'whatsapp';

/**
 * Someone contacting us. Standard `Contact` event.
 *
 * The form's own fields — name, email, message — are deliberately not passed
 * on. Meta is told that a contact happened and through which channel; who it
 * was stays here.
 */
export function trackContact(channel: ContactChannel, source?: string): void {
  if (!ready()) return;
  window.fbq?.('track', 'Contact', {
    content_name: channel,
    ...(source ? { content_category: source } : {}),
  });
}
