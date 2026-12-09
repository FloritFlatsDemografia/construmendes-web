/* Construmendes Engenharia – medição de contatos (Google Ads) e aviso de cookies (LGPD)

   - A etiqueta do Google só carrega depois que o visitante clica em "Aceitar".
   - "Aceitar" e "Recusar" têm o mesmo peso; a escolha fica guardada no navegador
     e pode ser mudada em qualquer elemento com o atributo data-cookies.
   - Conta como contato (conversão): abrir o WhatsApp, tocar no telefone, clicar
     no e-mail ou enviar o formulário de orçamento (que abre o WhatsApp). */
(() => {
  const ADS_ID = 'AW-18544243249';
  const CONVERSAO = 'AW-18544243249/-VOSCJvU8sgdELHkyopF';
  const CHAVE = 'cm-cookies';

  const ler = () => { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } };
  const gravar = (v) => { try { localStorage.setItem(CHAVE, v); } catch (e) {} };

  let ativa = false;
  function carregaEtiqueta() {
    if (ativa) return;
    ativa = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('consent', 'default', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'denied', analytics_storage: 'denied' });
    gtag('js', new Date());
    gtag('config', ADS_ID);
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ADS_ID;
    document.head.appendChild(s);
  }

  function contato() {
    if (ativa && window.gtag) gtag('event', 'conversion', { send_to: CONVERSAO, transport_type: 'beacon' });
  }

  // Cliques em WhatsApp, telefone e e-mail, em qualquer parte da página
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    const h = a.getAttribute('href') || '';
    if (h.startsWith('https://wa.me/') || h.startsWith('https://api.whatsapp.com/') || h.startsWith('tel:') || h.startsWith('mailto:')) contato();
  }, true);

  // Formulário de orçamento (abre o WhatsApp): conta só se os campos obrigatórios estiverem preenchidos
  document.addEventListener('submit', (e) => {
    const f = e.target;
    if (!f || f.id !== 'form') return;
    const cheio = (id) => { const el = f.querySelector(id); return !el || el.value.trim() !== ''; };
    if (cheio('#f-nome') && cheio('#f-msg')) contato();
  }, true);

  // Aviso de cookies
  const CSS = '.cookies{position:fixed;left:1rem;right:1rem;bottom:1rem;z-index:9999;max-width:34rem;margin-inline:auto;background:#fff;color:#18293A;border:1px solid #D5DEE6;border-radius:4px;box-shadow:0 10px 40px #18293A33;padding:1.1rem 1.2rem;font:400 .95rem/1.45 Archivo,system-ui,sans-serif}'
    + '.cookies p{margin:0 0 .9rem;max-width:none;color:#18293A;font-size:.95rem}.cookies a{color:inherit}'
    + '.cookies div{display:flex;gap:.6rem}.cookies button{flex:1;font:600 .95rem/1 Archivo,system-ui,sans-serif;padding:.85em 1em;border-radius:2px;border:1.5px solid #027DC3;background:transparent;color:#027DC3;cursor:pointer}'
    + '.cookies button:hover,.cookies button:focus-visible{background:#027DC3;color:#fff}';

  function mostraAviso() {
    if (document.querySelector('.cookies')) return;
    if (!document.getElementById('cookies-css')) {
      const st = document.createElement('style');
      st.id = 'cookies-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    const box = document.createElement('div');
    box.className = 'cookies';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Aviso de cookies');
    box.innerHTML = '<p>Usamos cookies do Google Ads só para saber quantos contatos chegam pelos nossos anúncios. Você pode aceitar ou recusar; o site funciona igual. <a href="/privacidade.html#cookies">Saiba mais</a>.</p>'
      + '<div><button type="button" data-escolha="nao">Recusar</button><button type="button" data-escolha="sim">Aceitar</button></div>';
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-escolha]');
      if (!b) return;
      const v = b.dataset.escolha;
      const antes = ler();
      gravar(v);
      box.remove();
      if (v === 'sim') carregaEtiqueta();
      else if (antes === 'sim' && ativa) location.reload(); // descarrega a etiqueta
    });
    document.body.appendChild(box);
  }

  // Reabrir a escolha (link "preferências de cookies" na política)
  document.addEventListener('click', (e) => {
    const el = e.target.closest && e.target.closest('[data-cookies]');
    if (!el) return;
    e.preventDefault();
    mostraAviso();
  });

  const escolha = ler();
  if (escolha === 'sim') carregaEtiqueta();
  else if (escolha !== 'nao') {
    if (document.body) mostraAviso();
    else document.addEventListener('DOMContentLoaded', mostraAviso);
  }
})();
