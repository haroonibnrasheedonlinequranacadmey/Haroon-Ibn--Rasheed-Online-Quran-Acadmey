/* Haroon Ibn Rasheed Online Quran Academy — single WhatsApp launcher */
(function () {
  const PHONE = "923189842581";
  const WIDGET_ID = "hir-single-whatsapp";
  const OLD_SELECTORS = [
    ".academy-whatsapp-fab", ".teacher-whatsapp-fab",
    ".student-floating-whatsapp", ".floating-whatsapp",
    "[data-whatsapp-fab]"
  ].join(",");
  function mount() {
    // Remove every previous floating WhatsApp implementation before creating the new one.
    document.querySelectorAll(OLD_SELECTORS).forEach(el => el.remove());
    document.querySelectorAll('a[href*="wa.me/"]').forEach(el => {
      if (getComputedStyle(el).position === "fixed") el.remove();
    });
    // Reuse the one canonical launcher if this script is accidentally included twice.
    const old = document.getElementById(WIDGET_ID);
    if (old) old.remove();

    if (!document.getElementById("hir-whatsapp-style")) {
      const style = document.createElement("style");
      style.id = "hir-whatsapp-style";
      style.textContent = `
        #${WIDGET_ID}{position:fixed!important;right:22px!important;bottom:20px!important;z-index:2147483000!important;width:62px!important;height:62px!important;display:grid!important;place-items:center!important;border:3px solid #fff!important;border-radius:50%!important;background:#25D366!important;color:#fff!important;box-shadow:0 7px 22px rgba(0,0,0,.28)!important;text-decoration:none!important;line-height:1!important;transition:transform .18s ease,box-shadow .18s ease!important}
        #${WIDGET_ID}:hover{transform:translateY(-3px)!important;box-shadow:0 10px 26px rgba(0,0,0,.32)!important}
        #${WIDGET_ID} svg{display:block!important;width:36px!important;height:36px!important;fill:currentColor!important}
        @media(max-width:600px){#${WIDGET_ID}{right:15px!important;bottom:15px!important;width:56px!important;height:56px!important}#${WIDGET_ID} svg{width:32px!important;height:32px!important}}
        @media(prefers-reduced-motion:reduce){#${WIDGET_ID}{transition:none!important}}
      `;
      document.head.appendChild(style);
    }

    const link = document.createElement("a");
    link.id = WIDGET_ID;
    link.href = "https://wa.me/" + PHONE;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", "WhatsApp Haroon Ibn Rasheed Online Quran Academy");
    link.setAttribute("title", "WhatsApp us");
    link.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16.02 3.2A12.65 12.65 0 0 0 5.1 22.23L3.4 28.5l6.43-1.68A12.7 12.7 0 1 0 16.02 3.2Zm0 22.97c-2 0-3.96-.54-5.67-1.57l-.4-.24-3.82 1 1.02-3.72-.26-.42a10.26 10.26 0 1 1 9.13 4.95Zm5.63-7.68c-.31-.16-1.84-.91-2.12-1.01-.28-.1-.49-.16-.7.16-.21.31-.8 1.01-.98 1.22-.18.21-.36.23-.67.08-.31-.16-1.31-.48-2.49-1.53-.92-.82-1.54-1.84-1.72-2.15-.18-.31-.02-.48.14-.63.14-.14.31-.36.47-.54.16-.18.21-.31.31-.52.1-.21.05-.39-.03-.54-.08-.16-.7-1.69-.96-2.31-.25-.6-.5-.52-.7-.53h-.6c-.21 0-.54.08-.82.39-.28.31-1.08 1.06-1.08 2.59s1.11 3 1.26 3.21c.16.21 2.19 3.35 5.3 4.69.74.32 1.32.51 1.77.65.74.24 1.42.21 1.96.13.6-.09 1.84-.75 2.1-1.48.26-.73.26-1.35.18-1.48-.08-.13-.28-.21-.59-.36Z"/></svg>';
    document.body.appendChild(link);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})();
