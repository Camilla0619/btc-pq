import { ANATOMY_LAYERS, TICKER_ITEMS, SIGNATURE_ALGOS } from './data/static.js';
import { ANATOMY_LAYERS_EN, TICKER_ITEMS_EN, SIGNATURE_ALGOS_EN, CITATIONS_EN, GLOSSARY_TERMS_EN } from './data/static.en.js';
import { UI_COPY, detectLang, switchLang, withLang } from './i18n.js';

export const LANG = detectLang();
export { withLang, switchLang };

let cachedGlossary = null;
let cachedSources = null;

export function getLang() {
  return LANG;
}

export function getCopy() {
  return UI_COPY[LANG] || UI_COPY.zh;
}

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getStaticData() {
  if (LANG === 'en') {
    return {
      ANATOMY_LAYERS: ANATOMY_LAYERS_EN,
      TICKER_ITEMS: TICKER_ITEMS_EN,
      SIGNATURE_ALGOS: SIGNATURE_ALGOS_EN,
    };
  }
  return {
    ANATOMY_LAYERS,
    TICKER_ITEMS,
    SIGNATURE_ALGOS,
  };
}

export function dataPath(filename) {
  // Use localized EN json where available, gracefully falling back to primary data/
  const enSupported = new Set(['changelog.json', 'proposals.json', 'pulse.json']);
  return LANG === 'en' && enSupported.has(filename) ? `./data/en/${filename}` : `./data/${filename}`;
}

