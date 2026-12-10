import Script from "next/script";

const PROPERTY_ID = process.env.NEXT_PUBLIC_TAWK_PROPERTY_ID;
const WIDGET_ID = process.env.NEXT_PUBLIC_TAWK_WIDGET_ID;

/**
 * Tawk.to live chat — floats bottom-right on every page by default (that
 * positioning is controlled from the Tawk.to dashboard, not here). Renders
 * nothing if the env vars aren't set, so a missing config never breaks the
 * site. The same property/widget ID should back the apps' chat button
 * (see lib/core/tawk_config.dart in the nikowirra-app repo).
 */
export function TawkWidget() {
  if (!PROPERTY_ID || !WIDGET_ID) return null;
  return (
    <Script id="tawk-to" strategy="afterInteractive">
      {`
        var Tawk_API = Tawk_API || {};
        var Tawk_LoadStart = new Date();
        (function () {
          var s1 = document.createElement("script"), s0 = document.getElementsByTagName("script")[0];
          s1.async = true;
          s1.src = "https://embed.tawk.to/${PROPERTY_ID}/${WIDGET_ID}";
          s1.charset = "UTF-8";
          s1.setAttribute("crossorigin", "*");
          s0.parentNode.insertBefore(s1, s0);
        })();
      `}
    </Script>
  );
}
