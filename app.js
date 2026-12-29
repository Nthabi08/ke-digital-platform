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

function initTaxAffiliateEmail() {
  const form = $('#tax-affiliate-email-form');
  if (!form) return;
  const status = $('#tax-affiliate-email-status');
  const openLink = $('#open-tax-affiliate-email');
  const fields = ['company', 'siteName', 'website', 'audience', 'marketing'];
  const message = () => {
    const d = new FormData(form);
    return `Hello TaxTim,\n\nI would like to register as a TaxTim affiliate and get the free embeddable tax widget link for my website.\n\nCompany name and industry: ${String(d.get('company') || '').trim() || '[your company name and industry]'}\nName of website / app / mailing list: ${String(d.get('siteName') || '').trim() || '[name of your website / app / mailing list]'}\nWebsite address: ${String(d.get('website') || '').trim() || '[website address]'}\nSize of active user base / monthly traffic / mailing list: ${String(d.get('audience') || '').trim() || '[size of active user base / monthly traffic / mailing list]'}\nHow I intend to market / share TaxTim, to whom and how: ${String(d.get('marketing') || '').trim() || '[how you intend to market / share TaxTim, to whom and how]'}\n\nBy writing to you I agree to the TaxTim affiliate terms and conditions (https://www.taxtim.com/za/affiliate-signup).\n\nKind regards`;
  };
  const syncLink = () => {
    if (openLink) openLink.href = `mailto:marketing@taxtim.com?subject=${encodeURIComponent('TaxTim affiliate signup — free tax widgets')}&body=${encodeURIComponent(message())}`;
  };
  fields.forEach(name => form.elements[name]?.addEventListener('input', syncLink));
  syncLink();
  $('#copy-tax-affiliate-email')?.addEventListener('click', async () => {
    const text = message();
    try {
      await navigator.clipboard.writeText(text);
      if (status) status.textContent = 'Email text copied. Paste it into an email to marketing@taxtim.com.';
    } catch {
      if (status) status.textContent = 'Clipboard unavailable here — use “Open in email app” or select and copy the message from your email app.';
      syncLink();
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
initTaxAffiliateEmail();
initContactForm();
