import {
  getStaticData,
  escapeHtml,
  initActiveNav,
  initCitationPopover,
  initGlossaryDrawer,
  initCopyButtons,
  copyTextWithFeedback,
  loadJson,
  citeBadge,
  termLink,
} from './common.js';

const { SIGNATURE_ALGOS } = getStaticData();

const TONE_COLOR = {
  mint: '#52D9AD',
  amber: '#E8A849',
  btc: '#F7931A',
  blue: '#7CC4E8',
  gray: '#8E99AD',
};

function updateUrlParams(updates) {
  const url = new URL(window.location.href);
  Object.entries(updates).forEach(([k, v]) => {
    if (v === null || v === undefined || v === '') url.searchParams.delete(k);
    else url.searchParams.set(k, v);
  });
  window.history.replaceState({}, '', url);
}

function buildShareUrl(paramsObj) {
  const url = new URL(window.location.href);
  ['lab', 'type', 'scenario', 'mode', 'sc', 'algo'].forEach((k) => url.searchParams.delete(k));
  Object.entries(paramsObj).forEach(([k, v]) => {
    if (v) url.searchParams.set(k, v);
  });
  return url.toString();
}

/* ===========================================================
   LAB A: 6 Address/Output Types x 4 Lifecycle States
   + P2SH 3 Sub-Examples + Flagship Dual-UTXO 3-Act Demo
=========================================================== */
function renderXrayFlowSvg(typeObj, scObj) {
  const color = TONE_COLOR[scObj.statusTone] || '#7CC4E8';
  const fillSoft = scObj.statusTone === 'mint'
    ? 'rgba(82,217,173,0.09)'
    : scObj.statusTone === 'amber'
      ? 'rgba(232,168,73,0.10)'
      : 'rgba(142,153,173,0.08)';
  const isMint = scObj.statusTone === 'mint';

  return `
    <svg viewBox="0 0 680 198" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeHtml(typeObj.prefix)} ${escapeHtml(scObj.statusText)}">
      <defs>
        <marker id="xa-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#7CC4E8" />
        </marker>
        <marker id="xa-tone" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="${color}" />
        </marker>
      </defs>

      <line x1="20" y1="102" x2="660" y2="102" stroke="rgba(255,255,255,0.05)" stroke-dasharray="2 6" />

      <!-- 01 Local Wallet -->
      <text x="20" y="24" fill="#8E99AD" font-family="JetBrains Mono, monospace" font-size="10.5" letter-spacing="0.8">01 · 本地钱包 (LOCAL)</text>
      <rect x="20" y="48" width="164" height="106" rx="14" fill="rgba(247,147,26,0.06)" stroke="rgba(247,147,26,0.45)" stroke-width="1.3" />
      <text x="102" y="84" text-anchor="middle" fill="#F5F4F0" font-family="Noto Sans SC, sans-serif" font-size="13.5" font-weight="700">私钥 sk · 资产控制</text>
      <text x="102" y="106" text-anchor="middle" fill="#F7931A" font-family="JetBrains Mono, monospace" font-size="10">本地保密 · 不上链</text>
      <text x="102" y="132" text-anchor="middle" fill="#8E99AD" font-family="JetBrains Mono, monospace" font-size="9.5">${escapeHtml(typeObj.id.toUpperCase())}</text>

      <line x1="188" y1="102" x2="232" y2="102" stroke="#7CC4E8" stroke-width="1.4" marker-end="url(#xa-blue)" />

      <!-- 02 On-chain public layer -->
      <text x="242" y="24" fill="#7CC4E8" font-family="JetBrains Mono, monospace" font-size="10.5" letter-spacing="0.8">02 · 链上公开信息 (ON-CHAIN)</text>
      <rect x="238" y="46" width="212" height="110" rx="55" fill="${fillSoft}" stroke="${color}" stroke-width="1.5" stroke-dasharray="${isMint ? 'none' : '5 4'}" />
      <text x="344" y="88" text-anchor="middle" fill="#F5F4F0" font-family="Noto Sans SC, sans-serif" font-size="12.5" font-weight="700">${escapeHtml(scObj.chainBoxTitle.slice(0, 22))}</text>
      <text x="344" y="110" text-anchor="middle" fill="#BCC4D3" font-family="JetBrains Mono, monospace" font-size="9.5">${escapeHtml(scObj.chainBoxSub.slice(0, 32))}</text>
      <text x="344" y="134" text-anchor="middle" fill="${color}" font-family="JetBrains Mono, monospace" font-size="9.5">${isMint ? '当前输出未直接披露公钥' : '存在链上公钥/脚本可见性'}</text>

      <line x1="454" y1="102" x2="496" y2="102" stroke="${color}" stroke-width="1.4" stroke-dasharray="${isMint ? '3 3' : 'none'}" marker-end="url(#xa-tone)" />

      <!-- 03 External Observer -->
      <text x="502" y="24" fill="#8E99AD" font-family="JetBrains Mono, monospace" font-size="10.5" letter-spacing="0.8">03 · 外部观察者</text>
      <rect x="500" y="48" width="160" height="106" rx="14" fill="rgba(124,196,232,0.05)" stroke="${color}" stroke-opacity="0.6" stroke-width="1.3" />
      <text x="580" y="86" text-anchor="middle" fill="#F5F4F0" font-family="Noto Sans SC, sans-serif" font-size="12" font-weight="700">${isMint ? '仅见哈希摘要' : '可读取公钥/脚本'}</text>
      <text x="580" y="109" text-anchor="middle" fill="${color}" font-family="JetBrains Mono, monospace" font-size="9.5">${isMint ? '未直接获知公钥' : '条件性暴露 · 非被盗'}</text>
      <text x="580" y="132" text-anchor="middle" fill="#8E99AD" font-family="JetBrains Mono, monospace" font-size="9">公开账本视角</text>
    </svg>
  `;
}

