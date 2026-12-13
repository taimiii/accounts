// export.js - shared Excel and print buttons. Load after api.js:  <script src="export.js"></script>
// Exporter.excel({ what, file, sheet, cols:[{l,k,num}], rows })  - needs the "export" permission, logged with logExport
// Exporter.print({ title, sub, cols, rows, total, landscape })    - opens the print dialog (Android: choose "Save as PDF")
const Exporter = (function () {
  const XLSX_URL = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
  let loading = null, styled = false;

  function loadXlsx() {   // the Excel library is fetched only when someone taps Excel
    if (typeof XLSX !== 'undefined') return Promise.resolve();
    if (!loading) loading = new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = XLSX_URL; s.onload = ok;
      s.onerror = () => { loading = null; no(new Error('Excel library did not load. Check your internet.')); };
      document.head.appendChild(s);
    });
    return loading;
  }
  const stamp = () => new Date().toISOString().slice(0, 10);
  const slug = t => String(t || '').replace(/\W+/g, '-');
  const fmt = (c, v) => v === '' || v === null || v === undefined ? '' : (c.num && !isNaN(Number(v)) ? Number(v).toLocaleString('en-PK', { maximumFractionDigits: 2 }) : String(v));

  function addStyle() {
    if (styled) return; styled = true;
    const s = document.createElement('style');
    s.textContent = '#exPrint{display:none}@media print{body.exprinting>*:not(#exPrint){display:none!important}body.exprinting #exPrint{display:block}}';
    document.head.appendChild(s);
  }

  async function excel(o) {
    if (typeof can === 'function' && !can('export')) throw new Error('Downloading is not enabled for your account.');
    if (!o.rows.length) throw new Error('Nothing to export.');
    await loadXlsx();
    await api('logExport', { what: o.what, rows: o.rows.length });
    const out = o.rows.map(r => { const x = {}; o.cols.forEach(c => { x[c.l] = r[c.k] === undefined ? '' : r[c.k]; }); return x; });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(out), String(o.sheet || 'Sheet1').slice(0, 31));
    XLSX.writeFile(wb, slug(o.file) + '-' + stamp() + '.xlsx');
  }

  async function print(o) {
    if (!o.rows.length) throw new Error('Nothing to print.');
    if (can('export')) await api('logExport', { what: o.title + ' (print)', rows: o.rows.length });
    addStyle();
    let host = document.getElementById('exPrint');
    if (!host) { host = document.createElement('div'); host.id = 'exPrint'; document.body.appendChild(host); }
    host.textContent = '';
    const w = document.createElement('div'); w.style.cssText = 'font-family:Arial,sans-serif;color:#111;background:#fff;padding:8px';
    const h = document.createElement('div'); h.textContent = o.title; h.style.cssText = 'font-size:16pt;font-weight:700';
    const d = document.createElement('div');
    d.textContent = (o.sub ? o.sub + '  |  ' : '') + new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    d.style.cssText = 'color:#555;margin:2px 0 10px';
    const t = document.createElement('table'); t.style.cssText = 'border-collapse:collapse;width:100%;font-size:10pt';
    const cell = (tag, text, num, bold) => {
      const c = document.createElement(tag); c.textContent = text;
      c.style.cssText = 'border:1px solid #999;padding:5px 7px;text-align:' + (num ? 'right' : 'left') + ';' + (bold || tag === 'th' ? 'font-weight:700;' : '') + (tag === 'th' ? 'background:#eee;' : '');
      return c;
    };
    const hr = document.createElement('tr'); o.cols.forEach(c => hr.appendChild(cell('th', c.l, c.num))); t.appendChild(hr);
    o.rows.forEach(r => { const tr = document.createElement('tr'); o.cols.forEach(c => tr.appendChild(cell('td', fmt(c, r[c.k]), c.num))); t.appendChild(tr); });
    if (o.total) { const tr = document.createElement('tr'); o.cols.forEach(c => tr.appendChild(cell('td', fmt(c, o.total[c.k]), c.num, true))); t.appendChild(tr); }
    w.append(h, d, t); host.appendChild(w);
    let pg = document.getElementById('exPage');
    if (!pg) { pg = document.createElement('style'); pg.id = 'exPage'; document.head.appendChild(pg); }
    pg.textContent = '@media print{@page{size:A4 ' + (o.landscape || o.cols.length > 6 ? 'landscape' : 'portrait') + ';margin:12mm}}';
    document.body.classList.add('exprinting');
    window.onafterprint = () => { document.body.classList.remove('exprinting'); host.textContent = ''; };
    setTimeout(() => window.print(), 150);
  }

  return { excel: excel, print: print };
})();
