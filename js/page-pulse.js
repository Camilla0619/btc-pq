import {
  getLang,
  getSourcesData,
  withLang,
  escapeHtml,
  initActiveNav,
  initCitationPopover,
  initGlossaryDrawer,
  initCopyButtons,
  copyTextWithFeedback,
  loadJson,
} from './common.js';

async function initPulseAndQuestions() {
  const lang = getLang();
  const [questionsData, pulseData, sourcesData] = await Promise.all([
    loadJson('./data/questions.json'),
    loadJson('./data/pulse.json'),
    getSourcesData(),
  ]);

  const questions = questionsData.items || [];
  const events = pulseData.items || [];
  const questionMap = Object.fromEntries(questions.map((q) => [q.id, q]));
  const eventMap = Object.fromEntries(events.map((e) => [e.id, e]));

  const params = new URLSearchParams(window.location.search);
  const hashId = window.location.hash.replace('#', '');
  const paramQ = params.get('q');
  const paramView = params.get('view');

  // Default to hybrid 'all' (Hot Rumors on top, Evergreen Q&A below); honor ?view=events / ?view=questions / ?q=id
  let activeView =
    paramView === 'events' || paramView === 'questions' || paramView === 'all'
      ? paramView
      : paramQ && questionMap[paramQ]
        ? 'questions'
        : 'all';
  let activeCat = 'all';
  let searchQuery = '';
  // Keep cards scannable & airy by default; only auto-expand a targeted URL ?q= or #eventId!
  const expandedQ = new Set(paramQ && questionMap[paramQ] ? [paramQ] : []);
  const expandedEvents = new Set(hashId && eventMap[hashId] ? [hashId] : []);

  const catFiltersEl = document.getElementById('q-category-filters');
  const qListEl = document.getElementById('questions-list');
  const eListEl = document.getElementById('pulse-list');
  const searchEl = document.getElementById('qa-search');
  const sourceEl = document.getElementById('source-table');

  function setView(viewName) {
    activeView = viewName;
    document.querySelectorAll('.qa-toolbar .tab-rail-btn').forEach((btn) => {
      const active = btn.dataset.view === viewName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.getElementById('view-events').classList.toggle('active', viewName === 'all' || viewName === 'events');
    document.getElementById('view-questions').classList.toggle('active', viewName === 'all' || viewName === 'questions');
  }

  function renderQuestions() {
    catFiltersEl.innerHTML = (questionsData.categories || []).map((c) => {
      const count = c.id === 'all' ? questions.length : questions.filter((q) => q.category === c.id).length;
      return `<button type="button" class="filter-link ${c.id === activeCat ? 'active' : ''}" data-qcat="${escapeHtml(c.id)}">${escapeHtml(c.label)} (${count})</button>`;
    }).join('');

    const qStr = searchQuery.trim().toLowerCase();
    const visible = questions.filter((item) => {
      const matchCat = activeCat === 'all' || item.category === activeCat;
      if (!matchCat) return false;
      if (!qStr) return true;
      const blob = `${item.id} ${item.title} ${item.shortAnswer} ${item.explanation} ${item.misconceptions} ${item.categoryLabel}`.toLowerCase();
      return blob.includes(qStr);
    });

    if (!visible.length) {
      qListEl.innerHTML = `<p class="empty-note">未找到包含“${escapeHtml(searchQuery)}”的常青问题。可尝试切换至「近期事件核查」或打开右上角「术语词典」。</p>`;
      return;
    }

    qListEl.innerHTML = visible.map((item) => {
      const isOpen = expandedQ.has(item.id);
      const shareUrl = `${window.location.origin}${window.location.pathname}?q=${item.id}`;
      const linkedEvents = (item.relatedEventIds || []).map((id) => eventMap[id]).filter(Boolean);

      return `
        <article class="qa-card ${isOpen ? 'is-open' : ''}" id="q-${escapeHtml(item.id)}">
          <div class="qa-card-head">
            <div class="qa-meta-row mono">
              <span class="qa-num">Q${String(item.num).padStart(2, '0')}</span>
              <span>·</span>
              <span>${escapeHtml(item.categoryLabel)}</span>
              <span>·</span>
              <span>核查 ${escapeHtml(item.verifiedAt)}</span>
            </div>
            <div class="qa-head-btns">
              <button type="button" class="copy-share-btn mono" data-share-q="${escapeHtml(shareUrl)}">复制问题链接</button>
              <button type="button" class="ledger-toggle mono" data-toggle-q="${escapeHtml(item.id)}" aria-expanded="${isOpen}">
                ${isOpen ? '收起解析 ▲' : '展开依据与出处 ▼'}
              </button>
            </div>
          </div>

          <h2 class="qa-title">${escapeHtml(item.title)}</h2>
          <p class="qa-short-answer">${escapeHtml(item.shortAnswer)}</p>

          <div class="qa-expand ${isOpen ? 'open' : ''}">
            <div class="qa-detail-grid">
              <div>
                <strong>进一步解释</strong>
                <p>${escapeHtml(item.explanation)}</p>
              </div>
              <div>
                <strong>常见误区</strong>
                <p>${escapeHtml(item.misconceptions)}</p>
              </div>
              <div>
                <strong>适用条件与边界</strong>
                <p>${escapeHtml(item.conditions)}</p>
              </div>
              <div>
                <strong>对普通人的意义</strong>
                <p>${escapeHtml(item.takeaway)}</p>
              </div>
            </div>

            <div class="qa-cross-links">
              ${item.relatedLabUrl ? `<a class="jump-link-btn" href="${withLang(item.relatedLabUrl, lang)}">${escapeHtml(item.relatedLabLabel || '进入对应实验')} →</a>` : ''}
              ${(item.relatedProposalIds || []).map((pid) => `<a class="roadmap-chip mono" href="${withLang(`./matrix.html#${pid}`, lang)}">方案：${escapeHtml(pid.toUpperCase())} →</a>`).join('')}
              ${linkedEvents.map((ev) => `<button type="button" class="roadmap-chip mono" data-jump-event="${escapeHtml(ev.id)}">关联事件：${escapeHtml(ev.eventAt)} →</button>`).join('')}
            </div>

            <div class="link-strip" style="margin-top:14px;">
              ${(item.sources || []).map((s) => `<a class="inline-source-link" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)} ↗</a>`).join('')}
            </div>

            ${item.revisionHistory?.length ? `
              <div class="revision-note mono">修订记录：${escapeHtml(item.revisionHistory.join(' ｜ '))}</div>
            ` : ''}
          </div>
        </article>
      `;
    }).join('');
  }

  function renderEvents() {
    const qStr = searchQuery.trim().toLowerCase();
    const visible = events.filter((item) => {
      if (!qStr) return true;
      const blob = `${item.xTopic || ''} ${item.xClaim || ''} ${item.oneLineVerdict || ''} ${item.title || ''} ${item.quote} ${item.noiseTag} ${item.validPart} ${item.overstatedPart}`.toLowerCase();
      return blob.includes(qStr);
    });

    if (!visible.length) {
      eListEl.innerHTML = `<p class="empty-note">未找到匹配的事件核查记录。</p>`;
      return;
    }

    eListEl.innerHTML = visible.map((item) => {
      const isOpen = expandedEvents.has(item.id);
      const isPartial = item.verificationStatus === 'partial' || item.verificationStatus === 'pending';
      const isRevised = item.verificationStatus === 'revised';
      const chipCls = isPartial ? 'chip-partial' : isRevised ? 'chip-revised' : 'chip-verified';
      const shortChip = (item.verificationLabel || '').split('·')[0].trim();
      const shareUrl = `${window.location.origin}${window.location.pathname}?view=events#${item.id}`;
      const linkedQs = (item.relatedQuestionIds || []).map((id) => questionMap[id]).filter(Boolean);

      return `
        <article class="pulse-entry pulse-scannable ${isPartial ? 'is-partial' : ''} ${isOpen ? 'is-open' : ''}" id="${escapeHtml(item.id)}">
          <!-- Clean Top Bar -->
          <div class="pulse-head-row">
            <div style="display:flex;align-items:center;flex-wrap:wrap;gap:10px;">
              <span class="x-debate-badge mono">X 热议 · ${escapeHtml(item.eventAt || item.date)}</span>
              <span class="verify-chip ${chipCls} mono">
                ${isPartial ? '◐ ' : isRevised ? 'Δ ' : '● '}${escapeHtml(shortChip)}
              </span>
              <span class="mono" style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(item.layerTag || '')}</span>
            </div>
            <div class="qa-head-btns">
              <button type="button" class="copy-share-btn mono" data-share-q="${escapeHtml(shareUrl)}">复制链接</button>
              <button type="button" class="ledger-toggle mono" data-toggle-event="${escapeHtml(item.id)}" aria-expanded="${isOpen}">
                ${isOpen ? '收起完整核查 ▲' : '展开证据与原文 ▼'}
              </button>
            </div>
          </div>

          <!-- Scannable Big Topic Headline -->
          <h3 class="pulse-x-topic">${escapeHtml(item.xTopic || item.title)}</h3>

          <!-- Two-Column Visual Contrast: X Claim vs 1-Line Calibration -->
          <div class="x-contrast-bar">
            <div class="x-contrast-left">
              <span class="mono x-contrast-label">X 上在传</span>
              <p>${escapeHtml(item.xClaim || item.noiseTag)}</p>
            </div>
            <div class="x-contrast-right">
              <span class="mono x-contrast-label accent-btc">一句话降噪</span>
              <p>${escapeHtml(item.oneLineVerdict || item.takeaway)}</p>
            </div>
          </div>

          <!-- Compact Quick-Action Footer -->
          <div class="pulse-quick-foot">
            <div class="pulse-quick-links">
              ${linkedQs.slice(0, 2).map((q) => `<button type="button" class="roadmap-chip mono" data-jump-q="${escapeHtml(q.id)}">关联问题：${escapeHtml(q.title)} →</button>`).join('')}
            </div>
            <a class="jump-link-btn" href="${withLang(item.jumpUrl, lang)}">${escapeHtml(item.jumpLabel)}</a>
          </div>

          <!-- Expandable Deep Dive (Full Primary-Source Fact-Check) -->
          <div class="pulse-deep-expand ${isOpen ? 'open' : ''}">
            <div class="event-dates-strip mono">
              <span>核查状态：${escapeHtml(item.verificationLabel)}</span>
              <span>·</span>
              <span>原文发布：${escapeHtml(item.publishedAt || item.date)}</span>
              <span>·</span>
              <span>最后核查：${escapeHtml(item.verifiedAt || item.date)}</span>
            </div>

            <blockquote class="pulse-quote-sub">${escapeHtml(item.quote)}</blockquote>
            <p class="pulse-bg">${item.context}</p>

            <div class="pulse-columns">
              <div class="pulse-col ${isPartial ? 'partial-col' : 'valid'}">
                <h4>${escapeHtml(item.validHeading || '✓ 已核实的事实')}</h4>
                <p>${item.validPart}</p>
              </div>
              <div class="pulse-col over">
                <h4>${escapeHtml(item.overHeading || '× 尚未证实或被放大的部分')}</h4>
                <p>${item.overstatedPart}</p>
              </div>
            </div>

            ${item.changedJudgment ? `
              <div class="judgment-change-box">
                <strong>事件是否改变既有判断：</strong>${escapeHtml(item.changedJudgment)}
              </div>
            ` : ''}

            ${item.pendingChecks?.length ? `
              <div class="pending-box">
                <strong>? 仍待补充或核实的一手材料</strong>
                <ul>${item.pendingChecks.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}</ul>
              </div>
            ` : ''}

            <div class="link-strip" style="margin-top:16px;">
              ${(item.sources || []).map((s) => `
                <a class="inline-source-link ${s.verified === false ? 'unverified' : ''}" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">
                  ${s.verified === false ? '? ' : ''}${escapeHtml(s.label)} ↗
                </a>
              `).join('')}
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  // Render Source Methodology table
  if (sourceEl && sourcesData.pipeline?.length) {
    sourceEl.innerHTML = sourcesData.pipeline.map((row) => `
      <div class="source-entry">
        <div class="source-title">
          ${row.url
            ? `<a href="${escapeHtml(row.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(row.source)} ↗</a>`
            : escapeHtml(row.source)}
        </div>
        <div class="source-desc">${escapeHtml(row.role)}</div>
      </div>
    `).join('');
  }

  // Interactions
  document.querySelector('.qa-toolbar .tab-rail').addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-rail-btn');
    if (!btn) return;
    setView(btn.dataset.view);
    const url = new URL(window.location.href);
    url.searchParams.set('view', btn.dataset.view);
    if (btn.dataset.view === 'events') url.searchParams.delete('q');
    window.history.replaceState({}, '', url);
  });

  catFiltersEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-qcat]');
    if (!btn) return;
    activeCat = btn.dataset.qcat;
    renderQuestions();
  });

  searchEl.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderQuestions();
    renderEvents();
  });

  document.addEventListener('click', (e) => {
    const copyBtn = e.target.closest('[data-share-q]');
    if (copyBtn) {
      copyTextWithFeedback(copyBtn, copyBtn.dataset.shareQ, '✓ 已复制链接');
      return;
    }

    const toggleEvent = e.target.closest('[data-toggle-event]');
    if (toggleEvent) {
      const id = toggleEvent.dataset.toggleEvent;
      if (expandedEvents.has(id)) expandedEvents.delete(id);
      else expandedEvents.add(id);
      renderEvents();
      return;
    }

    const toggleBtn = e.target.closest('[data-toggle-q]');
    if (toggleBtn) {
      const id = toggleBtn.dataset.toggleQ;
      if (expandedQ.has(id)) expandedQ.delete(id);
      else {
        expandedQ.add(id);
        const url = new URL(window.location.href);
        url.searchParams.set('q', id);
        window.history.replaceState({}, '', url);
      }
      renderQuestions();
      return;
    }

    const jumpEvent = e.target.closest('[data-jump-event]');
    if (jumpEvent) {
      const eid = jumpEvent.dataset.jumpEvent;
      expandedEvents.add(eid);
      if (activeView === 'questions') setView('all');
      renderEvents();
      const target = document.getElementById(eid);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const jumpQ = e.target.closest('[data-jump-q]');
    if (jumpQ) {
      const qid = jumpQ.dataset.jumpQ;
      activeCat = 'all';
      expandedQ.add(qid);
      if (activeView === 'events') setView('all');
      renderQuestions();
      const target = document.getElementById(`q-${qid}`);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  setView(activeView);
  renderQuestions();
  renderEvents();

  if (paramQ && questionMap[paramQ]) {
    setTimeout(() => {
      document.getElementById(`q-${paramQ}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  } else if (hashId) {
    setTimeout(() => {
      document.getElementById(hashId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }
}

initActiveNav();
initPulseAndQuestions();
initCitationPopover();
initGlossaryDrawer();
initCopyButtons();
