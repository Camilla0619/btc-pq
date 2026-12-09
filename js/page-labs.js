import { XRAY_STATES, SIGNATURE_ALGOS } from './data/static.js';
import { initActiveNav, initCitationPopover, initGlossaryDrawer, initCopyButtons, citeBadge } from './common.js';

function renderXraySvg(state) {
  const isSafe = state.severity === 'safe';
  const isDanger = state.severity === 'danger';
  const strokeMain = isSafe ? '#7CC4E8' : isDanger ? '#F27D7D' : '#F7931A';
  const fillSoft = isSafe
    ? 'rgba(124,196,232,0.08)'
    : isDanger
      ? 'rgba(242,125,125,0.08)'
      : 'rgba(247,147,26,0.08)';

  const barrierTitle = state.shielded
    ? 'HASH160 遮蔽层'
    : state.mempool
      ? 'MEMPOOL 广播窗口'
      : state.id === 'p2tr'
        ? 'KEY-PATH 直写输出'
        : '历史花费已穿透';

  const barrierSub = state.shielded
    ? 'SHA-256 + RIPEMD-160'
    : state.mempool
      ? '待打包 · 数分钟窗口'
      : state.id === 'p2tr'
        ? '无哈希遮蔽层'
        : '公钥永久留在历史见证';

  const attackerLabel = state.shielded
    ? '仅见 20B 哈希摘要'
    : state.mempool
      ? '实时截获公钥 + 签名'
      : '直接读取椭圆曲线公钥';

  return `
    <svg viewBox="0 0 640 190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${state.label} 链上视野示意图">
      <defs>
        <marker id="arr-dim" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#666F7E" />
        </marker>
        <marker id="arr-sig" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="${strokeMain}" />
        </marker>
      </defs>
      <line x1="20" y1="98" x2="620" y2="98" stroke="rgba(255,255,255,0.05)" stroke-dasharray="2 6" />
      <text x="20" y="24" fill="#666F7E" font-family="JetBrains Mono, monospace" font-size="10" letter-spacing="1">01 · LOCAL WALLET</text>
      <circle cx="96" cy="98" r="46" fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.16)" stroke-width="1.2" />
      <text x="96" y="92" text-anchor="middle" fill="#F3F2EE" font-family="Noto Sans SC, sans-serif" font-size="13.5" font-weight="700">私钥 sk</text>
      <text x="96" y="112" text-anchor="middle" fill="#4FD1A5" font-family="JetBrains Mono, monospace" font-size="9.5">本地保密</text>
      <text x="96" y="168" text-anchor="middle" fill="#666F7E" font-family="JetBrains Mono, monospace" font-size="10">k · G → 公钥 pk</text>
      <line x1="146" y1="98" x2="218" y2="98" stroke="#666F7E" stroke-width="1.3" marker-end="url(#arr-dim)" />
      <text x="234" y="24" fill="${strokeMain}" font-family="JetBrains Mono, monospace" font-size="10" letter-spacing="1">02 · ON-CHAIN LAYER</text>
      <rect x="228" y="48" width="184" height="100" rx="50" fill="${fillSoft}" stroke="${strokeMain}" stroke-width="1.5" stroke-dasharray="${state.shielded ? 'none' : '5 4'}" />
      <text x="320" y="88" text-anchor="middle" fill="#F3F2EE" font-family="Noto Sans SC, sans-serif" font-size="13.5" font-weight="700">${barrierTitle}</text>
      <text x="320" y="108" text-anchor="middle" fill="#9CA3B0" font-family="JetBrains Mono, monospace" font-size="10">${barrierSub}</text>
      <text x="320" y="128" text-anchor="middle" fill="${strokeMain}" font-family="JetBrains Mono, monospace" font-size="9.5">${state.shielded ? 'PK: HIDDEN' : 'PK: VISIBLE'}</text>
      <line x1="416" y1="98" x2="484" y2="98" stroke="${strokeMain}" stroke-width="1.5" stroke-dasharray="${state.shielded ? '3 3' : 'none'}" marker-end="url(#arr-sig)" />
      <text x="492" y="24" fill="#666F7E" font-family="JetBrains Mono, monospace" font-size="10" letter-spacing="1">03 · PUBLIC VIEW</text>
      <circle cx="548" cy="98" r="54" fill="rgba(255,255,255,0.015)" stroke="${strokeMain}" stroke-opacity="0.55" stroke-width="1.2" />
      <text x="548" y="92" text-anchor="middle" fill="#F3F2EE" font-family="Noto Sans SC, sans-serif" font-size="12" font-weight="700">${attackerLabel}</text>
      <text x="548" y="114" text-anchor="middle" fill="${strokeMain}" font-family="JetBrains Mono, monospace" font-size="9.5">${state.shielded ? '✓ 无静态敞口' : '▲ 公钥已暴露'}</text>
    </svg>
  `;
}

