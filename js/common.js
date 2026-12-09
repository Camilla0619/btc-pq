import { CITATIONS, GLOSSARY_TERMS } from './data/static.js';

export function initActiveNav() {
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
  return `<button type="button" class="cite-btn" data-cite="${key}" aria-label="查看出处 ${text}">[${text}]</button>`;
}

export function initCitationPopover() {
  const popover = document.getElementById('cite-popover');
  if (!popover) return;
  let activeBtn = null;

  function show(btn) {
    const cite = CITATIONS[btn.dataset.cite];
    if (!cite) return;
    activeBtn = btn;
    popover.innerHTML = `
      <strong>${cite.title}</strong>
      <div>${cite.note}</div>
      <div class="mono" style="margin-top:8px;font-size:0.78rem;color:var(--text-muted);">核查日期：${cite.checked}</div>
      <a href="${cite.url}" target="_blank" rel="noopener noreferrer">打开原始出处 ↗</a>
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
  const map = {
    yes: { cls: 'ev-yes', text: '● 有' },
    no: { cls: 'ev-no', text: '○ 无' },
    pending: { cls: 'ev-pending', text: '? 待核' },
    na: { cls: 'ev-na', text: '— 不适用' },
  };
  const cfg = map[status] || map.pending;
  return `<span class="ev-pill ${cfg.cls}">${cfg.text}</span>`;
}

/* -----------------------------------------------------------
   Global Slide-Over Glossary Drawer (Available on All Pages)
----------------------------------------------------------- */
export function initGlossaryDrawer() {
  if (document.getElementById('glossary-drawer')) return;

  const backdrop = document.createElement('div');
  backdrop.className = 'glossary-backdrop';
  backdrop.id = 'glossary-backdrop';
  backdrop.hidden = true;

  const drawer = document.createElement('aside');
  drawer.className = 'glossary-drawer';
  drawer.id = 'glossary-drawer';
  drawer.setAttribute('aria-label', '比特币后量子术语词典');
  drawer.hidden = true;

  drawer.innerHTML = `
    <div class="glossary-head">
      <div>
        <span class="mono glossary-kicker">GLOSSARY · 随时查阅</span>
        <h2>术语小词典</h2>
      </div>
      <button type="button" class="glossary-close" id="glossary-close" aria-label="关闭词典">✕</button>
    </div>
    <div class="glossary-search-wrap">
      <input type="search" id="glossary-search" class="glossary-search" placeholder="搜索术语，如 UTXO、Taproot、Mempool、Shor..." aria-label="搜索术语" />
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
      ? GLOSSARY_TERMS
      : GLOSSARY_TERMS.filter((t) =>
          `${t.term} ${t.en} ${t.category} ${t.desc}`.toLowerCase().includes(q)
        );

    if (!filtered.length) {
      listEl.innerHTML = `<p style="color:var(--text-muted);font-size:0.94rem;">未找到匹配“${query}”的术语。</p>`;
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
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-copy-text]');
    if (!btn) return;
    const text = btn.dataset.copyText;
    if (!text) return;

    const original = btn.dataset.originalLabel || btn.textContent;
    btn.dataset.originalLabel = original;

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
      btn.textContent = '✓ 已复制';
      btn.classList.add('copied');
      setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove('copied');
      }, 2200);
    } catch {
      btn.textContent = '请手动选中复制';
      setTimeout(() => {
        btn.textContent = original;
      }, 2200);
    }
  });
}
