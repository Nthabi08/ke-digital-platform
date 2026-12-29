const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Intrinsic sizes of gallery images, used to reserve space and prevent layout shift.
const IMAGE_SIZES = {
  'assets/orderly-books-hero-cover.webp': [1200, 675],
  'assets/orderly-books-dashboard.webp': [1200, 763],
  'assets/orderly-books-invoices.webp': [1200, 763],
  'assets/orderly-books-ledger.webp': [1200, 763],
  'assets/orderly-books-sars-working-papers.webp': [1200, 763],
  'assets/orderly-books-reports.webp': [1200, 763],
  'assets/orderly-books-catch-up.webp': [1200, 763],
  'assets/orderly-books-plans.webp': [1200, 763],
  'assets/orderly-books-mobile.webp': [600, 1298],
  'assets/ftf-feature-graphic-1024x500.webp': [1024, 500],
  'assets/ftf-screenshot-home-1080x1920.webp': [720, 1280],
  'assets/ftf-screenshot-features-1080x1920.webp': [720, 1280]
};

async function getProducts() {
  try {
    const r = await fetch('products.json');
    if (!r.ok) throw Error();
    return await r.json();
  } catch {
    return [];
  }
}

function productLogo(p, large = false) {
  if (!p.logo) return '';
  const size = large ? 130 : 92;
  return `<div class="product-logo-wrap${large ? ' product-logo-large' : ''}"><img class="product-logo-image" src="${esc(p.logo)}" alt="${esc(p.logoAlt || `${p.shortName || p.name} logo`)}" width="${size}" height="${size}"${large ? '' : ' loading="lazy"'} decoding="async"></div>`;
}

function card(p) {
  return `<a class="product-card" href="/product?product=${encodeURIComponent(p.slug)}" aria-label="View ${esc(p.name)}"><div class="product-art">${productLogo(p)}</div><div class="product-content"><span class="product-kicker">${esc(p.category)}</span><h3 class="product-title">${esc(p.shortName)}</h3><p class="product-description">${esc(p.summary)}</p><div class="product-meta"><span class="status ${esc(p.statusClass || '')}">${esc(p.status)}</span><span class="card-arrow" aria-hidden="true">&rsaquo;</span></div></div></a>`;
}

async function initHome() {
  const grid = $('#product-grid');
  if (!grid) return;
  const products = await getProducts();
  const search = $('#product-search'), filter = $('#category-filter');
  function render() {
    const q = (search?.value || '').toLowerCase().trim(), cat = filter?.value || 'all';
    const found = products.filter(p => (cat === 'all' || p.category === cat) && [p.name, p.category, p.summary, p.description].join(' ').toLowerCase().includes(q));
    grid.innerHTML = found.length ? found.map(card).join('') : '<div class="empty-state">No products match that search.</div>';
  }
  search?.addEventListener('input', render);
  filter?.addEventListener('change', render);
  render();
}

