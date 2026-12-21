// Mini motor para mostrar las pantallas de Vitta fuera del lienzo de diseño.
(function () {
  class DCLogic {
    constructor(p) { this.props = p || {}; this.state = {}; }
    setState(s) { Object.assign(this.state, s); render(); }
  }
  let comp, tpl, host;

  function look(expr, scope) {
    expr = expr.trim();
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return Number(expr);
    return expr.split('.').reduce((o, k) => (o == null ? undefined : o[k]), scope);
  }
  const ONLY = /^\s*\{\{([^}]*)\}\}\s*$/;
  const ANY = /\{\{([^}]*)\}\}/g;
  const fill = (s, scope) => s.replace(ANY, (_, e) => { const v = look(e, scope); return v == null ? '' : String(v); });

  function walk(node, scope) {
    if (node.nodeType === 3) { if (node.data.includes('{{')) node.data = fill(node.data, scope); return; }
    if (node.nodeType !== 1) return;
    const tag = node.tagName.toLowerCase();
    if (tag === 'sc-for') {
      const list = look((node.getAttribute('list') || '').replace(/[{}]/g, ''), scope) || [];
      const as = node.getAttribute('as');
      const frag = document.createDocumentFragment();
      list.forEach(item => {
        const s = Object.assign(Object.create(scope), { [as]: item });
        [...node.childNodes].forEach(c => { const k = c.cloneNode(true); frag.appendChild(k); walk(k, s); });
      });
      node.replaceWith(frag); return;
    }
    if (tag === 'sc-if') {
      const v = look((node.getAttribute('value') || '').replace(/[{}]/g, ''), scope);
      if (!v) { node.remove(); return; }
      const frag = document.createDocumentFragment();
      [...node.childNodes].forEach(c => frag.appendChild(c));
      const kids = [...frag.childNodes];
      node.replaceWith(frag); kids.forEach(k => walk(k, scope)); return;
    }
    for (const a of [...node.attributes]) {
      if (!a.value.includes('{{')) continue;
      if (/^on/i.test(a.name)) {
        const m = a.value.match(ONLY); const fn = m && look(m[1], scope);
        node.removeAttribute(a.name);
        if (typeof fn === 'function') node.addEventListener(a.name.slice(2).toLowerCase(), fn);
      } else {
        const m = a.value.match(ONLY);
        const v = m ? look(m[1], scope) : fill(a.value, scope);
        if (v === false || v == null) node.removeAttribute(a.name);
        else node.setAttribute(a.name, v === true ? '' : v);
      }
    }
    [...node.childNodes].forEach(c => walk(c, scope));
  }

  function render() {
    const scroll = [...host.querySelectorAll('*')].map(e => e.scrollTop);
    const vals = comp.renderVals ? comp.renderVals() : {};
    const frag = tpl.content.cloneNode(true);
    [...frag.childNodes].forEach(n => walk(n, vals));
    host.replaceChildren(frag);
    [...host.querySelectorAll('*')].forEach((e, i) => { if (scroll[i]) e.scrollTop = scroll[i]; });
  }

  function fit() {
    const phone = innerWidth < 700;
    const z = phone ? innerWidth / 390 : 1;
    document.documentElement.style.setProperty('--z', z);
    const page = document.body.dataset.flow === 'page';
    const vh = phone ? (page ? Math.max(844, innerHeight / z) : innerHeight / z) : 844;
    document.documentElement.style.setProperty('--vh', vh + 'px');
    document.body.classList.toggle('phone', phone);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const src = document.querySelector('script[type="text/x-dc"]');
    const Component = new Function('DCLogic', src.textContent + '\nreturn Component;')(DCLogic);
    comp = new Component({});
    tpl = document.getElementById('screen-tpl');
    host = document.getElementById('screen');
    fit(); render();
    addEventListener('resize', fit);
  });
})();
