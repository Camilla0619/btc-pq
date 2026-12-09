import {
  getLang,
  getCopy,
  dataPath,
  initActiveNav,
  initCitationPopover,
  initGlossaryDrawer,
  initCopyButtons,
  loadJson,
  renderEvidencePill,
} from './common.js';

async function initMatrixPage() {
  const lang = getLang();
  const isEn = lang === 'en';
  const copy = getCopy();

  const blueprintEl = document.getElementById('anatomy-blueprint');
  const rulesEl = document.getElementById('status-rules-bar');
  const filtersEl = document.getElementById('layer-filters');
  const matrixEl = document.getElementById('proposal-matrix');
  const legendEl = document.querySelector('.matrix-legend');

  if (legendEl) {
    legendEl.innerHTML = `
      ${renderEvidencePill('yes')}
      ${renderEvidencePill('no')}
      ${renderEvidencePill('pending')}
      ${renderEvidencePill('na')}
    `;
  }

  const data = await loadJson(dataPath('proposals.json'));
  const { statusRules, dimensions, anatomyTracks, proposals } = data;

  // Render Horizontal Cross-Section Diagram strictly in order: 01 -> 02 -> 03
  blueprintEl.innerHTML = anatomyTracks.map((t) => `
    <article class="cs-band tone-${t.tone}">
      <div class="cs-layer-id">
        <span class="mono cs-num">${isEn ? `LAYER ${t.layerNum}` : `防线 ${t.layerNum}`}</span>
        <strong class="cs-name">${t.layerName}</strong>
      </div>

      <div class="cs-flow">
        <div class="cs-node cs-current">
          <span class="mono cs-step-tag">${isEn ? 'Current Defense' : '当前防线'}</span>
          <p>${t.currentDefense}</p>
        </div>

        <div class="cs-connector" aria-hidden="true">
          <span class="cs-line"></span>
          <span class="cs-arrow mono">→</span>
        </div>

        <div class="cs-node cs-candidate">
          <span class="mono cs-step-tag">${isEn ? 'Candidates' : '候选改造'}</span>
          <p>${t.candidates}</p>
        </div>

        <div class="cs-connector cs-broken" aria-hidden="true">
          <span class="cs-line-dashed"></span>
          <span class="cs-gap-mark mono">✕</span>
        </div>

        <div class="cs-node cs-gap">
          <span class="mono cs-step-tag">${isEn ? 'Unbridged Gap' : '尚未接上的缺口'}</span>
          <p>${t.unbridgedGap}</p>
        </div>
      </div>
    </article>
  `).join('');

  if (rulesEl && statusRules?.length) {
    rulesEl.innerHTML = `
      <span class="mono rules-title">${isEn ? 'Legend:' : '状态说明：'}</span>
      <div class="rules-items">
        ${statusRules.map((r) => `
          <span class="rule-item">
            ${renderEvidencePill(r.status)}
            <span>${r.rule}</span>
          </span>
        `).join('')}
      </div>
    `;
  }

  let activeLayer = 'all';
  const hashId = window.location.hash.replace('#', '');
  const expandedIds = new Set(hashId ? [hashId] : ['pqsb']);

  // Strictly sequential 01 -> 02 -> 03 filters
  const filters = isEn
    ? [
        { id: 'all', label: `All Paths (${proposals.length})` },
        { id: 'shield', label: '01 · Address & Shield' },
        { id: 'core', label: '02 · Signature & Key' },
        { id: 'consensus', label: '03 · Consensus & Legacy' },
      ]
    : [
        { id: 'all', label: `全部方案 (${proposals.length})` },
        { id: 'shield', label: '01 · 地址与遮蔽' },
        { id: 'core', label: '02 · 签名与私钥' },
        { id: 'consensus', label: '03 · 共识与旧币' },
      ];

  function render() {
    filtersEl.innerHTML = filters.map((f) => `
      <button type="button" class="filter-link ${f.id === activeLayer ? 'active' : ''}" data-layer="${f.id}">${f.label}</button>
    `).join('');

    const visible = activeLayer === 'all' ? proposals : proposals.filter((p) => p.layerId === activeLayer);

    matrixEl.innerHTML = visible.map((item) => {
      const isOpen = expandedIds.has(item.id);
      const cellsHtml = dimensions.map((dim) => {
        const ev = item.evidence[dim.key] || { status: 'pending', note: isEn ? 'Pending' : '待核' };
        return `
          <div class="ev-cell">
            <span class="ev-dim-label">${dim.label}</span>
            <div>${renderEvidencePill(ev.status)}</div>
            <span class="ev-note">${ev.note}</span>
          </div>
        `;
      }).join('');

      return `
        <article class="ledger-row" id="${item.id}">
          <div class="matrix-row-head">
            <div>
              <div class="layer-badge ${item.layerTone}">
                <span>${item.layerTag}</span>
                <span class="layer-sep">·</span>
                <span style="color:var(--text-muted);">${item.changeType}</span>
                <span class="layer-sep">·</span>
                <span style="color:var(--text-muted);">${copy.headerCheckPrefix} ${item.checkedDate}</span>
              </div>
              <h2 class="ledger-title">${item.title}</h2>
              <p class="ledger-desc">${item.summary}</p>
            </div>
            <button type="button" class="ledger-toggle mono" data-toggle="${item.id}" aria-expanded="${isOpen}">
              ${isEn
                ? (isOpen ? 'Hide Details ▲' : 'Details & Sources ▼')
                : (isOpen ? '收起详情 ▲' : '展开详情与出处 ▼')}
            </button>
          </div>

          <div class="ev-matrix-grid" aria-label="${item.title}">
            ${cellsHtml}
          </div>

          <div class="ledger-expand ${isOpen ? 'open' : ''}">
            <p class="ledger-warning-line"><strong>${isEn ? 'Key Boundary: ' : '需要注意的边界：'}</strong>${item.warning}</p>
            <div class="ledger-detail-grid">
              <div class="ledger-detail-item">
                <strong>${isEn ? 'What It Solves' : '它解决什么'}</strong>
                <p>${item.solves}</p>
              </div>
              <div class="ledger-detail-item">
                <strong>${isEn ? 'What It Does Not Solve' : '它还没解决什么'}</strong>
                <p>${item.doesNotSolve}</p>
              </div>
            </div>

            ${item.pendingChecks?.length ? `
              <div class="pending-box">
                <strong>${isEn ? '? Open Items / Pending Verification' : '? 仍待核实的线索'}</strong>
                <ul>${item.pendingChecks.map((c) => `<li>${c}</li>`).join('')}</ul>
              </div>
            ` : ''}

            <div class="link-strip">
              ${item.sources.map((s) => `<a class="inline-source-link" href="${s.url}" target="_blank" rel="noopener noreferrer">${s.label} ↗</a>`).join('')}
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  filtersEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-link');
    if (btn) {
      activeLayer = btn.dataset.layer;
      render();
    }
  });

  matrixEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.ledger-toggle');
    if (!btn) return;
    const id = btn.dataset.toggle;
    if (expandedIds.has(id)) expandedIds.delete(id);
    else expandedIds.add(id);
    render();
  });

  render();
  if (hashId) {
    document.getElementById(hashId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

initActiveNav();
initMatrixPage();
initCitationPopover();
initGlossaryDrawer();
initCopyButtons();
