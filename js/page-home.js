import {
  getLang,
  getCopy,
  getStaticData,
  dataPath,
  withLang,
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
  if (summary.includes('最新提交：')) {
    return summary
      .replace(/^最新提交：/, 'Latest commit: ')
      .replace(/（[^）]*由 GitHub API 自动抓取）$/, ' (auto-fetched via GitHub API)');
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
  let activeId = 'shield'; // Start cleanly on 01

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
      <span class="ticker-tag mono">${item.tag}</span>
      <span class="ticker-text">${item.text}</span>
    </a>
  `).join('');

  // Duplicate twice for seamless infinite CSS scroll
  track.innerHTML = `<div class="ticker-group">${chunk}</div><div class="ticker-group" aria-hidden="true">${chunk}</div>`;
}

async function initHomeData() {
  const lang = getLang();
  const copy = getCopy();

  try {
    const [changelog, radar, proposalsData, pulseData] = await Promise.all([
      loadJson(dataPath('changelog.json')),
      loadJson('./data/radar.json'),
      loadJson(dataPath('proposals.json')),
      loadJson(dataPath('pulse.json')),
    ]);

    const headerStamp = document.querySelector('#header-checked-stamp span:last-child');
    if (headerStamp) headerStamp.textContent = `${copy.headerCheckPrefix} ${changelog.checkedDate}`;

    document.getElementById('delta-stamp').textContent = `${changelog.checkedDate} · ${changelog.edition}`;
    document.getElementById('delta-summary').textContent = changelog.summary;
    document.getElementById('delta-grid').innerHTML = changelog.columns.map((col) => `
      <div class="delta-col kind-${col.kind}">
        <span class="mono delta-kicker">${col.kicker}</span>
        <h3>${col.title}</h3>
        <ul>
          ${col.items.map((it) => `<li>${it.text}</li>`).join('')}
        </ul>
      </div>
    `).join('');

    document.getElementById('radar-updated').textContent = `${copy.radarSyncPrefix}${radar.fetchedAt}`;
    const radarModeText = lang === 'en'
      ? `Automated daily GitHub Actions pull (${copy.radarModePrefix}${radar.sourcesMonitored.join(' / ')}). Raw engineering leads only—editorial verification lives in the summary above.`
      : `${radar.mode}（${copy.radarModePrefix}${radar.sourcesMonitored.join(' / ')}）`;
    document.getElementById('radar-mode').textContent = radarModeText;

    document.getElementById('radar-list').innerHTML = radar.items.map((item) => `
      <a class="radar-row" href="${item.url}" target="_blank" rel="noopener noreferrer">
        <div class="radar-meta-col">
          <span class="mono radar-src">${item.source}</span>
          <span class="mono radar-raw-tag">${copy.radarRawTag}</span>
        </div>
        <span class="mono radar-layer">${translateRadarLayer(item.layer, lang)}</span>
        <div class="radar-body">
          <strong>${translateRadarTitle(item.title, lang)}</strong>
          <p>${translateRadarSummary(item.summary, lang)}</p>
        </div>
        <div class="radar-dates mono">
          <span>${copy.radarPubPrefix}${item.publishedAt}</span>
          <span class="radar-fetch-sub">${copy.radarFetchPrefix}${item.fetchedAt}</span>
        </div>
      </a>
    `).join('');

    const partialPulseCount = pulseData.items.filter((i) => i.verificationStatus === 'partial').length;

    if (lang === 'en') {
      document.getElementById('rooms-grid').innerHTML = `
        <article class="room-col">
          <div>
            <span class="mono room-kicker">01 · INTERACTIVE MECHANICS</span>
            <h3>Principle Labs</h3>
            <p>Four hands-on modules explaining public-key exposure, why web TLS differs from Bitcoin, Shor vs. Grover asymmetry, and the real block-space cost of post-quantum signatures.</p>
            <ul class="room-highlights">
              <li>Switch across 4 real Bitcoin address states to see what appears on-chain</li>
              <li>Compare Cloudflare's 2027 web TLS urgency against Bitcoin's public ledger</li>
              <li>Simulate 4M WU block throughput with PQ signature candidates</li>
            </ul>
          </div>
          <a href="${withLang('./labs.html', lang)}" class="room-enter">Enter 01 Principle Labs →</a>
        </article>

        <article class="room-col">
          <div>
            <span class="mono room-kicker">02 · VERIFY PROPOSALS</span>
            <h3>Evidence Matrix</h3>
            <p>Compare ${proposalsData.proposals.length} major Bitcoin post-quantum paths across layers 01–03, scored independently on spec, code, reproducible tests, mainnet demos, Bitcoin audit, and production use.</p>
            <ul class="room-highlights">
              <li>01 Address & Shield: PQSB, BIP-360 (P2MR), QSB</li>
              <li>02 Signature & Key: SHRINCS, ML-DSA / Falcon / SLH-DSA</li>
              <li>03 Consensus & Legacy: BIP-361, Hourglass throttling & recovery</li>
            </ul>
          </div>
          <a href="${withLang('./matrix.html', lang)}" class="room-enter">Enter 02 Evidence Matrix →</a>
        </article>

        <article class="room-col">
          <div>
            <span class="mono room-kicker">03 · FACT-CHECK & HYGIENE</span>
            <h3>Signal vs. Noise & Self-Check</h3>
            <p>Deconstruct viral quantum panic and FOMO claims with direct primary links, then run a 4-question local hygiene check on your storage habits.</p>
            <ul class="room-highlights">
              <li>${pulseData.items.length} viral narratives checked (${partialPulseCount} transparently flagged as Partially Verified)</li>
              <li>4-question local self-check (no wallet connect, no seed phrases, zero uploads)</li>
              <li>Unfamiliar with a term? Click "Glossary" anytime in the top bar</li>
            </ul>
          </div>
          <a href="${withLang('./pulse.html', lang)}" class="room-enter">Enter 03 Noise & Check →</a>
        </article>
      `;
    } else {
      document.getElementById('rooms-grid').innerHTML = `
        <article class="room-col">
          <div>
            <span class="mono room-kicker">01 · 动手看懂原理</span>
            <h3>原理实验室</h3>
            <p>用 4 个可点击的交互实验，把地址公钥暴露、互联网加密与比特币签名的区别、量子算法边界和区块容量代价一次看明白。</p>
            <ul class="room-highlights">
              <li>切换 4 种真实比特币地址，看链上究竟露出了什么</li>
              <li>对比 Cloudflare 2027 警报与比特币的威胁机制</li>
              <li>拖动滑块模拟抗量子签名对 4M 区块容量的冲击</li>
            </ul>
          </div>
          <a href="./labs.html" class="room-enter">进入 01 原理实验室 →</a>
        </article>

        <article class="room-col">
          <div>
            <span class="mono room-kicker">02 · 查清方案进展</span>
            <h3>方案证据矩阵</h3>
            <p>把当前讨论最多的 ${proposalsData.proposals.length} 条抗量子路线按 01–03 防线层排开，逐项核查论文、代码、测试、主网记录、集成审查与主网生产使用。</p>
            <ul class="room-highlights">
              <li>01 地址与遮蔽：PQSB、BIP-360（P2MR）、QSB</li>
              <li>02 签名与私钥：SHRINCS、ML-DSA / Falcon / SLH-DSA</li>
              <li>03 共识与旧币：BIP-361、沙漏限速与恢复构想</li>
            </ul>
          </div>
          <a href="./matrix.html" class="room-enter">进入 02 方案证据矩阵 →</a>
        </article>

        <article class="room-col">
          <div>
            <span class="mono room-kicker">03 · 核对热点与自查</span>
            <h3>热点降噪与习惯自查</h3>
            <p>拆解 X 和媒体上流传最广的恐慌与 FOMO 说法，直接附上可点击的一手原文链接，并用 4 个问题对照你的存币习惯。</p>
            <ul class="room-highlights">
              <li>已拆解 ${pulseData.items.length} 条热点说法（${partialPulseCount} 条待补具体公告原链）</li>
              <li>4 题纯本地存币习惯自查（绝不连钱包、不填地址）</li>
              <li>看不懂专业词？随时点右上角打开「术语词典」</li>
            </ul>
          </div>
          <a href="./pulse.html" class="room-enter">进入 03 热点与自查 →</a>
        </article>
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
