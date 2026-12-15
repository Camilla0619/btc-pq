import {
  getLang,
  getCopy,
  getStaticData,
  getSourcesData,
  dataPath,
  withLang,
  escapeHtml,
  initActiveNav,
  initCitationPopover,
  initGlossaryDrawer,
  initCopyButtons,
  loadJson,
} from './common.js';

const RADAR_LAYER_EN_MAP = {
  '01 · 地址与遮蔽': '01 · Address & Shield',
  '02 · 签名与私钥': '02 · Signature & Key',
  '03 · 共识与旧币': '03 · Consensus & Legacy',
  '01–03 · 全景追踪': '01–03 · Full-Stack',
  '02 · 协议与共识': '02 · Protocol & Consensus',
};

function translateRadarLayer(layer, lang) {
  if (lang !== 'en') return layer;
  return RADAR_LAYER_EN_MAP[layer] || layer;
}

function translateRadarTitle(title, lang) {
  if (lang !== 'en' || !title) return title;
  return title
    .replace(/^仓库提交：/, 'Repo commit: ')
    .replace(/^BIP 提交：/, 'BIP commit: ');
}

function translateRadarSummary(summary, lang) {
  if (lang !== 'en' || !summary) return summary;
  if (summary.includes('公开仓库的最新代码/文档提交')) {
    return 'Latest code or documentation commit from the public repository (auto-collected, unverified).';
  }
  if (summary.includes('bitcoin/bips 官方仓库提交记录')) {
    return 'Official bitcoin/bips repository commit matching post-quantum keywords (auto-collected, unverified).';
  }
  if (summary.includes('Delving Bitcoin 技术论坛')) {
    return 'Recent post-quantum technical discussion thread on Delving Bitcoin (auto-collected, unverified).';
  }
  return summary;
}

function initHeroAnatomy() {
  const lang = getLang();
  const copy = getCopy();
  const { ANATOMY_LAYERS } = getStaticData();

  const svgEl = document.getElementById('anatomy-svg');
  const placardEl = document.getElementById('anatomy-placard');
  const indexBarEl = document.getElementById('anatomy-index-bar');
  let activeId = 'shield';

  const labelFont = lang === 'en' ? 'Inter, sans-serif' : 'Noto Sans SC, sans-serif';
  const labelSize = lang === 'en' ? '18.5' : '21';

  function render() {
    svgEl.innerHTML = ANATOMY_LAYERS.map((layer) => {
      const isActive = layer.id === activeId;
      const strokeColor = isActive ? layer.color : 'rgba(243, 242, 238, 0.52)';
      const titleColor = isActive ? '#F5F4F0' : 'rgba(243, 242, 238, 0.72)';
      const subColor = isActive ? layer.color : 'rgba(180, 188, 203, 0.68)';

      return `
        <g
          class="callout-group ${isActive ? 'active' : 'dimmed'}"
          data-layer="${layer.id}"
          tabindex="0"
          role="button"
          aria-label="${copy.placardPrefix} ${layer.num} ${layer.shortLabel}"
        >
          <rect class="callout-hit" x="625" y="${layer.labelY - 32}" width="275" height="82" />
          <circle class="callout-hit" cx="${layer.anchor.x}" cy="${layer.anchor.y}" r="28" />

          <polyline
            points="${layer.linePoints}"
            fill="none"
            stroke="${strokeColor}"
            stroke-width="${isActive ? '1.8' : '1.1'}"
            stroke-dasharray="${isActive ? 'none' : '4 4'}"
          />

          ${isActive
            ? `<circle class="callout-pulse" cx="${layer.anchor.x}" cy="${layer.anchor.y}" r="11" fill="none" stroke="${layer.color}" stroke-width="1.5" />`
            : ''}
          <circle cx="${layer.anchor.x}" cy="${layer.anchor.y}" r="${isActive ? '6' : '4.5'}" fill="#080B0F" stroke="${strokeColor}" stroke-width="2" />
          <circle cx="${layer.anchor.x}" cy="${layer.anchor.y}" r="2.2" fill="${strokeColor}" />

          <text
            x="635"
            y="${layer.labelY}"
            fill="${titleColor}"
            font-family="${labelFont}"
            font-size="${labelSize}"
            font-weight="${isActive ? '700' : '500'}"
            letter-spacing="0.2"
          >
            <tspan fill="${subColor}" font-family="JetBrains Mono, monospace" font-size="15.5">${layer.num} · </tspan>${layer.shortLabel}
          </text>
          <text
            x="635"
            y="${layer.labelY + 25}"
            fill="${subColor}"
            font-family="JetBrains Mono, monospace"
            font-size="12.5"
            letter-spacing="0.8"
          >${layer.enSub}</text>
        </g>
      `;
    }).join('');

    const current = ANATOMY_LAYERS.find((l) => l.id === activeId);
    placardEl.className = `anatomy-placard tone-${current.tone}`;
    placardEl.innerHTML = `
      <div class="placard-kicker mono">
        <span>${copy.placardPrefix} ${current.num} / 03</span>
        <span>·</span>
        <span>${current.enSub}</span>
      </div>
      <h2 class="placard-title">${current.title}</h2>
      <p class="placard-desc">${current.desc}</p>
      <a class="placard-jump" href="${withLang(current.jumpUrl, lang)}">${current.jumpText}</a>
    `;

    indexBarEl.innerHTML = ANATOMY_LAYERS.map((l) => `
      <button
        type="button"
        class="anatomy-idx-btn ${l.id === activeId ? 'active' : ''}"
        data-layer="${l.id}"
        role="tab"
        aria-selected="${l.id === activeId}"
      >${l.num} ${l.shortLabel}</button>
    `).join('');
  }

  function selectLayer(id) {
    if (!id || id === activeId) return;
    activeId = id;
    render();
  }

  // Strictly user-driven selection (never interrupts reading with unsolicited auto-rotation)
  svgEl.addEventListener('click', (e) => {
    const g = e.target.closest('.callout-group');
    if (g) selectLayer(g.dataset.layer);
  });

  svgEl.addEventListener('mouseover', (e) => {
    const g = e.target.closest('.callout-group');
    if (g) selectLayer(g.dataset.layer);
  });

  svgEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const g = e.target.closest('.callout-group');
      if (g) {
        e.preventDefault();
        selectLayer(g.dataset.layer);
      }
    }
  });

  indexBarEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.anatomy-idx-btn');
    if (btn) selectLayer(btn.dataset.layer);
  });

  render();
}

