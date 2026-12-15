import {
  getLang,
  getCopy,
  escapeHtml,
  initActiveNav,
  initCitationPopover,
  initGlossaryDrawer,
  initCopyButtons,
  copyTextWithFeedback,
  loadJson,
  renderEvidencePill,
} from './common.js';

async function initMatrixPage() {
  const lang = getLang();
  const isEn = lang === 'en';
  const copy = getCopy();

  const roadmapEl = document.getElementById('roadmap-grid');
  const blueprintEl = document.getElementById('anatomy-blueprint');
  const rulesEl = document.getElementById('status-rules-bar');
  const tableEl = document.getElementById('compact-matrix-table');
  const inspectorEl = document.getElementById('evidence-inspector');
  const filtersEl = document.getElementById('layer-filters');
  const matrixEl = document.getElementById('proposal-matrix');

  // Always load primary upgraded proposals.json (contains full 9 split paths, timelines & roadmap)
  const data = await loadJson('./data/proposals.json');
  const { statusRules, dimensions, researchQuestions, anatomyTracks, proposals } = data;
  const proposalMap = Object.fromEntries(proposals.map((p) => [p.id, p]));

  // 1. Problem-Oriented Research Roadmap (6 Questions)
  if (roadmapEl && researchQuestions?.length) {
    roadmapEl.innerHTML = researchQuestions.map((rq) => `
      <article class="roadmap-item tone-${escapeHtml(rq.layerTone)}" id="${escapeHtml(rq.id)}">
        <div class="roadmap-head">
          <span class="mono roadmap-num">${escapeHtml(rq.num)}</span>
          <h3>${escapeHtml(rq.question)}</h3>
        </div>
        <p class="roadmap-why">${escapeHtml(rq.why)}</p>
        <div class="roadmap-chips">
          ${(rq.relatedProposalIds || []).map((pid) => {
            const p = proposalMap[pid];
            return p ? `<a class="roadmap-chip mono" href="#${escapeHtml(pid)}">${escapeHtml(p.shortTitle || p.title)} ↓</a>` : '';
          }).join('')}
        </div>
        <details class="roadmap-details">
          <summary class="mono">展开：正在探索什么 · 当前证据 · 最大障碍</summary>
          <div class="roadmap-expand-body">
            <p><strong>正在探索什么：</strong>${escapeHtml(rq.exploring)}</p>
            <p><strong>当前已有证据：</strong>${escapeHtml(rq.evidence)}</p>
            <p><strong>最大障碍：</strong>${escapeHtml(rq.obstacle)}</p>
            <p><strong>下一步值得观察：</strong>${escapeHtml(rq.nextToWatch)}</p>
          </div>
        </details>
      </article>
    `).join('');
  }

  // 2. Horizontal Cross-Section Blueprint (01 -> 02 -> 03)
  blueprintEl.innerHTML = anatomyTracks.map((t) => `
    <article class="cs-band tone-${escapeHtml(t.tone)}">
      <div class="cs-layer-id">
        <span class="mono cs-num">防线 ${escapeHtml(t.layerNum)}</span>
        <strong class="cs-name">${escapeHtml(t.layerName)}</strong>
      </div>
      <div class="cs-flow">
        <div class="cs-node cs-current">
          <span class="mono cs-step-tag">当前防线</span>
          <p>${escapeHtml(t.currentDefense)}</p>
        </div>
        <div class="cs-connector" aria-hidden="true">
          <span class="cs-line"></span>
          <span class="cs-arrow mono">→</span>
        </div>
        <div class="cs-node cs-candidate">
          <span class="mono cs-step-tag">候选改造</span>
          <p>${escapeHtml(t.candidates)}</p>
        </div>
        <div class="cs-connector cs-broken" aria-hidden="true">
          <span class="cs-line-dashed"></span>
          <span class="cs-gap-mark mono">✕</span>
        </div>
        <div class="cs-node cs-gap">
          <span class="mono cs-step-tag">尚未接上的缺口</span>
          <p>${escapeHtml(t.unbridgedGap)}</p>
        </div>
      </div>
    </article>
  `).join('');

  // 3. 5 Standardized Status Rules
  if (rulesEl && statusRules?.length) {
    rulesEl.innerHTML = `
      <span class="mono rules-title">证据状态定义：</span>
      <div class="rules-items">
        ${statusRules.map((r) => `
          <span class="rule-item">
            ${renderEvidencePill(r.status)}
            <span>${escapeHtml(r.rule)}</span>
          </span>
        `).join('')}
      </div>
    `;
  }

  // 4. Compact Global Horizontal Comparison Table
  function showEvidenceInspector(proposalId, dimKey) {
    const item = proposalMap[proposalId];
    const dim = dimensions.find((d) => d.key === dimKey);
    if (!item || !dim || !inspectorEl) return;
    const ev = item.evidence[dimKey] || { status: 'pending', note: '待核' };
    inspectorEl.hidden = false;
    inspectorEl.innerHTML = `
      <div class="inspector-head">
        <div>
          <span class="mono" style="color:var(--btc-orange);font-size:0.78rem;">证据核查详情 · ${escapeHtml(item.shortTitle || item.title)} · ${escapeHtml(dim.label)}</span>
          <div style="margin-top:6px;">${renderEvidencePill(ev.status)}</div>
        </div>
        <button type="button" class="glossary-close" id="close-inspector" aria-label="关闭详情">✕</button>
      </div>
      <div class="inspector-grid">
        <div><strong>具体依据：</strong>${escapeHtml(ev.note)}</div>
        ${ev.scope ? `<div><strong>适用范围：</strong>${escapeHtml(ev.scope)}</div>` : ''}
        <div class="mono" style="font-size:0.8rem;color:var(--text-muted);">
          ${ev.materialDate ? `原始材料日期：${escapeHtml(ev.materialDate)} · ` : ''}最后核查：${escapeHtml(ev.verifiedAt || item.checkedDate)}
        </div>
        ${ev.sourceUrl ? `<a class="inline-source-link" href="${escapeHtml(ev.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ev.sourceLabel || '打开一手出处')} ↗</a>` : ''}
      </div>
    `;
    inspectorEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  if (tableEl) {
    tableEl.innerHTML = `
      <thead>
        <tr>
          <th class="sticky-col">方案 / 路线</th>
          ${dimensions.map((d) => `<th class="mono">${escapeHtml(d.label)}</th>`).join('')}
        </tr>
      </thead>
      <tbody>
        ${proposals.map((p) => `
          <tr>
            <td class="sticky-col">
              <a href="#${escapeHtml(p.id)}" class="table-prop-link">
                <strong>${escapeHtml(p.shortTitle || p.title)}</strong>
                <span class="mono">${escapeHtml(p.layerTag)}</span>
              </a>
            </td>
            ${dimensions.map((d) => {
              const ev = p.evidence[d.key] || { status: 'pending', note: '待核' };
              return `<td>${renderEvidencePill(ev.status, true, `data-inspect-prop="${escapeHtml(p.id)}" data-inspect-dim="${escapeHtml(d.key)}" title="点击查看具体依据"`)}</td>`;
            }).join('')}
          </tr>
        `).join('')}
      </tbody>
    `;
  }

  // 5. Filter + Full Proposal Ledger with Timelines
  let activeLayer = 'all';
  const hashId = window.location.hash.replace('#', '');
  const expandedIds = new Set(hashId && proposalMap[hashId] ? [hashId] : ['pqsb', 'bip360']);

  const filters = [
    { id: 'all', label: `全部路线 (${proposals.length})` },
    { id: 'shield', label: '01 · 地址与遮蔽' },
    { id: 'core', label: '02 · 签名与私钥' },
    { id: 'consensus', label: '03 · 共识与旧币' },
  ];

  function renderLedger() {
    filtersEl.innerHTML = filters.map((f) => `
      <button type="button" class="filter-link ${f.id === activeLayer ? 'active' : ''}" data-layer="${f.id}">${f.label}</button>
    `).join('');

    const visible = activeLayer === 'all' ? proposals : proposals.filter((p) => p.layerId === activeLayer);

    matrixEl.innerHTML = visible.map((item) => {
      const isOpen = expandedIds.has(item.id);
      const anchorUrl = `${window.location.origin}${window.location.pathname}#${item.id}`;
      const cellsHtml = dimensions.map((dim) => {
        const ev = item.evidence[dim.key] || { status: 'pending', note: '待核' };
        return `
          <div class="ev-cell">
            <span class="ev-dim-label">${escapeHtml(dim.label)}</span>
            <div>${renderEvidencePill(ev.status, true, `data-inspect-prop="${escapeHtml(item.id)}" data-inspect-dim="${escapeHtml(dim.key)}"`)}</div>
            <span class="ev-note">${escapeHtml(ev.note)}</span>
          </div>
        `;
      }).join('');

      return `
        <article class="ledger-row" id="${escapeHtml(item.id)}">
          <div class="matrix-row-head">
            <div>
              <div class="layer-badge ${escapeHtml(item.layerTone)}">
                <span>${escapeHtml(item.layerTag)}</span>
                <span class="layer-sep">·</span>
                <span style="color:var(--text-muted);">${escapeHtml(item.changeType)}</span>
                <span class="layer-sep">·</span>
                <span style="color:var(--text-muted);">${copy.headerCheckPrefix} ${escapeHtml(item.checkedDate)}</span>
              </div>
              <h2 class="ledger-title">${escapeHtml(item.title)}</h2>
              <p class="ledger-desc">${item.summary}</p>
            </div>
            <div class="ledger-head-actions">
              <button type="button" class="copy-share-btn mono" data-share-anchor="${escapeHtml(anchorUrl)}">复制锚点</button>
              <button type="button" class="ledger-toggle mono" data-toggle="${escapeHtml(item.id)}" aria-expanded="${isOpen}">
                ${isEn
                  ? (isOpen ? 'Hide ▲' : 'Details ▼')
                  : (isOpen ? '收起详情 ▲' : '展开详情与时间线 ▼')}
              </button>
            </div>
          </div>

          <div class="ev-matrix-grid" aria-label="${escapeHtml(item.title)} 六项证据核对">
            ${cellsHtml}
          </div>

          <div class="ledger-expand ${isOpen ? 'open' : ''}">
            <p class="ledger-warning-line"><strong>需要注意的边界：</strong>${escapeHtml(item.warning)}</p>
            <div class="ledger-detail-grid">
              <div class="ledger-detail-item">
                <strong>它解决什么</strong>
                <p>${escapeHtml(item.solves)}</p>
              </div>
              <div class="ledger-detail-item">
                <strong>它还没解决什么</strong>
                <p>${escapeHtml(item.doesNotSolve)}</p>
              </div>
            </div>

            ${item.timeline?.length ? `
              <div class="timeline-box">
                <span class="mono timeline-label">方案进展时间线（仅收录可核对来源的真实事件）</span>
                <ul class="timeline-list">
                  ${item.timeline.map((ev) => `
                    <li>
                      <span class="mono timeline-date">${escapeHtml(ev.date)}</span>
                      <a href="${escapeHtml(ev.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ev.event)} ↗</a>
                    </li>
                  `).join('')}
                </ul>
              </div>
            ` : ''}

            ${item.pendingChecks?.length ? `
              <div class="pending-box">
                <strong>? 仍待核实的线索</strong>
                <ul>${item.pendingChecks.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}</ul>
              </div>
            ` : ''}

            <div class="link-strip">
              ${item.sources.map((s) => `<a class="inline-source-link" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)} ↗</a>`).join('')}
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  document.addEventListener('click', (e) => {
    const inspectBtn = e.target.closest('[data-inspect-prop]');
    if (inspectBtn) {
      showEvidenceInspector(inspectBtn.dataset.inspectProp, inspectBtn.dataset.inspectDim);
      return;
    }
    if (e.target.id === 'close-inspector' && inspectorEl) {
      inspectorEl.hidden = true;
      return;
    }
    const shareBtn = e.target.closest('[data-share-anchor]');
    if (shareBtn) {
      copyTextWithFeedback(shareBtn, shareBtn.dataset.shareAnchor, '✓ 已复制');
      return;
    }
  });

  filtersEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-link');
    if (btn) {
      activeLayer = btn.dataset.layer;
      renderLedger();
    }
  });

  matrixEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.ledger-toggle');
    if (!btn) return;
    const id = btn.dataset.toggle;
    if (expandedIds.has(id)) expandedIds.delete(id);
    else expandedIds.add(id);
    renderLedger();
  });

  renderLedger();
  if (hashId) {
    setTimeout(() => {
      document.getElementById(hashId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }
}

initActiveNav();
initMatrixPage();
initCitationPopover();
initGlossaryDrawer();
initCopyButtons();
