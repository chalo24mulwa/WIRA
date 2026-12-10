import Script from "next/script";

// WIRRA's own Tawk.to property (separate from the account's other
// properties, e.g. Nuru Markets). Not a secret — it only identifies which
// widget to load. Same values back the apps' chat button (see
// lib/core/tawk_config.dart in the nikowirra-app repo).
const PROPERTY_ID = "6b1a5f790e170c43ec9d2a49";
const WIDGET_ID = "1k9fg9t80";

/**
 * Tawk.to live chat — floats bottom-right on every page by default (that
 * positioning is controlled from the Tawk.to dashboard, not here).
 */
export function TawkWidget() {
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