function initXrayLab() {
  const panel = document.getElementById('panel-xray');
  let activeId = XRAY_STATES[0].id;

  function render() {
    const current = XRAY_STATES.find((s) => s.id === activeId);
    panel.innerHTML = `
      <div class="lab-top-row">
        <div>
          <h3>链上公钥透视镜 · 不同地址究竟暴露了什么？</h3>
          <p>切换 4 种真实使用状态，直观查看为什么同样是比特币，静态量子风险却截然不同。</p>
        </div>
        <div class="seg-switch" role="tablist" aria-label="切换地址状态">
          ${XRAY_STATES.map((s) => `
            <button type="button" class="seg-btn ${s.severity} ${s.id === activeId ? 'active' : ''}" data-state="${s.id}">${s.label}</button>
          `).join('')}
        </div>
      </div>
      <div class="xray-open-grid">
        <div class="xray-canvas">${renderXraySvg(current)}</div>
        <div class="xray-notes">
          <span class="signal-badge ${current.severity}">${current.threatLabel}</span>
          <div class="spec-lines">
            <div class="spec-line"><span>示例输出格式</span><span>${current.addressSample}</span></div>
            <div class="spec-line"><span>链上公开字段</span><span>${current.onChainVisible}</span></div>
            <div class="spec-line"><span>公钥状态</span><span class="${current.severity === 'safe' ? 'accent-blue' : current.severity === 'danger' ? 'accent-coral' : 'accent-btc'}">${current.pubkeyStatus}</span></div>
          </div>
          <p class="plain-note">${current.explain} ${citeBadge('optech')}</p>
        </div>
      </div>
    `;
  }

  panel.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (btn) {
      activeId = btn.dataset.state;
      render();
    }
  });
  render();
}