async function initXrayLab(initialParams) {
  const panel = document.getElementById('panel-xray');
  const data = await loadJson('./data/address-types.json');

  const validTypes = data.types.map((t) => t.id);
  const validStates = data.states.map((s) => s.id);

  let activeType = validTypes.includes(initialParams.type) ? initialParams.type : 'p2wpkh';
  let activeState = validStates.includes(initialParams.scenario)
    ? initialParams.scenario
    : initialParams.scenario === 'reuse'
      ? 'spent_remaining'
      : 'receive_first';

  // Flagship P2SH Dual-UTXO state
  let dualMode = 'same'; // 'same' | 'diff'
  let dualAct = initialParams.scenario === 'reuse' ? 2 : 1;

  function render() {
    const typeObj = data.types.find((t) => t.id === activeType) || data.types[0];
    const scObj = typeObj.scenarios[activeState] || typeObj.scenarios.receive_first;
    const dual = data.p2shDualUtxoDemo;
    const acts = dualMode === 'same' ? dual.sameAddressActs : dual.diffAddressActs;
    const curAct = acts[dualAct - 1] || acts[0];
    const shareUrl = buildShareUrl({
      lab: 'xray',
      type: activeType,
      scenario: activeType === 'p2sh' && dualAct > 1 ? 'reuse' : activeState,
    });

    panel.innerHTML = `
      <div class="lab-intro-bar">
        <div>
          <span class="mono lab-one-liner-tag">一句话结论</span>
          <p class="lab-one-liner">${escapeHtml(typeObj.oneLiner)}</p>
        </div>
        <button type="button" class="copy-share-btn mono" data-share-url="${escapeHtml(shareUrl)}">复制当前实验链接</button>
      </div>

      <!-- Dimension 1: Address / Output Type -->
      <div class="dim-control-block">
        <div class="dim-label mono">维度一 · 选择地址 / 输出类型（主界面显示常见前缀，下方为技术名称）</div>
        <div class="type-pill-rail" role="tablist" aria-label="选择地址类型">
          ${data.types.map((t) => `
            <button type="button" class="type-pill-btn ${t.id === activeType ? 'active' : ''}" data-type="${escapeHtml(t.id)}" role="tab" aria-selected="${t.id === activeType}">
              <strong>${escapeHtml(t.prefix)}</strong>
              <span class="mono">${escapeHtml(t.id.toUpperCase())}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Dimension 2: Transaction Lifecycle State -->
      <div class="dim-control-block">
        <div class="dim-label mono">维度二 · 选择使用与交易阶段（Mempool 是交易阶段，而非地址类型）</div>
        <div class="seg-switch" role="tablist" aria-label="选择交易状态">
          ${data.states.map((st) => `
            <button type="button" class="seg-btn ${st.id === activeState ? 'active' : ''}" data-state="${escapeHtml(st.id)}" role="tab" aria-selected="${st.id === activeState}">
              ${escapeHtml(st.label)}
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Main X-Ray Visual & Notes -->
      <div class="xray-open-grid">
        <div class="xray-canvas">
          ${renderXrayFlowSvg(typeObj, scObj)}
          <div class="semantic-legend mono">
            <span><i style="background:#F7931A;"></i>资产/私钥</span>
            <span><i style="background:#7CC4E8;"></i>链上公开结构</span>
            <span><i style="background:#52D9AD;"></i>当前输出未直接披露</span>
            <span><i style="background:#E8A849;"></i>条件性暴露</span>
            <span><i style="background:#8E99AD;"></i>已花费/不适用</span>
          </div>
        </div>
        <div class="xray-notes">
          <span class="status-chip tone-${escapeHtml(scObj.statusTone)} mono">${escapeHtml(scObj.statusText)}</span>
          <div class="spec-lines">
            <div class="spec-line"><span>输出类型 / 虚构示例</span><span>${escapeHtml(typeObj.techName)} · ${escapeHtml(typeObj.sample)}</span></div>
            <div class="spec-line"><span>本地钱包状态</span><span>${escapeHtml(scObj.walletText)}</span></div>
            <div class="spec-line"><span>链上公开信息</span><span>${escapeHtml(scObj.chainBoxTitle)}</span></div>
            <div class="spec-line"><span>外部观察者视角</span><span>${escapeHtml(scObj.observerText)}</span></div>
          </div>
          <p class="plain-note"><strong>你刚刚观察到了什么：</strong>${escapeHtml(scObj.takeaway)}</p>
          <p class="caution-inline">${escapeHtml(typeObj.caution)}</p>

          <details class="tech-expand">
            <summary class="mono">展开技术细节与原始协议（${escapeHtml(typeObj.bipLabel)}）</summary>
            <p>${escapeHtml(scObj.techDetail)}</p>
            <div class="link-strip" style="margin-top:10px;">
              <a class="inline-source-link" href="${escapeHtml(typeObj.bipUrl)}" target="_blank" rel="noopener noreferrer">阅读 ${escapeHtml(typeObj.bipLabel)} 原文 ↗</a>
              <button type="button" class="inline-source-link" data-open-glossary="${escapeHtml(typeObj.id.toUpperCase())}">在术语词典查看 ${escapeHtml(typeObj.id.toUpperCase())}</button>
            </div>
          </details>
        </div>
      </div>

      <!-- Expandable P2SH 3 Sub-Examples (Shown prominently when P2SH selected, or available below) -->
      ${typeObj.subExamples ? `
        <div class="p2sh-sub-section">
          <div class="dim-label mono">P2SH 细分拆解 · 为什么不能把所有 3 开头地址视为同一种脚本？</div>
          <div class="p2sh-sub-grid">
            ${typeObj.subExamples.map((sub) => `
              <article class="p2sh-sub-card">
                <h4>${escapeHtml(sub.name)}</h4>
                <p><strong>收款时公开：</strong>${escapeHtml(sub.onReceive)}</p>
                <p><strong>花费时公开：</strong>${escapeHtml(sub.onSpend)}</p>
                <p><strong>公钥暴露条件：</strong>${escapeHtml(sub.exposure)}</p>
              </article>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <!-- FLAGSHIP EXPERIMENT: P2SH DUAL-UTXO 3-ACT INTERACTIVE DEMO -->
      <section class="dual-utxo-stage" id="p2sh-dual-demo" aria-label="P2SH 双 UTXO 花费演示">
        <div class="dual-head">
          <div>
            <span class="mono accent-btc" style="font-size:0.8rem;letter-spacing:0.06em;">FLAGSHIP EXPERIMENT · 旗舰情景实验</span>
            <h3>${escapeHtml(dual.title)}</h3>
            <p>${escapeHtml(dual.subtitle)}</p>
          </div>
          <div class="seg-switch">
            <button type="button" class="seg-btn ${dualMode === 'same' ? 'active' : ''}" data-dual-mode="same">同一个 3 开头多签地址</button>
            <button type="button" class="seg-btn safe ${dualMode === 'diff' ? 'active' : ''}" data-dual-mode="diff">换成两个不同地址试试</button>
          </div>
        </div>

        <div class="dual-assumptions">
          <strong class="mono">明确前提条件：</strong>
          <ul>
            ${(dualMode === 'same' ? dual.initialAssumptions : dual.differentAddrAssumptions).map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
          </ul>
        </div>

        <div class="dual-stage-card">
          <div class="dual-act-top">
            <span class="mono dual-act-badge">${escapeHtml(curAct.badge)}</span>
            <span class="mono" style="font-size:0.78rem;color:var(--text-muted);">第 ${curAct.act} / 3 幕</span>
          </div>
          <h4 class="dual-act-title">${escapeHtml(curAct.headline)}</h4>

          <div class="utxo-pair-grid">
            <div class="utxo-box tone-${escapeHtml(curAct.utxoA.tone)}">
              <div class="utxo-top">
                <strong class="mono">${escapeHtml(curAct.utxoA.label)}</strong>
                <span class="status-chip tone-${escapeHtml(curAct.utxoA.tone)} mono">${escapeHtml(curAct.utxoA.status)}</span>
              </div>
              <div class="utxo-script mono">${dualMode === 'same' ? '锁定条件：HASH160(redeemScript #1)' : '锁定条件：HASH160(redeemScript #1)'}</div>
            </div>

            <div class="utxo-box tone-${escapeHtml(curAct.utxoB.tone)}">
              <div class="utxo-top">
                <strong class="mono">${escapeHtml(curAct.utxoB.label)}</strong>
                <span class="status-chip tone-${escapeHtml(curAct.utxoB.tone)} mono">${escapeHtml(curAct.utxoB.status)}</span>
              </div>
              <div class="utxo-script mono">${dualMode === 'same' ? '锁定条件：HASH160(redeemScript #1) · 与 A 相同' : '锁定条件：HASH160(redeemScript #2) · 独立脚本'}</div>
            </div>
          </div>

          <div class="dual-chain-bar">
            <span class="mono" style="color:var(--wave-blue);font-size:0.78rem;">链上公开信息变化：</span>
            <p>${escapeHtml(curAct.chainView)}</p>
          </div>

          <p class="dual-conclusion">${escapeHtml(curAct.conclusion)}</p>

          <div class="dual-controls">
            ${dualAct === 1 ? `<button type="button" class="cta-primary" data-dual-act="2">花掉第一笔（0.3 BTC） →</button>` : ''}
            ${dualAct === 2 ? `<button type="button" class="cta-primary" data-dual-act="3">交易打包确认后发生了什么 →</button>` : ''}
            ${dualAct > 1 ? `<button type="button" class="wizard-btn-ghost mono" data-dual-act="1">重新播放</button>` : ''}
            <button type="button" class="wizard-btn-ghost mono" data-dual-mode="${dualMode === 'same' ? 'diff' : 'same'}">
              ${dualMode === 'same' ? '换成两个不同地址试试' : '切回同一个地址对比'}
            </button>
            <button type="button" class="copy-share-btn mono" data-share-url="${escapeHtml(buildShareUrl({ lab: 'xray', type: 'p2sh', scenario: 'reuse' }))}">复制此实验分享链接</button>
          </div>

          <details class="tech-expand" style="margin-top:16px;">
            <summary class="mono">查看技术细节与 BIP-16 / BIP-141 原始协议</summary>
            <p>
              在传统 P2SH（${termLink('P2SH', 'BIP-16')}）2-of-3 多签中，${termLink('Redeem Script', 'redeemScript')} 形式为 <code>OP_2 &lt;pk1&gt; &lt;pk2&gt; &lt;pk3&gt; OP_3 OP_CHECKMULTISIG</code>。
              收款时链上只有其 20 字节 HASH160；花费 UTXO A 时，交易输入必须在 <code>scriptSig</code> 提供完整 <code>redeemScript</code>，因此 pk1/pk2/pk3 三把公钥同时公开。
              只要 UTXO B 仍锁定在同一 <code>HASH160(redeemScript)</code> 上，它就不再享有公钥隐藏缓冲。若改用独立子密钥生成的不同地址，则花费 A 不会披露 B 的脚本。
            </p>
            <div class="link-strip" style="margin-top:10px;">
              ${data.bips.map((b) => `<a class="inline-source-link" href="${escapeHtml(b.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(b.label)} ↗</a>`).join('')}
            </div>
          </details>
        </div>
      </section>
    `;
  }

  panel.addEventListener('click', (e) => {
    const shareBtn = e.target.closest('[data-share-url]');
    if (shareBtn) {
      copyTextWithFeedback(shareBtn, shareBtn.dataset.shareUrl, '✓ 已复制实验链接');
      return;
    }

    const typeBtn = e.target.closest('[data-type]');
    if (typeBtn) {
      activeType = typeBtn.dataset.type;
      updateUrlParams({ lab: 'xray', type: activeType, scenario: activeState });
      render();
      return;
    }

    const stateBtn = e.target.closest('[data-state]');
    if (stateBtn) {
      activeState = stateBtn.dataset.state;
      updateUrlParams({ lab: 'xray', type: activeType, scenario: activeState });
      render();
      return;
    }

    const modeBtn = e.target.closest('[data-dual-mode]');
    if (modeBtn) {
      dualMode = modeBtn.dataset.dualMode;
      dualAct = 1;
      render();
      return;
    }

    const actBtn = e.target.closest('[data-dual-act]');
    if (actBtn) {
      dualAct = Number(actBtn.dataset.dualAct);
      render();
    }
  });

  render();

  if (initialParams.scenario === 'reuse') {
    setTimeout(() => {
      document.getElementById('p2sh-dual-demo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
  }
}

/* ===========================================================
   LAB B: Web TLS vs Bitcoin Signatures (Calm, Neutral Framing)
=========================================================== */
function initThreatLab(initialParams) {
  const panel = document.getElementById('panel-threat');
  let mode = initialParams.mode === 'future' ? 'future' : 'now';

  function render() {
    const isFuture = mode === 'future';
    const shareUrl = buildShareUrl({ lab: 'threat', mode });

    panel.innerHTML = `
      <div class="lab-intro-bar">
        <div>
          <span class="mono lab-one-liner-tag">一句话结论</span>
          <p class="lab-one-liner">互联网通信急着升级后量子加密，是为了防止“今天录下的密文十年后被解密”；比特币账本本来就公开、没有密文，紧迫点在于去中心化共识与钱包迁移耗时数年。</p>
        </div>
        <button type="button" class="copy-share-btn mono" data-share-url="${escapeHtml(shareUrl)}">复制当前实验链接</button>
      </div>

      <div class="lab-top-row">
        <div>
          <h3>为什么互联网急着升级加密，比特币却有不同的时间表？</h3>
          <p>切换时间情景，对比「加密通信保密（TLS / HTTPS）」与「公开账本数字签名（Bitcoin）」两套威胁模型与时间窗口。</p>
        </div>
        <div class="seg-switch" role="group" aria-label="选择时间情景">
          <button type="button" class="seg-btn safe ${!isFuture ? 'active' : ''}" data-mode="now">情景 A · 当前现实（2026）</button>
          <button type="button" class="seg-btn ${isFuture ? 'active' : ''}" data-mode="future">情景 B · 假设未来出现 CRQC</button>
        </div>
      </div>

      <div class="open-two-col">
        <div class="open-col ${isFuture ? 'rule-coral' : 'rule-btc'}">
          <div class="open-col-head">
            <h4>互联网加密通信（TLS / HTTPS）</h4>
            <span class="status-chip tone-${isFuture ? 'amber' : 'btc'} mono">${isFuture ? '历史密文可能追溯泄密' : '保密窗口已开始计时'}</span>
          </div>
          <div class="step-list">
            <div class="step-item">
              <span class="mono step-kicker">01 · 核心目标</span>
              <strong>保护必须长期保密的传输密文</strong>
              <p>政务通信、金融数据、医疗记录与企业内部加密流量。</p>
            </div>
            <div class="step-item">
              <span class="mono step-kicker">02 · 威胁模型</span>
              <strong>Harvest Now, Decrypt Later（先截获、后解密）</strong>
              <p>${isFuture
                ? '对手取出多年前录下的加密流量，利用量子计算破解当年的密钥交换，历史秘密被追溯曝光。'
                : '即使今天没有可用量子计算机，现在录下密文并长期存盘，未来解开仍可能造成实质泄密。'}</p>
            </div>
            <div class="step-item">
              <span class="mono step-kicker">03 · 时间窗口</span>
              <strong>今天发出的密文，必须保证未来十年依然保密</strong>
              <p>因此云服务与互联网基础设施普遍需要提前数年切换后量子密钥交换。</p>
            </div>
          </div>
        </div>

        <div class="open-col ${isFuture ? 'rule-btc' : 'rule-blue'}">
          <div class="open-col-head">
            <h4>比特币网络（公开账本 + 数字签名）</h4>
            <span class="status-chip tone-${isFuture ? 'amber' : 'mint'} mono">${isFuture ? '已公开公钥面临签名伪造风险' : '无密文可供事后解密'}</span>
          </div>
          <div class="step-list">
            <div class="step-item">
              <span class="mono step-kicker">01 · 核心目标</span>
              <strong>验证交易授权，账本数据本身完全公开</strong>
              <p>比特币用密码学证明“你有权花费这笔 UTXO”，而不是隐藏账本内容。</p>
            </div>
            <div class="step-item">
              <span class="mono step-kicker">02 · 威胁模型</span>
              <strong>${isFuture ? '从已公开公钥反推私钥并伪造花费签名' : '未公开公钥的哈希输出，今天录下链上数据无从下手'}</strong>
              <p>${isFuture
                ? 'P2PK、复用老地址与 Taproot 等已露公钥的输出面临离线攻击；未复用哈希地址仅在交易广播确认前的短暂窗口公开公钥。'
                : '截至 2026-12-12 公开资料尚无实用量子攻击；未花过且未复用的哈希地址甚至没有把原始公钥放到链上。'}</p>
            </div>
            <div class="step-item">
              <span class="mono step-kicker">03 · 真正需要提前准备的原因</span>
              <strong>去中心化软分叉、公开评审与全网钱包迁移耗时数年</strong>
              <p>核心开发者在 2026 年底将后量子签名列为最高优先级，是为了给漫长的共识与生态过渡留出缓冲。</p>
            </div>
          </div>
        </div>
      </div>

      <p class="editorial-footnote">
        <strong>你刚刚观察到了什么：</strong>拆清这两种威胁模型，并不是说比特币可以高枕无忧——恰恰相反，去中心化升级很慢，提前起草方案很合理；但把互联网 TLS 的迁移时间表直接等同于“比特币倒计时”，属于典型的概念混淆。${citeBadge('optech')} ${citeBadge('delving3166')}
      </p>

      <details class="tech-expand">
        <summary class="mono">展开技术细节与原始资料</summary>
        <p>TLS 1.3 的后量子升级核心是密钥封装机制（KEM，如 ML-KEM / FIPS 203），用于保护会话密钥不被追溯解密；而比特币需要的是后量子数字签名（如 SHRINCS / SLH-DSA / ML-DSA），且必须兼顾永久存档在区块链上的字节体积与全节点验证成本。</p>
        <div class="link-strip" style="margin-top:10px;">
          <a class="inline-source-link" href="https://bitcoinops.org/en/topics/quantum-resistance/" target="_blank" rel="noopener noreferrer">Bitcoin Optech 量子专题 ↗</a>
          <a class="inline-source-link" href="https://delvingbitcoin.org/t/joint-statement-on-post-quantum-signature-prioritization/3166" target="_blank" rel="noopener noreferrer">Delving #3166 开发者联合声明 ↗</a>
        </div>
      </details>
    `;
  }

  panel.addEventListener('click', (e) => {
    const shareBtn = e.target.closest('[data-share-url]');
    if (shareBtn) { copyTextWithFeedback(shareBtn, shareBtn.dataset.shareUrl, '✓ 已复制实验链接'); return; }
    const btn = e.target.closest('.seg-btn');
    if (btn) {
      mode = btn.dataset.mode;
      updateUrlParams({ lab: 'threat', mode });
      render();
    }
  });
  render();
}

/* ===========================================================
   LAB C: Shor vs Grover — Asymmetric Quantum Impact
=========================================================== */
function initCryptoLab(initialParams) {
  const panel = document.getElementById('panel-crypto');
  let scenario = initialParams.sc === 'crqc' ? 'crqc' : 'today';

  function render() {
    const isCrqc = scenario === 'crqc';
    const shareUrl = buildShareUrl({ lab: 'crypto', sc: scenario });

    panel.innerHTML = `
      <div class="lab-intro-bar">
        <div>
          <span class="mono lab-one-liner-tag">一句话结论</span>
          <p class="lab-one-liner">量子计算机不是“万能密码粉碎机”：Shor 算法对椭圆曲线是指数级理论突破，而 Grover 算法对 SHA-256 哈希只有远弱得多的平方级搜索加速。</p>
        </div>
        <button type="button" class="copy-share-btn mono" data-share-url="${escapeHtml(shareUrl)}">复制当前实验链接</button>
      </div>

      <div class="lab-top-row">
        <div>
          <h3>量子计算机对所有密码都同样有效吗？</h3>
          <p>切换算力假设，对比椭圆曲线离散对数与哈希原像搜索在经典计算与理论容错量子计算下的数量级差异。</p>
        </div>
        <div class="seg-switch" role="group" aria-label="选择算力假设">
          <button type="button" class="seg-btn safe ${!isCrqc ? 'active' : ''}" data-sc="today">现实算力（2026）</button>
          <button type="button" class="seg-btn ${isCrqc ? 'active' : ''}" data-sc="crqc">理论假设：未来容错量子机（CRQC）</button>
        </div>
      </div>

      <div class="open-two-col">
        <div class="open-col rule-btc">
          <div class="open-col-head">
            <h4>椭圆曲线离散对数（secp256k1）</h4>
            <span class="status-chip tone-${isCrqc ? 'amber' : 'mint'} mono">${isCrqc ? 'Shor 算法理论可解' : '当前无实用攻击'}</span>
          </div>
          <p class="plain-note">支撑现行 ${termLink('ECDSA')} 与 ${termLink('Schnorr')} 数字签名。理论复杂度从指数级降至多项式时间。</p>
          <div class="meter-wrap">
            <div class="meter-labels mono">
              <span>理论有效安全强度（简化图示）</span>
              <span class="${isCrqc ? 'accent-btc' : 'accent-blue'}">${isCrqc ? '多项式时间可求解（需公钥已公开）' : '~128-bit 经典安全'}</span>
            </div>
            <div class="meter-track">
              <div class="meter-bar-fill" style="width:${isCrqc ? '10%' : '86%'};background:${isCrqc ? 'var(--btc-orange)' : 'var(--wave-blue)'};"></div>
            </div>
          </div>
          <div class="spec-lines">
            <div class="spec-line"><span>对应量子算法</span><span class="accent-btc">Shor 算法（指数级理论加速）</span></div>
            <div class="spec-line"><span>成立前提</span><span>公钥已公开 + 大规模容错逻辑量子比特（理论逻辑比特数 ≠ 当下噪声物理比特能力）</span></div>
          </div>
        </div>

        <div class="open-col rule-blue">
          <div class="open-col-head">
            <h4>哈希原像搜索（SHA-256）</h4>
            <span class="status-chip tone-mint mono">${isCrqc ? '仍保持极高搜索壁垒' : '高度稳固'}</span>
          </div>
          <p class="plain-note">支撑 PoW 挖矿、地址哈希遮蔽与纯哈希后量子签名（如 ${termLink('SHRINCS')} / ${termLink('SLH-DSA')}）。</p>
          <div class="meter-wrap">
            <div class="meter-labels mono">
              <span>理想模型下原像搜索壁垒</span>
              <span class="accent-blue">${isCrqc ? '理想上界 ~128-bit（现实受并行与电路深度制约）' : '256-bit 经典原像搜索'}</span>
            </div>
            <div class="meter-track">
              <div class="meter-bar-fill" style="width:${isCrqc ? '74%' : '100%'};background:var(--wave-blue);"></div>
            </div>
          </div>
          <div class="spec-lines">
            <div class="spec-line"><span>对应量子算法</span><span class="accent-blue">Grover 算法（至多平方级理论加速）</span></div>
            <div class="spec-line"><span>注意边界</span><span>不能把 Grover 机械简化为“所有哈希场景安全位数直接减半”；实际并行加速与碰撞攻击模型各有不同</span></div>
          </div>
        </div>
      </div>

      <p class="editorial-footnote">
        <strong>你刚刚观察到了什么：</strong>理论复杂度不直接等同于现实破解时间，但两种算法的渐近差距解释了为什么社区把升级重点放在替换椭圆曲线签名、并高度看重基于 SHA-256 的纯哈希签名方案。${citeBadge('optech')} ${citeBadge('nist')}
      </p>

      <details class="tech-expand">
        <summary class="mono">展开简化模型假设与原始资料</summary>
        <p>图示进度条仅用于直观呈现“多项式时间攻击”与“指数级搜索空间”之间的数量级差异，不代表精确硬件破解时间。此外，不同场景下的经典伪造安全位数不能直接等同于量子安全位数。</p>
        <div class="link-strip" style="margin-top:10px;">
          <a class="inline-source-link" href="https://bitcoinops.org/en/topics/quantum-resistance/" target="_blank" rel="noopener noreferrer">Bitcoin Optech 量子专题 ↗</a>
          <a class="inline-source-link" href="https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security" target="_blank" rel="noopener noreferrer">NIST PQC 官方声明 ↗</a>
        </div>
      </details>
    `;
  }

  panel.addEventListener('click', (e) => {
    const shareBtn = e.target.closest('[data-share-url]');
    if (shareBtn) { copyTextWithFeedback(shareBtn, shareBtn.dataset.shareUrl, '✓ 已复制实验链接'); return; }
    const btn = e.target.closest('.seg-btn');
    if (btn) {
      scenario = btn.dataset.sc;
      updateUrlParams({ lab: 'crypto', sc: scenario });
      render();
    }
  });
  render();
}

/* ===========================================================
   LAB D: 4M WU Block Weight Simulator (Explicit Specs vs Estimates)
=========================================================== */
function initBlockLab(initialParams) {
  const panel = document.getElementById('panel-block');
  const validIds = SIGNATURE_ALGOS.map((a) => a.id);
  let selectedAlgoId = validIds.includes(initialParams.algo) ? initialParams.algo : 'shrincs_stateful';
  let adoptionPct = 100;

  const BLOCK_LIMIT_WU = 4000000;
  const NON_WITNESS_BYTES = 95; // simplified 1-input 2-output base transaction bytes (non-witness)
  const BASE_OVERHEAD_WU = NON_WITNESS_BYTES * 4; // 380 WU
  const BASE_WU = 444; // 380 + 64B Schnorr witness
  const BASE_TX = Math.floor(BLOCK_LIMIT_WU / BASE_WU);
  const BASE_TPS = (BASE_TX / 600).toFixed(2);

  function render() {
    const algo = SIGNATURE_ALGOS.find((a) => a.id === selectedAlgoId) || SIGNATURE_ALGOS[0];
    const p = adoptionPct / 100;
    const avgWu = algo.id === 'schnorr' ? BASE_WU : Math.round(p * algo.txWeightWU + (1 - p) * BASE_WU);
    const txPerBlock = Math.floor(BLOCK_LIMIT_WU / avgWu);
    const tps = (txPerBlock / 600).toFixed(2);
    const dropPct = (((txPerBlock - BASE_TX) / BASE_TX) * 100).toFixed(1);

    const survivingCells = Math.max(1, Math.round((txPerBlock / BASE_TX) * 100));
    const pqShareCells = Math.round(survivingCells * p);
    const schnorrShareCells = survivingCells - pqShareCells;

    const cellsHtml = Array.from({ length: 100 }, (_, i) => {
      if (i < schnorrShareCells) return '<span class="m-cell c-blue"></span>';
      if (i < survivingCells) return `<span class="m-cell ${algo.id === 'schnorr' ? 'c-blue' : 'c-btc'}"></span>`;
      return '<span class="m-cell"></span>';
    }).join('');

    const maxBytes = 7888;
    const sizeBarsHtml = SIGNATURE_ALGOS.map((a) => {
      const widthPct = Math.max(2, (a.sumBytes / maxBytes) * 100);
      const isCur = a.id === algo.id;
      const color = a.id === 'schnorr' ? 'var(--wave-blue)' : 'var(--btc-orange)';
      return `
        <div class="size-row" style="${isCur ? 'color:var(--text-primary);font-weight:600;' : 'color:var(--text-muted);'}">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(a.name.split('（')[0].split(' (')[0])}</span>
          <div class="size-track"><div class="size-fill" style="width:${widthPct}%;background:${color};opacity:${isCur ? 1 : 0.35};"></div></div>
          <span class="mono" style="text-align:right;">${a.sumBytes.toLocaleString()} B</span>
        </div>
      `;
    }).join('');

    const shareUrl = buildShareUrl({ lab: 'block', algo: selectedAlgoId });

    panel.innerHTML = `
      <div class="lab-intro-bar">
        <div>
          <span class="mono lab-one-liner-tag">一句话结论</span>
          <p class="lab-one-liner">BIP-340 Schnorr 签名本体仅 64 字节，而候选后量子签名在 548 至 7,856 字节之间——在不修改 4M WU 区块上限的前提下，单块可装入的交易数量会明显下降。</p>
        </div>
        <button type="button" class="copy-share-btn mono" data-share-url="${escapeHtml(shareUrl)}">复制当前实验链接</button>
      </div>

      <div class="lab-top-row">
        <div>
          <h3>如果比特币换成抗量子签名，一个区块还能装下多少交易？</h3>
          <p>选择签名方案并拖动使用比例滑块，将现行基准与简化模型估算并排对比（理论估算不等于未来主网确定性能）。${citeBadge('bip141')} ${citeBadge('bip340')}</p>
        </div>
      </div>

      <div class="block-open-grid">
        <div>
          <div class="algo-rows">
            ${SIGNATURE_ALGOS.map((a) => `
              <button type="button" class="algo-row-btn ${a.id === algo.id ? 'active' : ''}" data-algo="${escapeHtml(a.id)}">
                <div class="algo-row-main">
                  <strong>${escapeHtml(a.name)}</strong>
                  <span>${escapeHtml(a.family)} · 签名本体 ${a.sigBytes}B · 公钥 ${a.pubkeyBytes}B · 合计 ${a.sumBytes}B</span>
                </div>
                <div class="algo-row-num mono">
                  <div>估算 ${a.txWeightWU} WU</div>
                  <div style="font-size:0.72rem;color:var(--text-muted);">${a.ratio.toFixed(2)}x 基准</div>
                </div>
              </button>
            `).join('')}
          </div>

          <div class="slider-strip">
            <div class="slider-strip-head">
              <span>区块中采用该签名方案的交易比例</span>
              <strong class="mono accent-btc">${algo.id === 'schnorr' ? '100%（基准）' : `${adoptionPct}%`}</strong>
            </div>
            <input type="range" id="adoption-slider" min="10" max="100" step="10" value="${adoptionPct}" ${algo.id === 'schnorr' ? 'disabled' : ''} aria-label="采用比例滑块" />
          </div>
        </div>

        <div>
          <div class="baseline-compare-grid">
            <div class="compare-unit">
              <span class="mono">现行基准（Schnorr 1入2出）</span>
              <strong>${BASE_TX.toLocaleString()} 笔/块</strong>
              <small class="mono">约 ${BASE_TPS} TPS · 444 WU/笔</small>
            </div>
            <div class="compare-unit is-sim">
              <span class="mono">当前模拟估算（${adoptionPct}% 占比）</span>
              <strong>${txPerBlock.toLocaleString()} 笔/块</strong>
              <small class="mono">约 ${tps} TPS · 均重 ${avgWu} WU · ${algo.id === 'schnorr' ? '0%' : `${dropPct}%`}</small>
            </div>
          </div>

          <div class="mono" style="display:flex;justify-content:space-between;font-size:0.76rem;color:var(--text-muted);margin-top:18px;">
            <span>同尺度区块容量填充对照（每格 ≈ 1% 基准单块笔数）</span>
            <span>${survivingCells}% / 100%</span>
          </div>
          <div class="matrix-grid">${cellsHtml}</div>

          <div class="size-compare">
            <div class="mono" style="font-size:0.74rem;color:var(--text-muted);margin-bottom:4px;">公钥 + 签名合计字节对比（规格/草案值）</div>
            ${sizeBarsHtml}
          </div>

          <div class="formula-box mono">
            <div><strong>透明估算公式（简化 1入2出模型，非主网实测）：</strong></div>
            <div>txWeightWU ≈ ${BASE_OVERHEAD_WU} WU（非见证基础 95B × 4） + 见证数据 ${algo.witnessBytesInModel} B × 1 = ${algo.txWeightWU} WU</div>
            <div>单块理论笔数 = floor(4,000,000 / 平均交易权重 ${avgWu} WU) = ${txPerBlock.toLocaleString()} 笔</div>
            <div style="color:var(--text-muted);margin-top:4px;">数据口径：${escapeHtml(algo.dataBasis)}</div>
          </div>

          <p class="editorial-footnote" style="margin-top:16px;"><strong>工程权衡：</strong>${escapeHtml(algo.note)}</p>
        </div>
      </div>

      <details class="tech-expand" style="margin-top:20px;">
        <summary class="mono">展开测试条件、例外说明与原始规范</summary>
        <p>1）BIP-340 Schnorr 签名本体为 64 字节、x-only 公钥为 32 字节（合计 96 字节）；在 P2TR 密钥路径花费中，公钥位于前序输出脚本，花费见证仅含 64 字节签名，因此不能将 96 字节直接称为“签名本体大小”。2）不同输入/输出数量、脚本路径、多签或未来可能引入的新见证权重规则都会改变真实交易大小，本模拟器仅用于直观展示数量级关系。</p>
        <div class="link-strip" style="margin-top:10px;">
          <a class="inline-source-link" href="https://github.com/bitcoin/bips/blob/master/bip-0141.mediawiki" target="_blank" rel="noopener noreferrer">BIP-141 区块权重规范 ↗</a>
          <a class="inline-source-link" href="https://github.com/bitcoin/bips/blob/master/bip-0340.mediawiki" target="_blank" rel="noopener noreferrer">BIP-340 Schnorr 规范 ↗</a>
          <a class="inline-source-link" href="https://csrc.nist.gov/projects/post-quantum-cryptography" target="_blank" rel="noopener noreferrer">NIST FIPS 204 / 205 参数 ↗</a>
        </div>
      </details>
    `;
  }

  panel.addEventListener('click', (e) => {
    const shareBtn = e.target.closest('[data-share-url]');
    if (shareBtn) { copyTextWithFeedback(shareBtn, shareBtn.dataset.shareUrl, '✓ 已复制实验链接'); return; }
    const btn = e.target.closest('.algo-row-btn');
    if (btn) {
      selectedAlgoId = btn.dataset.algo;
      updateUrlParams({ lab: 'block', algo: selectedAlgoId });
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

function initLabTabs(initialParams) {
  switchLab(initialParams.lab || 'xray');

  document.querySelector('.tab-rail').addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-rail-btn');
    if (!btn) return;
    switchLab(btn.dataset.lab);
    updateUrlParams({ lab: btn.dataset.lab });
  });
}

const params = new URLSearchParams(window.location.search);
const initialParams = {
  lab: params.get('lab') || 'xray',
  type: params.get('type') || '',
  scenario: params.get('scenario') || '',
  mode: params.get('mode') || '',
  sc: params.get('sc') || '',
  algo: params.get('algo') || '',
};

initActiveNav();
initXrayLab(initialParams);
initThreatLab(initialParams);
initCryptoLab(initialParams);
initBlockLab(initialParams);
initLabTabs(initialParams);
initCitationPopover();
initGlossaryDrawer();
initCopyButtons();