async function initProduct() {
  const root = $('#product-detail');
  if (!root) return;
  const slug = new URLSearchParams(location.search).get('product');
  const p = (await getProducts()).find(x => x.slug === slug);
  if (!p) {
    root.innerHTML = '<div class="content-page"><h1>Product not found</h1><p>This product page is not available.</p><a class="text-link" href="/products">Return to products</a></div>';
    return;
  }
  document.title = `${p.name} | Karolo Entle Group`;
  const docs = (p.documents || []).map(d => `<a class="resource-link" href="${esc(d.url)}"${String(d.url).startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : ''}><strong>${esc(d.label)}</strong><span>Open document</span></a>`).join('');
  const images = (p.images || []).map((src, i) => {
    const dims = IMAGE_SIZES[src] || [1200, 763];
    return `<figure class="gallery-item"><img loading="lazy" decoding="async" width="${dims[0]}" height="${dims[1]}" src="${esc(src)}" alt="${esc(p.shortName)} screenshot ${i + 1}"></figure>`;
  }).join('');
  const offers = (p.offers || []).map(o => `<section class="offer-banner"><p class="eyebrow"><span></span>${esc(o.eyebrow || 'Special offer')}</p><h2>${esc(o.title)}</h2><p>${esc(o.description)}</p><div class="offer-banner-actions"><a class="button button-gold" href="${esc(o.ctaUrl)}"><strong>${esc(o.ctaLabel)}</strong><span aria-hidden="true">&rarr;</span></a>${o.sourceUrl ? `<a class="text-link light-text-link" href="${esc(o.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(o.sourceLabel || 'View the offer')}</a>` : ''}</div>${(o.points || []).length ? `<ul class="offer-banner-points">${o.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</section>`).join('');
  root.innerHTML = `<div class="page-hero"><p class="eyebrow light"><span></span>${esc(p.category)} / KE Product</p><h1>${esc(p.shortName)}</h1><p>${esc(p.description)}</p><span class="status ${esc(p.statusClass || '')}">${esc(p.status)}</span></div>
<section class="product-detail"><div class="detail-art">${productLogo(p, true)}</div><div class="detail-main"><p class="product-kicker">Product information</p><h2 class="product-title">${esc(p.name)}</h2><p>${esc(p.description)}</p><h3>What it offers</h3><ul>${(p.features || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul><h3>Availability</h3><p>${(p.platforms || []).map(esc).join(' | ') || 'Details to be confirmed.'}</p><h3>Resources</h3><div class="detail-links">${docs || '<div class="resource-link"><strong>Documents coming soon</strong><span>Product documents will be published here when available.</span></div>'}<a class="resource-link" href="/support"><strong>Support and enquiries</strong><span>Contact KE Group for help</span></a><a class="resource-link" href="/products"><strong>All products</strong><span>Back to KE products</span></a></div></div></section>
${offers}
${images ? `<section class="section-wrap gallery-section"><div class="section-heading"><div><p class="eyebrow"><span></span>Product visuals</p><h2>See the product.</h2></div></div><div class="product-gallery">${images}</div></section>` : ''}`;
}

function initTaxEmbedSignup() {
  const form = $('#tax-embed-form');
  if (!form) return;
  const snippetEl = $('#tax-embed-snippet');
  const status = $('#tax-embed-status');
  const openLink = $('#open-tax-embed-email');
  const base = 'https://digital.kegroupko.co.za/embed/tax-calculator';
  const modes = { individual: 'Individual income tax', company: 'Company income tax', vat: 'VAT', payroll: 'Payroll deductions' };

  const snippet = () => {
    const d = new FormData(form);
    const site = String(d.get('siteName') || '').trim().replace(/[<>/]/g, '').replace(/--/g, '-').slice(0, 120);
    const url = String(d.get('website') || '').trim().slice(0, 240);
    const mode = modes[d.get('mode')] ? d.get('mode') : 'individual';
    const comment = site ? `<!-- Orderly Books free tax calculator${url ? ` for ${url}` : ''} -->\n` : '';
    return `${comment}<iframe title="Free South African tax calculator by Orderly Books" src="${base}?mode=${mode}" width="100%" height="820" style="border:0;border-radius:12px;max-width:1080px;" loading="lazy"></iframe>`;
  };

  const emailBody = () => {
    const d = new FormData(form);
    return `Hello Karolo Entle Group,\n\nI would like to enquire about custom branding for the free Orderly Books embeddable tax calculator.\n\nWebsite / business name: ${String(d.get('siteName') || '').trim() || '[your website name]'}\nWebsite address: ${String(d.get('website') || '').trim() || '[your website address]'}\nStarting calculator: ${modes[d.get('mode')] || modes.individual}\nContact email: ${String(d.get('email') || '').trim() || '[your email address]'}\n\nKind regards`;
  };

  const sync = () => {
    if (snippetEl) snippetEl.textContent = snippet();
    if (openLink) openLink.href = `mailto:kegroupko@outlook.com?subject=${encodeURIComponent('Orderly Books free tax calculator embed')}&body=${encodeURIComponent(emailBody())}`;
  };
  form.addEventListener('input', sync);
  form.addEventListener('change', sync);
  sync();

  const saveButton = $('#save-tax-embed-signup');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const d = new FormData(form);
    const siteName = String(d.get('siteName') || '').trim().slice(0, 120);
    const website = String(d.get('website') || '').trim().slice(0, 240);
    const mode = modes[d.get('mode')] ? d.get('mode') : 'individual';
    const email = String(d.get('email') || '').trim().slice(0, 160);
    if (!siteName) {
      if (status) status.textContent = 'Please enter your website or business name first.';
      form.elements.siteName?.focus();
      return;
    }
    if (saveButton) { saveButton.disabled = true; saveButton.textContent = 'Saving…'; }
    if (status) status.textContent = 'Saving your sign-up…';
    try {
      const response = await fetch('/api/embed-signups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ siteName, website, mode, email })
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && data.ok) {
        if (status) status.textContent = 'Sign-up saved. Your embed snippet is ready below — copy it and paste it into your site.';
      } else if (response.status === 503) {
        if (status) status.textContent = 'Your embed snippet is ready below. Sign-up storage is not configured yet — email kegroupko@outlook.com to register.';
      } else {
        if (status) status.textContent = data.error || 'Could not save your sign-up right now. Your embed snippet is still ready below.';
      }
    } catch {
      if (status) status.textContent = 'Could not reach the sign-up service. Your embed snippet is still ready below.';
    } finally {
      if (saveButton) { saveButton.disabled = false; saveButton.textContent = 'Save my sign-up'; }
    }
  });

  $('#copy-tax-embed-snippet')?.addEventListener('click', async () => {
    const text = snippet();
    try {
      await navigator.clipboard.writeText(text);
      if (status) status.textContent = 'Embed snippet copied. Paste it into the HTML of your website.';
    } catch {
      try {
        const range = document.createRange();
        range.selectNodeContents(snippetEl);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        const ok = document.execCommand('copy');
        selection.removeAllRanges();
        if (status) status.textContent = ok ? 'Embed snippet copied. Paste it into the HTML of your website.' : 'Select the snippet above and press Ctrl+C to copy it.';
      } catch {
        if (status) status.textContent = 'Select the snippet above and press Ctrl+C to copy it.';
      }
    }
  });
}

function initContactForm() {
  const form = $('#contact-form');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(form);
    const name = String(d.get('name') || '').trim().slice(0, 120);
    const email = String(d.get('email') || '').trim().slice(0, 160);
    const product = String(d.get('product') || 'General enquiry').trim().slice(0, 80);
    const message = String(d.get('message') || '').trim().slice(0, 4000);
    const subject = encodeURIComponent(`[${product}] Website enquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nProduct: ${product}\n\nMessage:\n${message}`);
    window.location.href = `mailto:kegroupko@outlook.com?subject=${subject}&body=${body}`;
  });
}

const toggle = $('.menu-toggle');
if (toggle) {
  const nav = $('#primary-nav');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
}
$('#year') && ($('#year').textContent = new Date().getFullYear());
initHome();
initProduct();
initTaxEmbedSignup();
initContactForm();
