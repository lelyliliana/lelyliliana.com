/* Shared by the public resources and Mi Cocina en familia. Keep the QR and key paired. */
(() => {
  'use strict';
  const imageUrl = new URL('../img/cafe-breb.webp', document.currentScript.src).href;
  const key = '@leli56103';
  for (const host of document.querySelectorAll('leli-cafe')) {
    if (host.shadowRoot) continue;
    const root = host.attachShadow({mode:'open'});
    root.innerHTML = `
      <style>
        :host {display:block;margin:0 auto 32px;padding:0 12px;max-width:400px;text-align:center;
          --tone:var(--color-primary,#28583f);--surface:var(--color-background,#fffefa);
          --line-cafe:var(--color-border,#e2dbcd);--soft:var(--color-light,#f4eee3);
          --body-cafe:var(--color-text,#284332);color:var(--body-cafe);font:14px/1.5 system-ui,sans-serif}
        :host([recetario]) {margin:0 auto;padding:0 0 calc(48px + env(safe-area-inset-bottom,0px))}
        * {box-sizing:border-box}
        details {scroll-margin:100px 0 72px}
        :host([recetario]) details {scroll-margin:10px 0 16px}
        summary,button,.paypal {min-height:44px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:7px;
          border-radius:24px;font:600 14px/1.35 system-ui,sans-serif;color:var(--tone);padding:9px 15px}
        summary {list-style:none;border:1px solid var(--line-cafe);background:var(--surface)}
        summary::-webkit-details-marker {display:none}
        summary:hover,details[open] summary {background:var(--soft)}
        :host([recetario]) summary {font-size:13px;padding:8px 12px}
        summary::after {content:"";width:6px;height:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:translateY(-2px) rotate(45deg);margin-left:3px}
        details[open] summary::after {transform:translateY(2px) rotate(225deg)}
        svg {flex:none;color:var(--color-accent-dark,#a65332)}
        .card {margin:12px auto 0;background:var(--surface);border:1px solid var(--line-cafe);padding:16px 10px 12px;border-radius:18px;max-width:360px}
        strong {font-size:17px;color:var(--tone)}
        p {margin:5px auto;max-width:32ch;text-wrap:pretty}
        .paypal {display:flex;max-width:280px;margin:12px auto 0;gap:6px;text-decoration:none;
          background:#ffda65;color:#10295b;transition:background .15s}
        .paypal:hover {background:#ffcf3b}
        .paypal svg {color:inherit}
        .method {display:flex;align-items:center;gap:9px;justify-content:center;margin:16px auto 4px;
          color:var(--tone);font-weight:650;font-size:14px}
        .method::before,.method::after {content:"";height:1px;background:var(--line-cafe);flex:1}
        .key {display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;margin:6px auto 2px}
        .qr {position:relative;display:block;width:min(100%,292px);aspect-ratio:1;margin:12px auto 4px;overflow:hidden;background:white;border-radius:8px}
        .qr[hidden] {display:none}
        /* Show the square with its white quiet zone from the original 862 x 1536 bank image. */
        img {position:absolute;width:127.893%;height:auto;left:-13.947%;top:-42.285%;max-width:none}
        input {display:block;margin:0;width:12ch;max-width:100%;border:0;background:transparent;color:inherit;text-align:center;
          font:600 18px/1.6 ui-monospace,monospace;padding:6px 0;user-select:all}
        button {background:var(--tone);color:var(--surface);border:0;min-width:116px}
        :focus-visible {outline:3px solid var(--color-accent,#a65332);outline-offset:3px}
        [role=status] {font-size:13px;margin:6px auto 0}
        [role=status]:empty {margin:0}
        @media print {:host {display:none}}
      </style>
      <details>
        <summary><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h14v4a7 7 0 0 1-14 0zM17 10h2a3 3 0 0 1 0 6h-2M2 21h18M7 6c1-2-1-2 0-4M12 6c1-2-1-2 0-4"/></svg>¿Te sirvió? Invítame a un café</summary>
        <div class="card">
          <strong>Gracias por tu apoyo</strong>
          <p>Tu aporte es voluntario. Elige el monto.</p>
          <div class="method">Internacional · USD</div>
          <a class="paypal" href="https://www.paypal.com/ncp/payment/KBYMK5ES7XE3W" target="_blank" rel="noopener noreferrer" aria-label="Aportar con PayPal en dólares, abre en otra pestaña">
            Aportar con PayPal
            <svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 15 15 5M5 5h10v10"/></svg>
          </a>
          <div class="method">Colombia · Bre-B en COP</div>
          <p>Copia la llave o escanea el QR de Bancolombia.</p>
          <div class="key">
            <input aria-label="Llave Bre-B de Bancolombia" readonly spellcheck="false">
            <button type="button">Copiar llave</button>
          </div>
          <p role="status" aria-live="polite"></p>
          <a class="qr" target="_blank" rel="noopener noreferrer" aria-label="Abrir el QR de Bancolombia a tamaño completo">
            <img referrerpolicy="no-referrer" alt="QR Bre-B de Bancolombia para un aporte voluntario">
          </a>
        </div>
      </details>`;
    const find = selector => root.querySelector(selector);
    const panel = find('details'), field = find('input'), image = find('img'), status = find('[role=status]');
    // Keep the floating shortcut clear of the payment controls and QR on small screens.
    const backToTop = host.hasAttribute('recetario') && document.getElementById('backToTop');
    if (backToTop && 'IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        backToTop.style.visibility = entry.isIntersecting ? 'hidden' : '';
      }).observe(find('.card'));
    }
    field.value = key;
    field.addEventListener('click', () => field.select());
    find('.qr').href = imageUrl;
    image.addEventListener('error', () => {
      find('.qr').hidden = true;
      status.textContent = 'El QR no cargó. Puedes usar la llave.';
    });
    panel.addEventListener('toggle', () => {
      if (!panel.open) { status.textContent = ''; return; }
      if (!image.hasAttribute('src')) image.src = imageUrl;
      panel.scrollIntoView({block:panel.offsetHeight + (backToTop ? 24 : 160) > window.innerHeight ? 'start' : 'nearest', behavior:'instant'});
    });
    find('button').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(key);
      } catch {
        field.focus();
        field.select();
        // Apps Script can disallow Clipboard API writes inside its embedded frame.
        let copied = false;
        try { copied = document.execCommand('copy'); } catch {}
        if (!copied) {
          status.textContent = 'Mantén pulsada la llave y elige Copiar.';
          return;
        }
      }
      status.textContent = 'Llave copiada.';
    });
  }
})();
