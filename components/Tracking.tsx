"use client";
import Script from "next/script";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useT } from "@/components/I18nProvider";
import { CONSENT_KEY, track } from "@/lib/track";

/**
 * Meta Pixel + Google Analytics 4, carregados só depois do aceite dos cookies de medição (LGPD).
 * Os IDs vêm do servidor (META_PIXEL_ID / GA_MEASUREMENT_ID); sem ID, o componente não renderiza nada.
 * Eventos de funil: lib/track.ts. Cadastro concluído: a URL volta de /app com ?novo=1.
 */
export default function Tracking({ pixelId, gaId }: { pixelId?: string; gaId?: string }) {
  const t = useT();
  const pathname = usePathname();
  const [consent, setConsent] = useState<"granted" | "denied" | null | undefined>(undefined);

  useEffect(() => {
    try { const v = localStorage.getItem(CONSENT_KEY); setConsent(v === "granted" || v === "denied" ? v : null); } catch { setConsent("denied"); }
  }, []);

  // visualização de página a cada troca de rota (o app navega sem recarregar)
  useEffect(() => {
    if (consent !== "granted") return;
    const id = setTimeout(() => {
      window.fbq?.("track", "PageView");
      if (gaId) window.gtag?.("event", "page_view", { page_path: pathname });
    }, 0);
    return () => clearTimeout(id);
  }, [pathname, consent, gaId]);

  // cadastro concluído (e-mail ou Google): a tela de entrada manda para /app?novo=1
  useEffect(() => {
    if (consent !== "granted") return;
    const q = new URLSearchParams(location.search);
    if (q.get("novo") === "1") {
      track("CompleteRegistration", { content_name: "cadastro" }, "registro");
      q.delete("novo");
      const rest = q.toString();
      history.replaceState(null, "", location.pathname + (rest ? `?${rest}` : "") + location.hash);
    }
  }, [consent, pathname]);

  if (!pixelId && !gaId) return null;
  const decide = (v: "granted" | "denied") => { try { localStorage.setItem(CONSENT_KEY, v); } catch { /* ok */ } setConsent(v); };

  return (
    <>
      {consent === "granted" && pixelId && (
        <Script id="meta-pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');`}</Script>
      )}
      {consent === "granted" && gaId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${gaId}',{send_page_view:false});`}</Script>
        </>
      )}
      {consent === null && (
        <div role="dialog" aria-label={t("Cookies de medição")} style={{ position: "fixed", left: 12, right: 12, bottom: 12, zIndex: 9999, maxWidth: 560, margin: "0 auto", padding: "14px 16px", borderRadius: 14, background: "var(--surface, #1b171d)", color: "var(--text, #f3eef5)", border: "1px solid var(--line, rgba(255,255,255,.14))", boxShadow: "0 8px 30px rgba(0,0,0,.35)", fontSize: 14, lineHeight: 1.45 }}>
          <p style={{ margin: "0 0 10px" }}>{t("Usamos cookies para medir o uso do site e dos anúncios. Você decide.")} <Link href="/privacidade" style={{ textDecoration: "underline", color: "inherit" }}>{t("Saiba mais")}</Link></p>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", flexWrap: "wrap" }}>
            <button type="button" className="ghost" onClick={() => decide("denied")}>{t("Só os essenciais")}</button>
            <button type="button" onClick={() => decide("granted")}>{t("Aceitar")}</button>
          </div>
        </div>
      )}
    </>
  );
}
