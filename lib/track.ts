/**
 * Eventos de conversão (Meta Pixel + Google Analytics 4). Só funcionam depois que a pessoa aceita os cookies
 * de medição (ver components/Tracking.tsx); sem aceite, as chamadas não fazem nada.
 */
type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window { fbq?: (...a: unknown[]) => void; gtag?: (...a: unknown[]) => void }
}

export const CONSENT_KEY = "croqui.consent";

const GA: Record<string, string> = {
  PageView: "page_view",
  ViewContent: "view_item",
  CompleteRegistration: "sign_up",
  StartTrial: "begin_trial",
  Subscribe: "purchase",
  Purchase: "purchase",
  Lead: "generate_lead",
};

/** Dispara o evento no Pixel e no GA4. `once` evita repetir o mesmo evento na mesma sessão da aba (ex.: recarregar a página). */
export function track(name: string, params: Params = {}, once?: string) {
  if (typeof window === "undefined") return;
  try {
    if (localStorage.getItem(CONSENT_KEY) !== "granted") return;
    if (once) {
      const k = `croqui.ev.${once}`;
      if (sessionStorage.getItem(k)) return;
      sessionStorage.setItem(k, "1");
    }
  } catch { return; }
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined));
  window.fbq?.("track", name, clean);
  const ga = GA[name];
  if (ga && name !== "PageView") window.gtag?.("event", ga, { ...clean, ...("value" in clean ? { currency: "BRL" } : {}) });
}
