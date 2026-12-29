(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const form = $('admin-key-form');
  if (!form) return;

  const status = $('admin-status');
  const loadButton = $('admin-load');
  const csvButton = $('admin-csv');
  const wrap = $('admin-table-wrap');
  const tbody = $('admin-rows');
  const countEl = $('admin-count');
  const modes = { individual: 'Individual income tax', company: 'Company income tax', vat: 'VAT', payroll: 'Payroll deductions' };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let rows = [];

  const dateLabel = iso => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? String(iso || '') : d.toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short' });
  };

  const cell = (text, href) => {
    if (href) return `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(text)}</a>`;
    return esc(text);
  };

  const render = () => {
    tbody.replaceChildren();
    for (const row of rows) {
      const tr = document.createElement('tr');
      const siteHref = /^https?:\/\//i.test(row.website || '') ? row.website : '';
      tr.innerHTML = `<td>${esc(dateLabel(row.created_at))}</td>`
        + `<td>${cell(row.site_name || '')}</td>`
        + `<td>${cell(row.website || '—', siteHref)}</td>`
        + `<td>${esc(modes[row.mode] || row.mode || '')}</td>`
        + `<td>${row.email ? `<a href="mailto:${esc(row.email)}">${esc(row.email)}</a>` : '—'}</td>`;
      tbody.appendChild(tr);
    }
    wrap.hidden = false;
    countEl.textContent = `${rows.length} sign-up${rows.length === 1 ? '' : 's'} recorded.`;
    csvButton.disabled = rows.length === 0;
  };

  const csvCell = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const downloadCsv = () => {
    const header = ['Date', 'Website / business', 'Website address', 'Starting calculator', 'Contact email'];
    const lines = [header.map(csvCell).join(',')];
    for (const row of rows) {
      lines.push([dateLabel(row.created_at), row.site_name || '', row.website || '', modes[row.mode] || row.mode || '', row.email || ''].map(csvCell).join(','));
    }
    const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `orderly-books-embed-signups-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const key = String(new FormData(form).get('adminKey') || '').trim();
    if (!key) { status.textContent = 'Enter your access key first.'; return; }
    loadButton.disabled = true;
    loadButton.textContent = 'Loading…';
    status.textContent = 'Loading sign-ups…';
    try {
      const response = await fetch('/api/embed-signups-admin', { headers: { 'x-admin-key': key } });
      const data = await response.json().catch(() => ({}));
      if (response.ok && data.ok) {
        rows = Array.isArray(data.rows) ? data.rows : [];
        render();
        status.textContent = '';
      } else {
        status.textContent = data.error || 'Could not load sign-ups.';
      }
    } catch {
      status.textContent = 'Could not reach the sign-up service.';
    } finally {
      loadButton.disabled = false;
      loadButton.textContent = 'Load sign-ups';
    }
  });

  csvButton.addEventListener('click', downloadCsv);
})();
