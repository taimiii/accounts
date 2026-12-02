// stockreturn.js - adds "Purchase Return" to the Purchases & Stock screen (stock.html):
// a button next to "New purchase" and a third option in the Purchases / Stock dropdown.
// Loaded by one line at the end of stock.html:  <script src="stockreturn.js"></script>
(function () {
  const LABEL = 'Purchase Return';          // change the wording here
  const PAGE = 'purchasereturn.html';
  const VALUE = '__purchase_return';
  const txt = e => String(e.textContent || '').trim().toLowerCase();

  function addButton() {
    if (document.getElementById('prBtn')) return;
    const nb = Array.from(document.querySelectorAll('button')).find(b => txt(b).indexOf('new purchase') === 0);
    if (!nb) return;
    let wrap = nb.parentNode;
    if (!wrap.dataset || !wrap.dataset.prWrap) {   // put both buttons in one row
      wrap = document.createElement('div'); wrap.dataset.prWrap = '1'; wrap.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap';
      nb.parentNode.insertBefore(wrap, nb); wrap.appendChild(nb); nb.style.flex = '1 1 150px';
    }
    const b = document.createElement('button');
    b.id = 'prBtn'; b.type = 'button'; b.className = nb.className; b.textContent = LABEL; b.style.flex = '1 1 150px';
    b.onclick = () => { location.href = PAGE; };
    wrap.appendChild(b);
  }

  function addOption() {
    const sel = Array.from(document.querySelectorAll('select')).find(s => {
      const t = Array.from(s.options).map(txt); return t.indexOf('purchases') > -1 && t.indexOf('stock') > -1;
    });
    if (!sel) return;
    if (!sel.dataset.prHooked) {
      sel.dataset.prHooked = '1'; sel.dataset.prPrev = sel.value;
      sel.addEventListener('change', e => {
        if (sel.value !== VALUE) { sel.dataset.prPrev = sel.value; return; }
        e.stopImmediatePropagation();                       // the screen's own list code does not run for this choice
        sel.value = sel.dataset.prPrev || sel.options[0].value;   // the dropdown shows the old choice if you come back
        location.href = PAGE;
      }, true);
    }
    if (!Array.from(sel.options).some(o => o.value === VALUE)) {
      const o = document.createElement('option'); o.value = VALUE; o.textContent = LABEL; sel.appendChild(o);
    }
  }

  function run() { try { addButton(); addOption(); } catch (e) { /* never break the screen */ } }
  run();
  document.addEventListener('DOMContentLoaded', run);
  new MutationObserver(run).observe(document.documentElement, { childList: true, subtree: true });   // also works if the screen redraws itself
})();
