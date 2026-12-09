import {
  ANATOMY_LAYERS,
  TICKER_ITEMS,
  CITATIONS,
  GLOSSARY_TERMS,
  XRAY_STATES,
  SIGNATURE_ALGOS,
  SELF_CHECK_QUESTIONS,
  SOURCE_PIPELINE,
} from './data/static.js';
import {
  ANATOMY_LAYERS_EN,
  TICKER_ITEMS_EN,
  CITATIONS_EN,
  GLOSSARY_TERMS_EN,
  XRAY_STATES_EN,
  SIGNATURE_ALGOS_EN,
  SELF_CHECK_QUESTIONS_EN,
  SOURCE_PIPELINE_EN,
} from './data/static.en.js';
import { UI_COPY, detectLang, switchLang, withLang } from './i18n.js';

export const LANG = detectLang();
export { withLang, switchLang };

export function getLang() {
  return LANG;
}

export function getCopy() {
  return UI_COPY[LANG] || UI_COPY.zh;
}

export function getStaticData() {
  if (LANG === 'en') {
    return {
      ANATOMY_LAYERS: ANATOMY_LAYERS_EN,
      TICKER_ITEMS: TICKER_ITEMS_EN,
      CITATIONS: CITATIONS_EN,
      GLOSSARY_TERMS: GLOSSARY_TERMS_EN,
      XRAY_STATES: XRAY_STATES_EN,
      SIGNATURE_ALGOS: SIGNATURE_ALGOS_EN,
      SELF_CHECK_QUESTIONS: SELF_CHECK_QUESTIONS_EN,
      SOURCE_PIPELINE: SOURCE_PIPELINE_EN,
    };
  }
  return {
    ANATOMY_LAYERS,
    TICKER_ITEMS,
    CITATIONS,
    GLOSSARY_TERMS,
    XRAY_STATES,
    SIGNATURE_ALGOS,
    SELF_CHECK_QUESTIONS,
    SOURCE_PIPELINE,
  };
}

export function dataPath(filename) {
  return LANG === 'en' ? `./data/en/${filename}` : `./data/${filename}`;
}

export function applyCommonI18n() {
  const copy = getCopy();
  document.documentElement.lang = LANG === 'en' ? 'en' : 'zh-CN';

  const page = document.body.dataset.page;
  if (page && copy.pageTitles[page]) {
    document.title = copy.pageTitles[page];
  }

  // Translate plain-text data-i18n nodes
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (key && copy[key] !== undefined) {
      el.textContent = copy[key];
    }
  });

  // Translate HTML data-i18n-html nodes
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.dataset.i18nHtml;
    if (key && copy[key] !== undefined) {
      el.innerHTML = copy[key];
    }
  });

  // Translate lab rail tabs (span + strong tuple)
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

  // Inject crisp 中 / EN language switch into .header-actions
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

  // Keep internal navigation links in EN when browsing English mode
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

export async function loadJson(path) {
  const res = await fetch(path, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Failed to load ${path}: ${res.status}`);
  return res.json();
}

export function citeBadge(key) {
  const idxMap = { optech: '1', pqsb: '2', bips: '3', scams: '4', regtest: '5' };
  const text = idxMap[key] || '?';
  const aria = LANG === 'en' ? `View source ${text}` : `查看出处 ${text}`;
  return `<button type="button" class="cite-btn" data-cite="${key}" aria-label="${aria}">[${text}]</button>`;
}

export function initCitationPopover() {
  const popover = document.getElementById('cite-popover');
  if (!popover) return;
  const copy = getCopy();
  const citations = getStaticData().CITATIONS;
  let activeBtn = null;

  function show(btn) {
    const cite = citations[btn.dataset.cite];
    if (!cite) return;
    activeBtn = btn;
    popover.innerHTML = `
      <strong>${cite.title}</strong>
      <div>${cite.note}</div>
      <div class="mono" style="margin-top:8px;font-size:0.78rem;color:var(--text-muted);">${copy.citeChecked}${cite.checked}</div>
      <a href="${cite.url}" target="_blank" rel="noopener noreferrer">${copy.citeOpen}</a>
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
      top = rect.top - popRect.height - 8;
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

export function renderEvidencePill(status) {
  const copy = getCopy();
  const map = {
    yes: { cls: 'ev-yes', text: copy.evYes },
    no: { cls: 'ev-no', text: copy.evNo },
    pending: { cls: 'ev-pending', text: copy.evPending },
    na: { cls: 'ev-na', text: copy.evNa },
  };
  const cfg = map[status] || map.pending;
  return `<span class="ev-pill ${cfg.cls}">${cfg.text}</span>`;
}

/* -----------------------------------------------------------
   Global Slide-Over Glossary Drawer (Available on All Pages)
----------------------------------------------------------- */
export function initGlossaryDrawer() {
  if (document.getElementById('glossary-drawer')) return;
  const copy = getCopy();
  const terms = getStaticData().GLOSSARY_TERMS;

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
        <span class="mono glossary-kicker">${copy.glossaryKicker}</span>
        <h2>${copy.glossaryTitle}</h2>
      </div>
      <button type="button" class="glossary-close" id="glossary-close" aria-label="${LANG === 'en' ? 'Close glossary' : '关闭词典'}">✕</button>
    </div>
    <div class="glossary-search-wrap">
      <input type="search" id="glossary-search" class="glossary-search" placeholder="${copy.glossaryPlaceholder}" aria-label="${copy.glossaryPlaceholder}" />
    </div>
    <div class="glossary-list" id="glossary-list"></div>
  `;

  document.body.appendChild(backdrop);
  document.body.appendChild(drawer);

  const listEl = drawer.querySelector('#glossary-list');
  const searchInput = drawer.querySelector('#glossary-search');

  function renderTerms(query = '') {
    const q = query.trim().toLowerCase();
    const filtered = !q
      ? terms
      : terms.filter((t) =>
          `${t.term} ${t.en} ${t.category} ${t.desc}`.toLowerCase().includes(q)
        );

    if (!filtered.length) {
      listEl.innerHTML = `<p style="color:var(--text-muted);font-size:0.94rem;">${copy.glossaryEmpty}</p>`;
      return;
    }

    listEl.innerHTML = filtered.map((t) => `
      <article class="glossary-item">
        <div class="glossary-item-top">
          <h3>${t.term}</h3>
          <span class="mono glossary-cat">${t.category}</span>
        </div>
        <div class="mono glossary-en">${t.en}</div>
        <p>${t.desc}</p>
      </article>
    `).join('');
  }

  function openGlossary(prefill = '') {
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
    }, 220);
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-glossary]');
    if (trigger) {
      e.preventDefault();
      openGlossary(trigger.dataset.openGlossary || '');
    }
  });

  backdrop.addEventListener('click', closeGlossary);
  drawer.querySelector('#glossary-close').addEventListener('click', closeGlossary);
  searchInput.addEventListener('input', (e) => renderTerms(e.target.value));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hidden) closeGlossary();
  });

  renderTerms();
}

/* -----------------------------------------------------------
   One-Click Copy for Tip / Donation Addresses
----------------------------------------------------------- */
export function initCopyButtons() {
  const copy = getCopy();
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-copy-text]');
    if (!btn) return;
    const text = btn.dataset.copyText;
    if (!text) return;

    const original = copy.copyBtn;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      btn.textContent = copy.copiedBtn;
      btn.classList.add('copied');
      setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove('copied');
      }, 2200);
    } catch {
      btn.textContent = copy.copyFail;
      setTimeout(() => {
        btn.textContent = original;
      }, 2200);
    }
  });
}