function initThreatLab() {
  const panel = document.getElementById('panel-threat');
  let mode = 'now';

  function render() {
    const isFuture = mode === 'future';
    panel.innerHTML = `
      <div class="lab-top-row">
        <div>
          <h3>为什么互联网急着 2027 换锁 ≠ 比特币明天完蛋？</h3>
          <p>切换时间情景，对比「加密通信（TLS / HTTPS）」与「公开账本数字签名（Bitcoin）」两套不同的威胁模型。</p>
        </div>
        <div class="seg-switch" role="group" aria-label="选择时间情景">
          <button type="button" class="seg-btn safe ${!isFuture ? 'active' : ''}" data-mode="now">情景 A · 今天（2026）</button>
          <button type="button" class="seg-btn danger ${isFuture ? 'active' : ''}" data-mode="future">情景 B · 未来 CRQC 出现</button>
        </div>
      </div>
      <div class="open-two-col">
        <div class="open-col ${isFuture ? 'rule-coral' : 'rule-btc'}">
          <div class="open-col-head">
            <h4>互联网加密通信（TLS / Cloudflare）</h4>
            <span class="signal-badge ${isFuture ? 'danger' : 'warn'}">${isFuture ? '历史密文全部泄密' : '今天已在倒计时'}</span>
          </div>
          <div class="step-list">
            <div class="step-item ${!isFuture ? 'hl-warn' : ''}">
              <span class="mono step-kicker">01 · 保护对象</span>
              <strong>需要长期保密的通信密文</strong>
              <p>金融传输、政务通信、医疗与企业内网隐私流量。</p>
            </div>
            <div class="step-item hl-danger">
              <span class="mono step-kicker">02 · 攻击模型</span>
              <strong>Harvest Now, Decrypt Later（先截获、后解密）</strong>
              <p>${isFuture
                ? '对手拿出十年前录下的加密流量，用量子计算机破解密钥交换，历史秘密瞬间曝光。'
                : '即便今天还没有量子计算机，对手今天录下密文存进硬盘，未来解开依然有极高价值。'}</p>
            </div>
            <div class="step-item ${isFuture ? 'hl-danger' : 'hl-warn'}">
              <span class="mono step-kicker">03 · 紧迫原因</span>
              <strong>今天发出的密文，必须保证十年后依然安全</strong>
              <p>因此大型互联网基础设施必须提前数年切换后量子密钥交换。</p>
            </div>
          </div>
        </div>

        <div class="open-col ${isFuture ? 'rule-btc' : 'rule-blue'}">
          <div class="open-col-head">
            <h4>比特币网络（公开账本 + 数字签名）</h4>
            <span class="signal-badge ${isFuture ? 'warn' : 'safe'}">${isFuture ? '仅暴露公钥面临盗币风险' : '无密文可事后解密'}</span>
          </div>
          <div class="step-list">
            <div class="step-item hl-safe">
              <span class="mono step-kicker">01 · 保护对象</span>
              <strong>链上没有密文，账本本来就是公开的</strong>
              <p>比特币用密码学不是为了藏信息，而是用数字签名证明“你有权花费这笔钱”。</p>
            </div>
            <div class="step-item ${isFuture ? 'hl-danger' : 'hl-safe'}">
              <span class="mono step-kicker">02 · 攻击模型</span>
              <strong>${isFuture ? '从已暴露公钥反推私钥，伪造转账签名' : '未暴露公钥的资产，今天录下链上数据也无从下手'}</strong>
              <p>${isFuture
                ? '早期 P2PK、重用地址和 Taproot 等已露公钥的 UTXO 面临离线破解；未重用哈希地址仅在广播进内存池的数分钟窗口暴露。'
                : '当前没有实用级量子计算机能攻破 secp256k1；保持“一笔一址”时，公钥根本未上链。'}</p>
            </div>
            <div class="step-item ${isFuture ? 'hl-warn' : 'hl-safe'}">
              <span class="mono step-kicker">03 · 真正的紧迫点</span>
              <strong>不是“明天被破”，而是“共识软分叉与全网迁移耗时数年”</strong>
              <p>开发者现在起草提案，是为了给漫长的审查与钱包升级留足缓冲时间。</p>
            </div>
          </div>
        </div>
      </div>
      <p class="editorial-footnote">
        <strong>中立校准：</strong>拆开这两种模型，不是说比特币无需准备——恰恰相反，去中心化网络升级极慢，提前启动草案非常合理。但把互联网 TLS 的时间表直接等同于“比特币只剩一年寿命”，是对两种密码学机制的典型误读。${citeBadge('optech')}
      </p>
    `;
  }

  panel.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (btn) {
      mode = btn.dataset.mode;
      render();
    }
  });
  render();
}

