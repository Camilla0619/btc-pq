import { ANATOMY_LAYERS, TICKER_ITEMS } from './data/static.js';
import { initActiveNav, initCitationPopover, initGlossaryDrawer, initCopyButtons, loadJson } from './common.js';

function initHeroAnatomy() {
  const svgEl = document.getElementById('anatomy-svg');
  const placardEl = document.getElementById('anatomy-placard');
  const indexBarEl = document.getElementById('anatomy-index-bar');
  let activeId = 'shield'; // Start cleanly on 01 地址与遮蔽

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
          aria-label="防线层级 ${layer.num} ${layer.shortLabel}"
        >
          <rect class="callout-hit" x="625" y="${layer.labelY - 32}" width="265" height="82" />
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
            font-family="Noto Sans SC, sans-serif"
            font-size="21"
            font-weight="${isActive ? '700' : '500'}"
            letter-spacing="0.4"
          >
            <tspan fill="${subColor}" font-family="JetBrains Mono, monospace" font-size="16">${layer.num} · </tspan>${layer.shortLabel}
          </text>
          <text
            x="635"
            y="${layer.labelY + 25}"
            fill="${subColor}"
            font-family="JetBrains Mono, monospace"
            font-size="13"
            letter-spacing="0.9"
          >${layer.enSub}</text>
        </g>
      `;
    }).join('');

    const current = ANATOMY_LAYERS.find((l) => l.id === activeId);
    placardEl.className = `anatomy-placard tone-${current.tone}`;
    placardEl.innerHTML = `
      <div class="placard-kicker mono">
        <span>防线拆解 ${current.num} / 03</span>
        <span>·</span>
        <span>${current.enSub}</span>
      </div>
      <h2 class="placard-title">${current.title}</h2>
      <p class="placard-desc">${current.desc}</p>
      <a class="placard-jump" href="${current.jumpUrl}">${current.jumpText}</a>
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
  const track = document.getElementById('ticker-track');
  if (!track) return;

  const chunk = TICKER_ITEMS.map((item) => `
    <a class="ticker-item" href="${item.url}">
      <span class="ticker-diamond" aria-hidden="true">◆</span>
      <span class="ticker-tag mono">${item.tag}</span>
      <span class="ticker-text">${item.text}</span>
    </a>
  `).join('');

  // Duplicate twice for seamless infinite CSS scroll
  track.innerHTML = `<div class="ticker-group">${chunk}</div><div class="ticker-group" aria-hidden="true">${chunk}</div>`;
}

async function initHomeData() {
  try {
    const [changelog, radar, proposalsData, pulseData] = await Promise.all([
      loadJson('./data/changelog.json'),
      loadJson('./data/radar.json'),
      loadJson('./data/proposals.json'),
      loadJson('./data/pulse.json'),
    ]);

    const headerStamp = document.querySelector('#header-checked-stamp span:last-child');
    if (headerStamp) headerStamp.textContent = `核查 ${changelog.checkedDate}`;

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

    document.getElementById('radar-updated').textContent = `最近同步：${radar.fetchedAt}`;
    document.getElementById('radar-mode').textContent = `${radar.mode}（追踪源：${radar.sourcesMonitored.join(' / ')}）`;
    document.getElementById('radar-list').innerHTML = radar.items.map((item) => `
      <a class="radar-row" href="${item.url}" target="_blank" rel="noopener noreferrer">
        <div class="radar-meta-col">
          <span class="mono radar-src">${item.source}</span>
          <span class="mono radar-raw-tag">自动收录 · 未人工解读</span>
        </div>
        <span class="mono radar-layer">${item.layer}</span>
        <div class="radar-body">
          <strong>${item.title}</strong>
          <p>${item.summary}</p>
        </div>
        <div class="radar-dates mono">
          <span>来源日期：${item.publishedAt}</span>
          <span class="radar-fetch-sub">抓取日期：${item.fetchedAt}</span>
        </div>
      </a>
    `).join('');

    const partialPulseCount = pulseData.items.filter((i) => i.verificationStatus === 'partial').length;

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