function initRealityTicker() {
  const lang = getLang();
  const { TICKER_ITEMS } = getStaticData();
  const track = document.getElementById('ticker-track');
  if (!track) return;

  const chunk = TICKER_ITEMS.map((item) => `
    <a class="ticker-item" href="${withLang(item.url, lang)}">
      <span class="ticker-diamond" aria-hidden="true">◆</span>
      <span class="ticker-tag mono">${escapeHtml(item.tag)}</span>
      <span class="ticker-text">${escapeHtml(item.text)}</span>
    </a>
  `).join('');

  track.innerHTML = `<div class="ticker-group">${chunk}</div><div class="ticker-group" aria-hidden="true">${chunk}</div>`;
}

async function initHomeData() {
  const lang = getLang();
  const copy = getCopy();

  try {
    const [changelog, zhChangelog, radar, questionsData, pulseData, sourcesData] = await Promise.all([
      loadJson(dataPath('changelog.json')),
      loadJson('./data/changelog.json'),
      loadJson('./data/radar.json'),
      loadJson('./data/questions.json'),
      loadJson('./data/pulse.json'),
      getSourcesData(),
    ]);

    const checkedDate = changelog.checkedDate || zhChangelog.checkedDate;
    const headerStamp = document.querySelector('#header-checked-stamp span:last-child');
    if (headerStamp) headerStamp.textContent = `${copy.headerCheckPrefix} ${checkedDate}`;

    // 2. Render "If You Only Want to Know Three Things" (THE ESSENTIALS)
    const essentialsEl = document.getElementById('essentials-list');
    const essentials = changelog.essentials || zhChangelog.essentials || [];
    if (essentialsEl && essentials.length) {
      essentialsEl.innerHTML = essentials.map((item) => `
        <article class="essential-row tone-${escapeHtml(item.statusTone || 'btc')}">
          <div class="essential-num mono">${escapeHtml(item.num)}</div>
          <div class="essential-body">
            <div class="essential-top">
              <h3>${escapeHtml(item.question)}</h3>
              <span class="essential-status mono tone-${escapeHtml(item.statusTone || 'btc')}">${escapeHtml(item.status)}</span>
            </div>
            <p class="essential-answer">${escapeHtml(item.shortAnswer)}</p>

            <details class="essential-details">
              <summary class="mono">为什么这么判断 · 展开理由与适用边界</summary>
              <div class="essential-expand-body">
                <p>${escapeHtml(item.why)}</p>
                <p class="essential-cond">${escapeHtml(item.condition)}</p>
              </div>
            </details>

            <div class="essential-foot">
              <div class="essential-actions">
                <a class="essential-primary-link" href="${withLang(item.primaryAction.url, lang)}">${escapeHtml(item.primaryAction.label)}</a>
                ${item.secondaryAction ? `<a class="essential-sec-link" href="${withLang(item.secondaryAction.url, lang)}">${escapeHtml(item.secondaryAction.label)}</a>` : ''}
              </div>
              <div class="essential-meta mono">
                <a href="${escapeHtml(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.sourceLabel)} ↗</a>
                <span>·</span>
                <span>核查 ${escapeHtml(item.verifiedAt)}</span>
              </div>
            </div>
          </div>
        </article>
      `).join('');
    }

    // 2.5 Render "What Is X Arguing About Lately?" (Top 4 in 2x2 Scannable Board)
    const xDebateEl = document.getElementById('x-debate-grid');
    const allEvents = pulseData.items || [];
    const xDebateAllBtn = document.querySelector('#x-debates .cta-ghost');
    if (xDebateAllBtn && allEvents.length) {
      xDebateAllBtn.textContent = lang === 'en'
        ? `View all ${allEvents.length} X-debate checks →`
        : `进入 04 热点与问题查看全部 ${allEvents.length} 条拆解 →`;
    }
    if (xDebateEl && allEvents.length) {
      xDebateEl.innerHTML = allEvents.slice(0, 4).map((ev) => {
        const isPartial = ev.verificationStatus === 'partial' || ev.verificationStatus === 'pending';
        const isRevised = ev.verificationStatus === 'revised';
        const chipCls = isPartial ? 'chip-partial' : isRevised ? 'chip-revised' : 'chip-verified';
        const shortChip = (ev.verificationLabel || '').split('·')[0].trim();
        return `
          <a class="x-debate-card" href="${withLang(`./pulse.html#${ev.id}`, lang)}">
            <div class="x-debate-top mono">
              <span class="x-debate-badge">X 热议 · ${escapeHtml(ev.eventAt || ev.date)}</span>
              <span class="verify-chip ${chipCls}">${isPartial ? '◐ ' : isRevised ? 'Δ ' : '● '}${escapeHtml(shortChip)}</span>
            </div>
            <h3 class="x-debate-topic">${escapeHtml(ev.xTopic || ev.title)}</h3>
            <div class="x-debate-verdict">
              <span class="mono x-verdict-label">一句话降噪</span>
              <p>${escapeHtml(ev.oneLineVerdict || ev.takeaway)}</p>
            </div>
            <div class="x-debate-foot mono">
              <span>${escapeHtml(ev.layerTag || '')}</span>
              <span class="x-debate-cta">看完整拆解与原文 →</span>
            </div>
          </a>
        `;
      }).join('');
    }

    // 3. Render "What the Bitcoin Community Is Solving"
    const commEl = document.getElementById('community-grid');
    const highlights = changelog.communityHighlights || zhChangelog.communityHighlights || [];
    if (commEl && highlights.length) {
      commEl.innerHTML = highlights.map((h) => `
        <article class="community-col">
          <div class="community-top mono">
            <span class="community-num">${escapeHtml(h.num)}</span>
            <span class="community-status">${escapeHtml(h.status)}</span>
          </div>
          <h3>${escapeHtml(h.title)}</h3>
          <p>${escapeHtml(h.desc)}</p>
          <a class="room-enter" href="${withLang(h.url, lang)}">查看对应研究与证据 →</a>
        </article>
      `).join('');
    }

    // 4. Render Verification Summary (Clean & collapsible long notes so page breathes)
    document.getElementById('delta-stamp').textContent = `${checkedDate} · ${changelog.edition}`;
    document.getElementById('delta-summary').textContent = changelog.summary;
    document.getElementById('delta-grid').innerHTML = changelog.columns.map((col) => `
      <div class="delta-col kind-${escapeHtml(col.kind)}">
        <span class="mono delta-kicker">${escapeHtml(col.kicker)}</span>
        <h3>${escapeHtml(col.title)}</h3>
        <ul class="delta-clean-list">
          ${col.items.map((it) => `<li>${it.text}</li>`).join('')}
        </ul>
      </div>
    `).join('');

    // 5. Render Monitored Source Directories + Compact Automated Radar (Top 4 + expand toggle)
    const dirStrip = document.getElementById('source-dir-strip');
    if (dirStrip && sourcesData.directories?.length) {
      dirStrip.innerHTML = sourcesData.directories.map((d) => `
        <a class="source-dir-pill mono" href="${escapeHtml(d.url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(d.role)}">
          <span>${escapeHtml(d.name)}</span>
          <span aria-hidden="true">↗</span>
        </a>
      `).join('');
    }

    document.getElementById('radar-updated').textContent = `${copy.radarSyncPrefix}${radar.fetchedAt}`;
    const radarModeText = lang === 'en'
      ? `Automated pull (${copy.radarModePrefix}${(radar.sourcesMonitored || []).join(' / ')}). Raw engineering leads only—editorial conclusions live in the verified summary above.`
      : `自动监测公开仓库与技术论坛（${copy.radarModePrefix}${(radar.sourcesMonitored || []).join(' / ')}），未经人工解读。`;
    document.getElementById('radar-mode').textContent = radarModeText;

    const radarItems = radar.items || [];
    let radarExpanded = false;
    const radarListEl = document.getElementById('radar-list');
    const radarMoreWrap = document.getElementById('radar-more-wrap');

    function renderRadarRows() {
      const shown = radarExpanded ? radarItems : radarItems.slice(0, 4);
      radarListEl.innerHTML = shown.map((item) => `
        <a class="radar-row" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">
          <div class="radar-meta-col">
            <span class="mono radar-src">${escapeHtml(item.source)}</span>
            <span class="mono radar-raw-tag">${escapeHtml(copy.radarRawTag)}</span>
          </div>
          <span class="mono radar-layer">${escapeHtml(translateRadarLayer(item.layer || item.category || '', lang))}</span>
          <div class="radar-body">
            <strong>${escapeHtml(translateRadarTitle(item.title, lang))}</strong>
          </div>
          <div class="radar-dates mono">
            <span>${escapeHtml(copy.radarPubPrefix)}${escapeHtml(item.publishedAt || '未知')}</span>
          </div>
        </a>
      `).join('');

      if (radarMoreWrap) {
        if (radarItems.length > 4) {
          radarMoreWrap.innerHTML = `<button type="button" class="wizard-btn-ghost mono" id="toggle-radar-more">${radarExpanded ? '收起多余条目 ▲' : `展开其余 ${radarItems.length - 4} 条自动线索 ▼`}</button>`;
        } else {
          radarMoreWrap.innerHTML = '';
        }
      }
    }

    renderRadarRows();
    if (radarMoreWrap) {
      radarMoreWrap.addEventListener('click', (e) => {
        if (e.target.id === 'toggle-radar-more') {
          radarExpanded = !radarExpanded;
          renderRadarRows();
        }
      });
    }

    // 6. Featured Labs & Evergreen Questions (Clean 2-col spotlight; X Debates now live right near the top!)
    const featuredEl = document.getElementById('featured-split');
    const featuredQs = (questionsData.items || []).filter((q) =>
      ['quantum-break-bitcoin', 'p2sh-quantum-risk', 'address-reuse-exposure', 'taproot-attention', 'pqsb-mainnet-ready'].includes(q.id)
    );

    if (featuredEl) {
      featuredEl.innerHTML = `
        <div class="featured-col">
          <div class="col-kicker mono"><span>精选交互实验</span><span>· 亲手点一遍秒懂</span></div>
          <div class="featured-lab-list">
            <a class="featured-item" href="${withLang('./labs.html?lab=xray&type=p2sh&scenario=reuse', lang)}">
              <span class="mono featured-tag accent-btc">LAB A · 旗舰实验</span>
              <h3>为什么我只花了一笔，另一笔也受影响？</h3>
              <p>用 3 开头 P2SH 多签双 UTXO 直观演示花掉第一笔后的公钥暴露。</p>
            </a>
            <a class="featured-item" href="${withLang('./labs.html?lab=threat', lang)}">
              <span class="mono featured-tag accent-blue">LAB B · 威胁模型</span>
              <h3>互联网 TLS 换锁 vs 比特币公开账本</h3>
              <p>一眼拆清“先截获后解密”和“数字签名授权”的本质差别。</p>
            </a>
            <a class="featured-item" href="${withLang('./labs.html?lab=block', lang)}">
              <span class="mono featured-tag">LAB D · 4M WU 容量账单</span>
              <h3>换成抗量子签名，单块还能装几笔交易？</h3>
              <p>拉滑块直观对比 SHRINCS / ML-DSA / SLH-DSA 的体积代价。</p>
            </a>
          </div>
          <a href="${withLang('./labs.html', lang)}" class="room-enter" style="margin-top:20px;">进入全部 4 个原理实验 →</a>
        </div>

        <div class="featured-col col-right">
          <div class="col-kicker mono"><span>高频常青问题</span><span>· 共 ${questionsData.items.length} 问</span></div>
          <div class="featured-qa-list">
            ${featuredQs.map((q) => `
              <a class="featured-qa-row" href="${withLang(`./pulse.html?q=${q.id}`, lang)}">
                <div class="featured-qa-top">
                  <span class="mono featured-qa-cat">${escapeHtml(q.categoryLabel)}</span>
                  <span class="mono featured-qa-arrow">→</span>
                </div>
                <h3>${escapeHtml(q.title)}</h3>
                <p>${escapeHtml(q.shortAnswer)}</p>
              </a>
            `).join('')}
          </div>
          <a href="${withLang('./pulse.html?view=questions', lang)}" class="room-enter" style="margin-top:20px;">查看全部 ${questionsData.items.length} 条常青问题 →</a>
        </div>
      `;
    }
  } catch (err) {
    console.error('Failed to initialize home data:', err);
  }
}

initActiveNav();
initHeroAnatomy();
initRealityTicker();
initHomeData();
initCitationPopover();
initGlossaryDrawer();
initCopyButtons();