function initCryptoLab() {
  const panel = document.getElementById('panel-crypto');
  let scenario = 'today';

  function render() {
    const isCrqc = scenario === 'crqc';
    panel.innerHTML = `
      <div class="lab-top-row">
        <div>
          <h3>比特币的两道密码学防线：量子并不会同时击穿它们</h3>
          <p>切换算力假设，看清为什么 PQSB、BIP-360 和 SHRINCS 全部把重心放在哈希之上。</p>
        </div>
        <div class="seg-switch" role="group" aria-label="选择算力假设">
          <button type="button" class="seg-btn safe ${!isCrqc ? 'active' : ''}" data-sc="today">现实算力（2026）</button>
          <button type="button" class="seg-btn danger ${isCrqc ? 'active' : ''}" data-sc="crqc">假设未来出现容错大型量子机（CRQC）</button>
        </div>
      </div>
      <div class="open-two-col">
        <div class="open-col rule-coral">
          <div class="open-col-head">
            <h4>防线一 · 椭圆曲线签名（secp256k1）</h4>
            <span class="signal-badge ${isCrqc ? 'danger' : 'safe'}">${isCrqc ? '被 Shor 算法击穿' : '当前安全'}</span>
          </div>
          <p class="plain-note">支撑现行 <strong>ECDSA / Schnorr</strong> 签名，用来验证资产花费权限。</p>
          <div class="meter-wrap">
            <div class="meter-labels mono">
              <span>有效安全强度</span>
              <span class="${isCrqc ? 'accent-coral' : 'accent-blue'}">${isCrqc ? '崩溃（多项式时间反推私钥）' : '~128-bit 经典安全'}</span>
            </div>
            <div class="meter-track">
              <div class="meter-bar-fill" style="width:${isCrqc ? '8%' : '92%'};background:${isCrqc ? 'var(--alert-coral)' : 'var(--wave-blue)'};"></div>
            </div>
          </div>
          <div class="spec-lines">
            <div class="spec-line"><span>对应量子算法</span><span class="accent-coral">Shor 算法（指数级加速）</span></div>
            <div class="spec-line"><span>攻击成立前提</span><span>必须先看到链上公钥 + 具备数百至上千个高质量容错逻辑量子比特</span></div>
          </div>
        </div>

        <div class="open-col rule-blue">
          <div class="open-col-head">
            <h4>防线二 · 哈希函数（SHA-256）</h4>
            <span class="signal-badge safe">${isCrqc ? '依然稳固（仅平方级折半）' : '高度稳固'}</span>
          </div>
          <p class="plain-note">支撑 <strong>PoW 挖矿、地址哈希遮蔽（HASH160）</strong> 与纯哈希后量子签名（SHRINCS / SLH-DSA）。</p>
          <div class="meter-wrap">
            <div class="meter-labels mono">
              <span>原像搜索安全强度</span>
              <span class="accent-blue">${isCrqc ? '~128-bit（仍不可穷举）' : '256-bit 经典安全'}</span>
            </div>
            <div class="meter-track">
              <div class="meter-bar-fill" style="width:${isCrqc ? '76%' : '100%'};background:var(--wave-blue);"></div>
            </div>
          </div>
          <div class="spec-lines">
            <div class="spec-line"><span>对应量子算法</span><span class="accent-blue">Grover 算法（仅平方级加速）</span></div>
            <div class="spec-line"><span>实际影响</span><span>把 2²⁵⁶ 搜索空间降至 2¹²⁸——在物理尺度下依然牢不可破</span></div>
          </div>
        </div>
      </div>
      <p class="editorial-footnote">
        <strong>核心结论：</strong>量子对椭圆曲线是<strong>质变打击</strong>，对 SHA-256 只是<strong>量变折半</strong>。因此比特币后量子升级的本质，是用基于哈希或格密码的新签名逐步替换 ECDSA / Schnorr。${citeBadge('optech')} ${citeBadge('pqsb')}
      </p>
    `;
  }

  panel.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (btn) {
      scenario = btn.dataset.sc;
      render();
    }
  });
  render();
}