export async function loadJson(path) {
  const res = await fetch(path, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Failed to load ${path}: ${res.status}`);
  return res.json();
}

export async function getGlossaryTerms() {
  if (cachedGlossary) return cachedGlossary;
  try {
    const data = await loadJson('./data/glossary.json');
    cachedGlossary = data.terms || [];
  } catch {
    cachedGlossary = GLOSSARY_TERMS_EN || [];
  }
  return cachedGlossary;
}

export async function getSourcesData() {
  if (cachedSources) return cachedSources;
  try {
    cachedSources = await loadJson('./data/sources.json');
  } catch {
    cachedSources = { directories: [], pipeline: [], citations: CITATIONS_EN || {} };
  }
  return cachedSources;
}

export function applyCommonI18n() {
  const copy = getCopy();
  document.documentElement.lang = LANG === 'en' ? 'en' : 'zh-CN';

  const page = document.body.dataset.page;
  if (page && copy.pageTitles[page]) {
    document.title = copy.pageTitles[page];
  }

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (key && copy[key] !== undefined) {
      el.textContent = copy[key];
    }
  });

  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.dataset.i18nHtml;
    if (key && copy[key] !== undefined) {
      el.innerHTML = copy[key];
    }
  });

  document.querySelectorAll('[data-i18n-lab]').forEach((el) => {
    const key = el.dataset.i18nLab;
    const pair = copy[key];
    if (Array.isArray(pair) && pair.length === 2) {
      const span = el.querySelector('span');
      const strong = el.querySelector('strong');
      if (span) span.textContent = pair[0];
      if (strong) strong.textContent = pair[1];
    }
  });

  // Inject 中 / EN switch into .header-actions
  const headerActions = document.querySelector('.header-actions');
  if (headerActions && !headerActions.querySelector('.lang-switch')) {
    const switcher = document.createElement('div');
    switcher.className = 'lang-switch mono';
    switcher.setAttribute('role', 'group');
    switcher.setAttribute('aria-label', LANG === 'en' ? 'Language switch' : '切换中英文');
    switcher.innerHTML = `
      <button type="button" class="lang-btn ${LANG === 'zh' ? 'active' : ''}" data-set-lang="zh" aria-pressed="${LANG === 'zh'}">中</button>
      <span class="lang-sep" aria-hidden="true">/</span>
      <button type="button" class="lang-btn ${LANG === 'en' ? 'active' : ''}" data-set-lang="en" aria-pressed="${LANG === 'en'}">EN</button>
    `;
    switcher.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-set-lang]');
      if (!btn) return;
      const target = btn.dataset.setLang;
      if (target && target !== LANG) {
        switchLang(target);
      }
    });
    headerActions.insertBefore(switcher, headerActions.firstChild);
  }

  if (LANG === 'en') {
    document.querySelectorAll('a[href]').forEach((a) => {
      const href = a.getAttribute('href');
      if (href && href.startsWith('./') && href.includes('.html')) {
        a.setAttribute('href', withLang(href, 'en'));
      }
    });
  }
}

export function initActiveNav() {
  applyCommonI18n();
  const current = document.body.dataset.page;
  document.querySelectorAll('.main-nav a[data-nav]').forEach((a) => {
    if (a.dataset.nav === current) {
      a.classList.add('is-current');
      a.setAttribute('aria-current', 'page');
    }
  });
}

export function citeBadge(key) {
  const idxMap = {
    optech: '1',
    pqsb: '2',
    bips: '3',
    scams: '4',
    nist: '5',
    delving3166: '6',
    delving3338: '7',
    bip16: '8',
    bip141: '9',
    bip340: '10',
    bip341: '11',
  };
  const text = idxMap[key] || '?';
  const aria = LANG === 'en' ? `View primary source ${text}` : `查看一手出处 ${text}`;
  return `<button type="button" class="cite-btn" data-cite="${key}" aria-label="${aria}">[${text}]</button>`;
}

export function termLink(termQuery, displayText) {
  return `<button type="button" class="term-inline-btn" data-open-glossary="${escapeHtml(termQuery)}">${escapeHtml(displayText || termQuery)}</button>`;
}

export async function initCitationPopover() {
  const popover = document.getElementById('cite-popover');
  if (!popover) return;
  const copy = getCopy();
  const sources = await getSourcesData();
  const citations = sources.citations || {};
  let activeBtn = null;

  function show(btn) {
    const cite = citations[btn.dataset.cite];
    if (!cite) return;
    activeBtn = btn;
    popover.innerHTML = `
      <strong>${escapeHtml(cite.title)}</strong>
      <div>${escapeHtml(cite.note)}</div>
      <div class="mono" style="margin-top:8px;font-size:0.78rem;color:var(--text-muted);">${copy.citeChecked}${escapeHtml(cite.checked)}</div>
      <a href="${escapeHtml(cite.url)}" target="_blank" rel="noopener noreferrer">${copy.citeOpen}</a>
    `;
    popover.hidden = false;

    const rect = btn.getBoundingClientRect();
    const popRect = popover.getBoundingClientRect();
    let top = rect.bottom + 8;
    let left = rect.left - popRect.width / 2 + rect.width / 2;
    if (left < 12) left = 12;
    if (left + popRect.width > window.innerWidth - 12) {
      left = window.innerWidth - popRect.width - 12;
    }
    if (top + popRect.height > window.innerHeight - 12) {
      top = Math.max(12, rect.top - popRect.height - 8);
    }
    popover.style.top = `${top}px`;
    popover.style.left = `${left}px`;
  }

  function hide() {
    popover.hidden = true;
    activeBtn = null;
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.cite-btn');
    if (btn) {
      e.stopPropagation();
      if (activeBtn === btn && !popover.hidden) hide();
      else show(btn);
      return;
    }
    if (!e.target.closest('#cite-popover')) hide();
  });

  window.addEventListener('scroll', () => {
    if (!popover.hidden) hide();
  }, { passive: true });
}

export function renderEvidencePill(status, interactive = false, attrs = '') {
  const copy = getCopy();
  const map = {
    verified: { cls: 'ev-yes', text: copy.evVerified },
    yes: { cls: 'ev-yes', text: copy.evYes },
    no: { cls: 'ev-no', text: copy.evNo },
    pending: { cls: 'ev-pending', text: copy.evPending },
    unfound: { cls: 'ev-unfound', text: copy.evUnfound },
    na: { cls: 'ev-na', text: copy.evNa },
  };
  const cfg = map[status] || map.pending;
  if (interactive) {
    return `<button type="button" class="ev-pill ev-pill-btn ${cfg.cls}" ${attrs}>${cfg.text}</button>`;
  }
  return `<span class="ev-pill ${cfg.cls}">${cfg.text}</span>`;
}

/* -----------------------------------------------------------
   Upgraded Contextual Slide-Over Glossary Drawer (40+ Terms)
   Supports Chinese/English/alias search, category filters,
   expandable technical definition, and scroll-position preservation
----------------------------------------------------------- */
export async function initGlossaryDrawer() {
  if (document.getElementById('glossary-drawer')) return;
  const copy = getCopy();
  const terms = await getGlossaryTerms();

  const categories = ['全部', ...Array.from(new Set(terms.map((t) => t.category).filter(Boolean)))];
  let activeCat = '全部';
  let lastTrigger = null;

  const backdrop = document.createElement('div');
  backdrop.className = 'glossary-backdrop';
  backdrop.id = 'glossary-backdrop';
  backdrop.hidden = true;

  const drawer = document.createElement('aside');
  drawer.className = 'glossary-drawer';
  drawer.id = 'glossary-drawer';
  drawer.setAttribute('aria-label', copy.glossaryTitle);
  drawer.hidden = true;

  drawer.innerHTML = `
    <div class="glossary-head">
      <div>
        <span class="mono glossary-kicker">${copy.glossaryKicker} · ${terms.length} 词条</span>
        <h2>${copy.glossaryTitle}</h2>
      </div>
      <button type="button" class="glossary-close" id="glossary-close" aria-label="${LANG === 'en' ? 'Close glossary' : '关闭词典'}">✕</button>
    </div>
    <div class="glossary-search-wrap">
      <input type="search" id="glossary-search" class="glossary-search" placeholder="${copy.glossaryPlaceholder}" aria-label="${copy.glossaryPlaceholder}" />
      <div class="glossary-cats" id="glossary-cats" role="tablist" aria-label="术语分类"></div>
    </div>
    <div class="glossary-list" id="glossary-list"></div>
  `;

  document.body.appendChild(backdrop);
  document.body.appendChild(drawer);

  const listEl = drawer.querySelector('#glossary-list');
  const searchInput = drawer.querySelector('#glossary-search');
  const catsEl = drawer.querySelector('#glossary-cats');

  function renderCats() {
    catsEl.innerHTML = categories.map((cat) => `
      <button type="button" class="glossary-cat-btn ${cat === activeCat ? 'active' : ''}" data-gcat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>
    `).join('');
  }

  function renderTerms(query = '') {
    const q = query.trim().toLowerCase();
    const filtered = terms.filter((t) => {
      const matchCat = activeCat === '全部' || t.category === activeCat;
      if (!matchCat) return false;
      if (!q) return true;
      const haystack = `${t.id || ''} ${t.term} ${t.en} ${(t.aliases || []).join(' ')} ${t.category} ${t.plain || t.desc || ''} ${t.technical || ''} ${t.whyPq || ''}`.toLowerCase();
      return haystack.includes(q);
    });

    if (!filtered.length) {
      listEl.innerHTML = `<p style="color:var(--text-muted);font-size:0.94rem;">${copy.glossaryEmpty}</p>`;
      return;
    }

    listEl.innerHTML = filtered.map((t) => `
      <article class="glossary-item" data-term-id="${escapeHtml(t.id || t.term)}">
        <div class="glossary-item-top">
          <h3>${escapeHtml(t.term)}</h3>
          <span class="mono glossary-cat">${escapeHtml(t.category)}</span>
        </div>
        <div class="mono glossary-en">${escapeHtml(t.en)}</div>
        <p class="glossary-plain">${escapeHtml(t.plain || t.desc || '')}</p>
        ${t.whyPq ? `<p class="glossary-why"><strong>与后量子问题的关系：</strong>${escapeHtml(t.whyPq)}</p>` : ''}
        ${t.technical ? `
          <details class="glossary-tech-details">
            <summary class="mono">展开技术定义</summary>
            <p>${escapeHtml(t.technical)}</p>
          </details>
        ` : ''}
        <div class="glossary-links mono">
          ${t.relatedUrl ? `<a href="${escapeHtml(withLang(t.relatedUrl, LANG))}" class="glossary-jump">${escapeHtml(t.relatedLabel || '查看相关页面')} →</a>` : ''}
          ${t.sourceUrl ? `<a href="${escapeHtml(t.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="glossary-src">${escapeHtml(t.sourceLabel || '原始出处')} ↗</a>` : ''}
        </div>
      </article>
    `).join('');
  }

  function openGlossary(prefill = '', triggerEl = null) {
    lastTrigger = triggerEl;
    activeCat = '全部';
    renderCats();
    searchInput.value = prefill;
    renderTerms(prefill);
    backdrop.hidden = false;
    drawer.hidden = false;
    requestAnimationFrame(() => {
      backdrop.classList.add('open');
      drawer.classList.add('open');
    });
    if (!prefill) searchInput.focus();
  }

  function closeGlossary() {
    backdrop.classList.remove('open');
    drawer.classList.remove('open');
    setTimeout(() => {
      backdrop.hidden = true;
      drawer.hidden = true;
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus({ preventScroll: true });
      }
    }, 220);
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-glossary]');
    if (trigger) {
      e.preventDefault();
      openGlossary(trigger.dataset.openGlossary || '', trigger);
    }
  });

  catsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-gcat]');
    if (!btn) return;
    activeCat = btn.dataset.gcat;
    renderCats();
    renderTerms(searchInput.value);
  });

  backdrop.addEventListener('click', closeGlossary);
  drawer.querySelector('#glossary-close').addEventListener('click', closeGlossary);
  searchInput.addEventListener('input', (e) => renderTerms(e.target.value));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hidden) closeGlossary();
  });

  renderCats();
  renderTerms();
}

/* -----------------------------------------------------------
   One-Click Copy for Share Links & Donation Addresses
----------------------------------------------------------- */
export function copyTextWithFeedback(btn, text, copiedLabel) {
  const copy = getCopy();
  const original = btn.dataset.originalLabel || btn.textContent;
  btn.dataset.originalLabel = original;
  const doneText = copiedLabel || copy.copiedBtn;

  const done = () => {
    btn.textContent = doneText;
    btn.classList.add('copied');
    setTimeout(() => {
      btn.textContent = original;
      btn.classList.remove('copied');
    }, 2200);
  };

  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => {
      fallbackCopy(text) ? done() : (btn.textContent = copy.copyFail);
    });
  } else {
    fallbackCopy(text) ? done() : (btn.textContent = copy.copyFail);
  }
}

function fallbackCopy(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function initCopyButtons() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-copy-text]');
    if (!btn) return;
    const text = btn.dataset.copyText;
    if (!text) return;
    copyTextWithFeedback(btn, text);
  });
}