function initBlockLab() {
  const panel = document.getElementById('panel-block');
  let selectedAlgoId = 'slhdsa128s';
  let adoptionPct = 100;

  const BLOCK_LIMIT_WU = 4000000;
  const BASE_WU = 444;
  const BASE_TX = Math.floor(BLOCK_LIMIT_WU / BASE_WU);

  function render() {
    const algo = SIGNATURE_ALGOS.find((a) => a.id === selectedAlgoId);
    const p = adoptionPct / 100;
    const avgWu = algo.id === 'schnorr' ? BASE_WU : p * algo.txWeightWU + (1 - p) * BASE_WU;
    const txPerBlock = Math.floor(BLOCK_LIMIT_WU / avgWu);
    const tps = (txPerBlock / 600).toFixed(2);
    const dropPct = (((txPerBlock - BASE_TX) / BASE_TX) * 100).toFixed(1);

    const survivingCells = Math.max(1, Math.round((txPerBlock / BASE_TX) * 100));
    const pqShareCells = Math.round(survivingCells * p);
    const schnorrShareCells = survivingCells - pqShareCells;

    const cellsHtml = Array.from({ length: 100 }, (_, i) => {
      if (i < schnorrShareCells) return '<span class="m-cell c-blue"></span>';
      if (i < survivingCells) return `<span class="m-cell ${algo.severity === 'danger' ? 'c-coral' : 'c-btc'}"></span>`;
      return '<span class="m-cell"></span>';
    }).join('');

    const maxBytes = 7888;
    const sizeBarsHtml = SIGNATURE_ALGOS.map((a) => {
      const widthPct = Math.max(2, (a.totalBytes / maxBytes) * 100);
      const isCur = a.id === algo.id;
      const color = a.id === 'schnorr' ? 'var(--wave-blue)' : a.severity === 'danger' ? 'var(--alert-coral)' : 'var(--btc-orange)';
      return `
        <div class="size-row" style="${isCur ? 'color:var(--text-primary);font-weight:600;' : 'color:var(--text-muted);'}">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${a.name.split(' ')[0]}</span>
          <div class="size-track"><div class="size-fill" style="width:${widthPct}%;background:${color};opacity:${isCur ? 1 : 0.4};"></div></div>
          <span class="mono" style="text-align:right;">${a.totalBytes.toLocaleString()} B</span>
        </div>
      `;
    }).join('');

    panel.innerHTML = `
      <div class="lab-top-row">
        <div>
          <h3>4M WU 区块空间账单：为什么不能“明天就一键换锁”？</h3>
          <p>选择候选后量子签名算法并拖动采用率滑块，直观感受无额外见证折扣时的区块吞吐代价（具体权重规则待最终 BIP 核定）。${citeBadge('regtest')}</p>
        </div>
      </div>

      <div class="block-open-grid">
        <div>
          <div class="algo-rows">
            ${SIGNATURE_ALGOS.map((a) => `
              <button type="button" class="algo-row-btn ${a.id === algo.id ? 'active' : ''}" data-algo="${a.id}">
                <div class="algo-row-main">
                  <strong>${a.name}</strong>
                  <span>${a.family} · 公钥 ${a.pubkeyBytes}B + 签名 ${a.sigBytes}B</span>
                </div>
                <div class="algo-row-num mono">
                  <div>${a.totalBytes.toLocaleString()} B</div>
                  <div style="font-size:0.68rem;color:var(--text-muted);">${a.txWeightWU} WU (${a.ratio.toFixed(2)}x)</div>
                </div>
              </button>
            `).join('')}
          </div>

          <div class="slider-strip">
            <div class="slider-strip-head">
              <span>该签名在区块中的交易占比</span>
              <strong class="mono accent-btc">${algo.id === 'schnorr' ? '100%（基准）' : `${adoptionPct}%`}</strong>
            </div>
            <input type="range" id="adoption-slider" min="10" max="100" step="10" value="${adoptionPct}" ${algo.id === 'schnorr' ? 'disabled' : ''} />
          </div>
        </div>

        <div>
          <div class="kpi-strip">
            <div class="kpi-unit"><span class="mono">单块容量（4M WU）</span><strong>${txPerBlock.toLocaleString()}</strong></div>
            <div class="kpi-unit"><span class="mono">理论吞吐（TPS）</span><strong>${tps}</strong></div>
            <div class="kpi-unit"><span class="mono">相对基准降幅</span><strong class="${algo.id === 'schnorr' ? 'accent-blue' : 'accent-coral'}">${algo.id === 'schnorr' ? '0%' : `${dropPct}%`}</strong></div>
          </div>

          <div class="mono" style="display:flex;justify-content:space-between;font-size:0.72rem;color:var(--text-muted);">
            <span>相对吞吐残存矩阵（每格 ≈ 1% 基准容量）</span>
            <span>${survivingCells}% / 100%</span>
          </div>
          <div class="matrix-grid">${cellsHtml}</div>

          <div class="size-compare">
            <div class="mono" style="font-size:0.7rem;color:var(--text-muted);margin-bottom:2px;">公钥 + 签名总字节对比（Bytes）</div>
            ${sizeBarsHtml}
          </div>

          <p class="editorial-footnote" style="margin-top:20px;"><strong>工程权衡：</strong>${algo.note}</p>
        </div>
      </div>
    `;
  }

  panel.addEventListener('click', (e) => {
    const btn = e.target.closest('.algo-row-btn');
    if (btn) {
      selectedAlgoId = btn.dataset.algo;
      render();
    }
  });
  panel.addEventListener('input', (e) => {
    if (e.target.id === 'adoption-slider') {
      adoptionPct = Number(e.target.value);
      render();
    }
  });
  render();
}

function switchLab(labName) {
  const valid = ['xray', 'threat', 'crypto', 'block'];
  const target = valid.includes(labName) ? labName : 'xray';
  document.querySelectorAll('.tab-rail-btn').forEach((btn) => {
    const active = btn.dataset.lab === target;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.lab-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `panel-${target}`);
  });
}

function initLabTabs() {
  const params = new URLSearchParams(window.location.search);
  switchLab(params.get('lab') || 'xray');

  document.querySelector('.tab-rail').addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-rail-btn');
    if (!btn) return;
    switchLab(btn.dataset.lab);
    const url = new URL(window.location.href);
    url.searchParams.set('lab', btn.dataset.lab);
    window.history.replaceState({}, '', url);
  });
}

initActiveNav();
initXrayLab();
initThreatLab();
initCryptoLab();
initBlockLab();
initLabTabs();
initCitationPopover();
initGlossaryDrawer();
initCopyButtons();
