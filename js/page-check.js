import {
  getLang,
  withLang,
  escapeHtml,
  initActiveNav,
  initCitationPopover,
  initGlossaryDrawer,
  initCopyButtons,
  loadJson,
  citeBadge,
} from './common.js';

const ICONS = {
  exchange: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 21h18M4 10h16M6 10v8M10 10v8M14 10v8M18 10v8M12 3l9 5H3l9-5z"/></svg>`,
  mobile: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><line x1="10" y1="18" x2="14" y2="18"/></svg>`,
  hardware: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="6" width="16" height="12" rx="2"/><rect x="7" y="9" width="6" height="6" rx="1"/><circle cx="16.5" cy="12" r="1.4"/></svg>`,
  multisig: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="8" cy="10" r="3"/><circle cx="16" cy="10" r="3"/><path d="M8 13v6M16 13v6M5 19h14"/></svg>`,
  unsure: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.6 2.6 0 0 1 5 .8c0 1.8-2.5 2-2.5 3.7"/><circle cx="12" cy="17.2" r="0.8" fill="currentColor"/></svg>`,
  learn: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 5.5h7a3 3 0 0 1 3 3V20a2 2 0 0 0-2-2H4V5.5z"/><path d="M20 5.5h-7a3 3 0 0 0-3 3V20a2 2 0 0 1 2-2h8V5.5z"/></svg>`,
};

function renderWalletFindIllustration() {
  return `
    <div class="wallet-guide-box">
      <div class="wallet-guide-copy">
        <span class="mono accent-blue" style="font-size:0.78rem;">教学提示 · 只需看开头几个字符</span>
        <h4>怎么找到自己的收款地址？</h4>
        <p>打开你的钱包 App，点击<strong>「接收 / Receive」</strong>页面，屏幕上的二维码下方就会显示收款地址。</p>
        <p>你只需要看清最前面的 <strong>1、3、bc1q 或 bc1p</strong>，<strong>绝不需要把真实地址复制粘贴到本站</strong>。</p>
      </div>
      <div class="wallet-mock-svg" aria-label="模拟钱包接收界面示意图">
        <svg viewBox="0 0 240 156" width="240" height="156" xmlns="http://www.w3.org/2000/svg">
          <rect x="4" y="4" width="232" height="148" rx="14" fill="#0D1218" stroke="rgba(255,255,255,0.16)" />
          <text x="20" y="28" fill="#8E99AD" font-family="JetBrains Mono, monospace" font-size="10">MOCK WALLET · 接收 / RECEIVE</text>
          <rect x="86" y="40" width="68" height="58" rx="6" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.14)" stroke-dasharray="3 3" />
          <text x="120" y="73" text-anchor="middle" fill="#8E99AD" font-family="JetBrains Mono, monospace" font-size="9">二维码示意</text>
          <rect x="18" y="108" width="204" height="30" rx="6" fill="rgba(247,147,26,0.09)" stroke="rgba(247,147,26,0.48)" />
          <text x="28" y="127" fill="#F7931A" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">bc1q</text>
          <text x="58" y="127" fill="#BCC4D3" font-family="JetBrains Mono, monospace" font-size="10.5">9x7k...示例截断...m4t2</text>
        </svg>
      </div>
    </div>
  `;
}

async function initCheckWizard() {
  const lang = getLang();
  const root = document.getElementById('check-wizard');
  const samplesBar = document.getElementById('sample-cases-bar');
  const data = await loadJson('./data/check-guide.json');

  // Strict in-memory state; going back clears downstream branch answers
  let state = {
    step: 'q1',
    history: [],
    answers: {},
    showWalletGuide: false,
    showSpentGuide: false,
    showXpubGuide: false,
    isSampleMode: false,
    sampleLabel: '',
  };

  function resetAll() {
    state = {
      step: 'q1',
      history: [],
      answers: {},
      showWalletGuide: false,
      showSpentGuide: false,
      showXpubGuide: false,
      isSampleMode: false,
      sampleLabel: '',
    };
    render();
  }

  function goToStep(nextStep) {
    state.history.push(state.step);
    state.step = nextStep;
    render();
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function goBack() {
    if (!state.history.length) return;
    const prev = state.history.pop();
    // Clean up answers that belong to later steps so stale branch answers never leak!
    if (prev === 'q1') {
      state.answers = {};
      state.showWalletGuide = false;
      state.showSpentGuide = false;
      state.showXpubGuide = false;
      state.isSampleMode = false;
      state.sampleLabel = '';
    } else if (prev === 'self_prefix') {
      delete state.answers.receiveHabit;
      delete state.answers.spentBefore;
      delete state.answers.xpub;
      state.showSpentGuide = false;
      state.showXpubGuide = false;
    } else if (prev === 'self_habit') {
      delete state.answers.spentBefore;
      delete state.answers.xpub;
      state.showSpentGuide = false;
      state.showXpubGuide = false;
    } else if (prev === 'multisig_detail') {
      // keep multisig choices ready for editing
    }
    state.step = prev;
    render();
  }

  function buildPersonalizedResult() {
    const a = state.answers;
    const summary = [];
    const certain = [];
    const uncertain = [];
    const actions = [];
    let labUrl = './labs.html?lab=xray';
    let labLabel = '在 Lab A 透视对应地址结构 →';
    let matrixUrl = './matrix.html';
    let matrixLabel = '查看社区正在研究什么 →';

    // Branch A: Exchange
    if (a.custody === 'exchange') {
      summary.push('你的比特币目前主要存放在中心化交易所账户中。');
      certain.push('你看到的交易所个人充值地址，通常只是平台的入口地址，平台往往会把资金归集到自管的机构冷热钱包里。');
      certain.push('因此，单看你自己的充值地址开头（1 / 3 / bc1q / bc1p）不足以判断交易所整体资金的链上量子暴露状态。');
      certain.push('比特币主网目前没有激活任何抗量子输出类型，交易所也无需你通过陌生链接手动做“紧急迁移”。');
      uncertain.push('你的资产实际由平台哪个内部冷钱包托管、采用何种多签/MPC 架构，以及平台何时会公布后量子迁移时间表，仅靠个人账号页面无法获知。');
      uncertain.push('本站不对任何具体交易所给出未经证实的安全评级；你需要同时关注平台自身的托管与对手方风险。');
      actions.push('核实未来升级消息时，只通过交易所官方 App 内公告或官网核对，绝不点击邮件/私信里的“抗量子紧急提币链接”。');
      actions.push('可以留意平台是否公开透明度说明、安全审计与长期后量子迁移计划。');
      actions.push('如果你想完全自主掌控私钥与收款地址，可以先在 02 原理实验里了解自托管与助记词基础，再从容决定，切勿仓促操作。');
      labUrl = './labs.html?lab=threat';
      labLabel = '去 Lab B 对比加密通信与比特币威胁模型 →';
      matrixUrl = './matrix.html#roadmap';
      matrixLabel = '查看机构托管与多签迁移研究进展 →';
      return { summary, certain, uncertain, actions, labUrl, labLabel, matrixUrl, matrixLabel };
    }

    // Branch D: Multisig
    if (a.custody === 'multisig') {
      const scriptMap = { p2sh: '3 开头（P2SH）', p2wsh: '62 位 bc1q（P2WSH）', p2tr: 'bc1p（Taproot）', unknown: '内部脚本类型待确认' };
      const threshMap = { '2of3': '2-of-3 门限', other: '自定义门限', unknown: '门限条件待确认' };
      const coordMap = { yes: '使用协调钱包自动派生新地址', static: '长期往同一静态多签地址收款', unknown: '地址是否复用待确认' };

      summary.push(`你使用多签钱包管理比特币（脚本：${scriptMap[a.msScript] || '未定'} · 门限：${threshMap[a.msThreshold] || '未定'} · 习惯：${coordMap[a.msCoord] || '未定'}）。`);
      certain.push('多签显著降低了单把私钥丢失或被盗的风险，但它本身并不等同于“天然抗量子”——量子暴露条件仍取决于底层椭圆曲线算法、脚本是否公开以及门限数量。');

      if (a.msScript === 'p2tr') {
        certain.push('Taproot 多签在创建输出时即在链上公开 32 字节微调公钥（但这不意味着今天已被破解）。');
        labUrl = './labs.html?lab=xray&type=p2tr';
        labLabel = '去 Lab A 查看 Taproot 输出公钥结构 →';
        matrixUrl = './matrix.html#bip360';
        matrixLabel = '查看 BIP-360（P2MR）如何移除输出公钥暴露 →';
      } else if (a.msScript === 'p2sh' || a.msCoord === 'static') {
        certain.push('在 P2SH / P2WSH 多签里，一旦从同一个多签地址花过任意一笔钱，整段赎回/见证脚本及其中所有参与者的公钥都会公开在链上。');
        labUrl = './labs.html?lab=xray&type=p2sh&scenario=reuse';
        labLabel = '亲手操作 Lab A：P2SH 多签双 UTXO 花费演示 →';
        matrixUrl = './matrix.html#shrincs';
        matrixLabel = '查看后量子签名与多签/MPC 工程进展 →';
      } else {
        certain.push('如果协调钱包每次收款都派生新的独立 P2WSH / P2SH 地址且未花费，对应多签脚本和公钥在链上处于哈希遮蔽状态。');
        labUrl = './labs.html?lab=xray&type=p2wsh';
        labLabel = '去 Lab A 查看 62 位 P2WSH 见证脚本机制 →';
        matrixUrl = './matrix.html#shrincs';
        matrixLabel = '查看后量子签名与多签工程进展 →';
      }

      uncertain.push('多签配置描述符（output descriptor）或各签名方的扩展公钥（xpub）是否曾上传给外部服务，无法仅从选项中判断。');
      if (a.msScript === 'unknown' || a.msCoord === 'unknown') {
        uncertain.push('尚未确认你的多签脚本类型或是否存在同地址花费记录，因此无法判断具体有多少历史公钥已公开。');
      }

      actions.push('尽量使用支持自动生成新收款与找零地址的协调钱包，避免把多笔资金长期打入同一个静态多签地址。');
      actions.push('妥善离线保管每一份助记词与完整多签配置文件（descriptor），切勿向陌生网站泄露 xpub。');
      actions.push('关注社区在后量子门限签名（MPC / 多签）和 SHRINCS 等协议草案上的公开评审，等待成熟钱包支持。');
      return { summary, certain, uncertain, actions, labUrl, labLabel, matrixUrl, matrixLabel };
    }

    // Branch B/C: Self-custody Software / Hardware wallet
    const custodyText = a.custody === 'hardware' ? '自托管硬件钱包（冷钱包）' : '自托管软件钱包';
    const prefixLabels = {
      bc1q: 'bc1q 开头',
      bc1p: 'bc1p 开头（Taproot）',
      '3': '3 开头（P2SH）',
      '1': '1 开头（P2PKH）',
      other: '其他格式',
      unknown: '暂不确定地址开头',
    };
    const habitLabels = {
      fresh: '每次获取新收款地址',
      reuse: '经常复制之前用过的地址',
      same_shown: '钱包一直显示同一个地址',
      unsure: '不确定是否换新地址',
    };
    const spentLabels = {
      yes: '该地址曾向外转出过比特币',
      no: '该地址从未向外转出过',
      unsure: '不确定是否曾向外转出',
      dont_know_how: '暂不清楚如何判断历史花费',
    };

    summary.push(`存放方式：${custodyText}${state.isSampleMode ? `（${state.sampleLabel}）` : ''}。`);
    summary.push(`收款地址：${prefixLabels[a.prefix] || '未选择'} · 收款习惯：${habitLabels[a.receiveHabit] || '未选择'} · 历史花费：${spentLabels[a.spentBefore] || '未选择'}。`);
    if (a.xpub && a.xpub !== 'skip') {
      summary.push(`扩展公钥（xpub）：${a.xpub === 'no' ? '未对外分享过' : a.xpub === 'yes' ? '曾分享过' : '不太确定'}。`);
    }

    // What we CAN determine
    certain.push('截至 2026-12-12，公开研究中没有现实量子计算机能破解比特币现行签名；无论哪种地址，你都不必陷入恐慌或使用陌生迁移工具。');

    if (a.prefix === 'bc1p') {
      certain.push('bc1p（Taproot / P2TR）地址在创建输出时就会把 32 字节微调公钥直接写在链上。这不等于资产此刻危险，但在未来量子攻击模型下不具备哈希遮蔽缓冲。');
      labUrl = './labs.html?lab=xray&type=p2tr';
      labLabel = '去 Lab A 查看 Taproot（bc1p）输出结构 →';
      matrixUrl = './matrix.html#bip360';
      matrixLabel = '查看 BIP-360（P2MR）如何改进 Taproot 暴露 →';
    } else if (a.prefix === '3') {
      certain.push('3 开头属于主网 P2SH 脚本哈希地址：从未花费前，内部赎回脚本和公钥通常隐藏在 20 字节哈希后；但只要从同一地址花过任意一笔币，完整脚本和对应公钥就会在链上公开。');
      labUrl = a.spentBefore === 'yes' || a.receiveHabit === 'reuse'
        ? './labs.html?lab=xray&type=p2sh&scenario=reuse'
        : './labs.html?lab=xray&type=p2sh';
      labLabel = '去 Lab A 查看 P2SH 与双 UTXO 演示 →';
      matrixUrl = './matrix.html#bip360';
      matrixLabel = '查看 03 升级进展：防线 01 与 02 候选方案 →';
    } else if (a.prefix === 'bc1q') {
      if (a.receiveHabit === 'fresh' && a.spentBefore === 'no') {
        certain.push('如果这是未曾花费过、也未外泄 xpub 的 bc1q 地址，原始公钥目前尚未出现在链上输出中。');
        labUrl = './labs.html?lab=xray&type=p2wpkh';
        labLabel = '去 Lab A 查看未花费的 P2WPKH 透视 →';
      } else if (a.spentBefore === 'yes' || a.receiveHabit === 'reuse' || a.receiveHabit === 'same_shown') {
        certain.push('一旦从同一个 bc1q 地址向外转出过比特币，对应公钥就会随见证数据永久留在区块链历史中；如果该地址仍有剩余资金或后续再次收款，就不再享有哈希遮蔽。');
        labUrl = './labs.html?lab=xray&type=p2wpkh&scenario=spent_remaining';
        labLabel = '去 Lab A 查看花后留有余币的状态 →';
      } else {
        certain.push('bc1q 属于隔离见证哈希地址，未花费前隐藏公钥；是否曾经花费决定了公钥是否已进入历史见证。');
        labUrl = './labs.html?lab=xray&type=p2wpkh&scenario=spending';
        labLabel = '去 Lab A 切换查看 bc1q 不同状态 →';
      }
      matrixUrl = './matrix.html#shrincs';
      matrixLabel = '查看 SHRINCS 等后量子签名研究进展 →';
    } else if (a.prefix === '1') {
      certain.push('1 开头通常对应主网 P2PKH 传统地址，未花费前只公开 20 字节公钥哈希；一旦从该地址花过币，公钥会永久留在历史 scriptSig 中。');
      labUrl = a.spentBefore === 'yes'
        ? './labs.html?lab=xray&type=p2pkh&scenario=spent_remaining'
        : './labs.html?lab=xray&type=p2pkh';
      labLabel = '去 Lab A 查看 1 开头 P2PKH 状态变化 →';
      matrixUrl = './matrix.html#bip361';
      matrixLabel = '查看旧输出与迁移讨论（BIP-361） →';
    } else {
      certain.push('只要不把助记词输给陌生网站、并逐步养成每次收款换新地址的习惯，就能先守住当下最实际的安全底线。');
      labUrl = './labs.html?lab=xray';
      labLabel = '打开 Lab A 逐个认识 6 种比特币地址 →';
      matrixUrl = './matrix.html';
      matrixLabel = '查看比特币后量子升级路线图 →';
    }

    // What CANNOT be determined
    uncertain.push('仅凭钱包形态（手机/硬件钱包）或地址开头，无法独立判定完整脚本、历史找零去向、助记词备份安全或设备固件状况。');
    if (a.prefix === 'bc1q') {
      uncertain.push('主网上 bc1q 开头既可能是 42 位单签（P2WPKH），也可能是 62 位脚本地址（P2WSH），仅看前缀无法完全区分。');
    }
    if (a.prefix === '3') {
      uncertain.push('仅凭 3 开头无法确定内部究竟是传统 P2SH 多签、P2SH-P2WPKH 还是 P2SH-P2WSH。');
    }
    if (a.prefix === 'unknown' || a.receiveHabit === 'unsure' || a.spentBefore === 'unsure' || a.spentBefore === 'dont_know_how') {
      uncertain.push('由于你对地址格式或历史花费记录暂不确定，这里无法判断你的历史 UTXO 中是否已有公钥上链。');
    }
    if (a.xpub === 'yes' || a.xpub === 'unsure') {
      uncertain.push('若扩展公钥（xpub/zpub）曾上传给第三方工具，即使某些地址尚未花费，其派生公钥集合也可能已经在链外暴露。');
    }

    // Positive, concrete, low-risk actions (NEVER "move all funds immediately"!)
    if (a.receiveHabit !== 'fresh' || a.spentBefore === 'yes') {
      actions.push('后续每次新收款时，尽量打开钱包的「接收 / Receive」获取全新地址，不再往已经转出过钱的老地址重复存币。');
    } else {
      actions.push('继续保持每次收款换新地址的好习惯，同时确保钱包自动把找零发送到新找零地址。');
    }

    if (a.prefix === 'bc1p') {
      actions.push('不必因 Taproot 输出含公钥而恐慌性转币；了解这一机制后，可以持续关注 BIP-360（P2MR）及未来官方钱包的后量子地址支持。');
    } else if (a.prefix === 'unknown' || a.spentBefore === 'dont_know_how') {
      actions.push('下次打开钱包时，可以先顺手看一眼「接收」页面的地址开头，并在交易记录里了解自己平时是否复用地址（无需在任何外部网站粘贴隐私信息）。');
    }

    actions.push('警惕任何声称“官方紧急抗量子升级/迁移工具”的链接或私信，绝不在网页里输入助记词；等社区正式激活新协议并由主流钱包支持后再从容升级。');

    return { summary, certain, uncertain, actions, labUrl, labLabel, matrixUrl, matrixLabel };
  }

  function renderTopBar(stepIdx, totalSteps) {
    return `
      <div class="wizard-topbar">
        <div class="wizard-progress mono">
          <span>${state.step === 'result' ? '完成引导 · 个性化对照' : `步骤 ${stepIdx} / ${totalSteps}`}</span>
          ${state.isSampleMode ? `<span class="sample-pill">模拟示例模式</span>` : ''}
        </div>
        <div class="wizard-nav-btns">
          ${state.history.length ? `<button type="button" class="wizard-btn-ghost mono" id="wiz-back">← 返回上一步</button>` : ''}
          ${state.step !== 'q1' ? `<button type="button" class="wizard-btn-ghost mono" id="wiz-reset">重新开始</button>` : ''}
        </div>
      </div>
    `;
  }

  function render() {
    const a = state.answers;

    if (state.step === 'q1') {
      root.innerHTML = `
        ${renderTopBar(1, 4)}
        <div class="wizard-stage">
          <span class="mono wizard-kicker">${escapeHtml(data.q1.stepLabel)}</span>
          <h2 class="wizard-q">${escapeHtml(data.q1.title)}</h2>
          <p class="wizard-note">${escapeHtml(data.q1.note)}</p>

          <div class="choice-grid">
            ${data.q1.options.map((opt) => `
              <button type="button" class="choice-card" data-q1="${escapeHtml(opt.value)}">
                <div class="choice-icon">${ICONS[opt.icon] || ''}</div>
                <div class="choice-text">
                  <div class="choice-head">
                    <span class="mono choice-code">${escapeHtml(opt.code)}</span>
                    <strong>${escapeHtml(opt.title)}</strong>
                  </div>
                  <p>${escapeHtml(opt.desc)}</p>
                </div>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (state.step === 'unsure_learn') {
      root.innerHTML = `
        ${renderTopBar(2, 2)}
        <div class="wizard-stage">
          <span class="mono wizard-kicker">基础概念快览 · 先分清 4 件事</span>
          <h2 class="wizard-q">还不确定或尚未持币？先用 1 分钟看清核心概念</h2>
          <p class="wizard-note">不需要背任何缩写，先明白谁在保管密钥，以及为什么量子计算和“数字签名”有关。</p>

          <div class="learn-four-grid">
            <article class="learn-card">
              <span class="mono accent-btc">01 · 交易所 vs 自托管</span>
              <h3>谁掌握签名权限？</h3>
              <p>放在交易所里，由平台替你托管与签名；自托管软件/硬件钱包里，你自己备份 12 或 24 个助记词，也由你自己掌握花费权限。</p>
            </article>
            <article class="learn-card">
              <span class="mono accent-blue">02 · 地址 vs 公钥 vs 私钥</span>
              <h3>收款地址通常不是公钥</h3>
              <p>私钥用来签名授权，公钥用来校验签名，而常见收款地址（如 1、3、bc1q 开头）只是公钥或脚本的哈希摘要。</p>
            </article>
            <article class="learn-card">
              <span class="mono accent-mint">03 · 量子与数字签名</span>
              <h3>为什么量子会和比特币扯上关系？</h3>
              <p>比特币链上没有密文。量子计算的潜在威胁在于：未来若有足够强的容错量子计算机，可能从<strong>已经公开的公钥</strong>反推私钥并伪造签名。</p>
            </article>
            <article class="learn-card">
              <span class="mono">04 · 现在最实用的一步</span>
              <h3>你可以先用虚构案例体验一遍</h3>
              <p>下面任选一个模拟持币案例，直接看看系统如何根据地址类型与花费习惯拆解“能确定什么”与“不能确定什么”。</p>
            </article>
          </div>

          <div class="sample-pick-row">
            ${data.sampleCases.map((sc) => `
              <button type="button" class="sample-case-btn" data-sample="${escapeHtml(sc.id)}">
                <strong>${escapeHtml(sc.title)}</strong>
                <span>${escapeHtml(sc.desc)}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (state.step === 'self_prefix') {
      root.innerHTML = `
        ${renderTopBar(2, 4)}
        <div class="wizard-stage">
          <span class="mono wizard-kicker">第 2 步 · 认识地址开头</span>
          <h2 class="wizard-q">你知道自己平时的收款地址长什么样吗？</h2>
          <p class="wizard-note">下方均为截断的虚构示例，仅用于对照开头字母。注意：地址前缀只提供初步线索，不能独立确定完整脚本或资产安全性。</p>

          <div class="prefix-grid">
            ${data.addressPrefixes.map((p) => `
              <button type="button" class="prefix-card ${a.prefix === p.value ? 'active' : ''}" data-prefix="${escapeHtml(p.value)}">
                <strong>${escapeHtml(p.prefix)}</strong>
                <code class="mono">${escapeHtml(p.sample)}</code>
                <span>${escapeHtml(p.hint)}</span>
              </button>
            `).join('')}
          </div>

          ${state.showWalletGuide ? `
            ${renderWalletFindIllustration()}
            <div style="margin-top:16px;">
              <button type="button" class="cta-primary" id="continue-unknown-prefix">我暂时还是不确定，继续下一步 →</button>
            </div>
          ` : ''}
        </div>
      `;
    } else if (state.step === 'self_habit') {
      root.innerHTML = `
        ${renderTopBar(3, 4)}
        <div class="wizard-stage">
          <span class="mono wizard-kicker">第 3 步 · 收款习惯</span>
          <h2 class="wizard-q">你上一次收款时，是怎么找到收款地址的？</h2>
          <p class="wizard-note">这一步是为了判断你的多笔资金是否绑定在同一个地址上。</p>

          <div class="choice-grid two-col">
            ${data.receiveHabits.map((h) => `
              <button type="button" class="choice-card ${a.receiveHabit === h.value ? 'active' : ''}" data-habit="${escapeHtml(h.value)}">
                <div class="choice-text">
                  <strong>${escapeHtml(h.title)}</strong>
                  <p>${escapeHtml(h.desc)}</p>
                </div>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (state.step === 'self_spent') {
      root.innerHTML = `
        ${renderTopBar(4, 4)}
        <div class="wizard-stage">
          <span class="mono wizard-kicker">第 4 步 · 历史花费情况</span>
          <h2 class="wizard-q">这个地址以前有没有向外转出过比特币？</h2>
          <p class="wizard-note">从同一个地址花费过资产，有可能使与剩余资产相关的公钥或脚本公开（具体取决于地址类型与脚本结构）。</p>

          <div class="choice-grid two-col">
            ${data.spentHistory.map((s) => `
              <button type="button" class="choice-card ${a.spentBefore === s.value ? 'active' : ''}" data-spent="${escapeHtml(s.value)}">
                <div class="choice-text">
                  <strong>${escapeHtml(s.title)}</strong>
                  <p>${escapeHtml(s.desc)}</p>
                </div>
              </button>
            `).join('')}
          </div>

          ${state.showSpentGuide ? `
            <div class="inline-explain-box">
              <strong>怎么理解“以前有没有转出过”？</strong>
              <p>在比特币里，收款时很多地址只把“哈希摘要”放上链；但只要你从这个地址向外发过一笔钱，交易就必须附上原始公钥或赎回脚本给全网验证。如果你记不清交易记录，选“不确定”即可，我们会在结果里清楚标出这一项无法确认。</p>
            </div>
          ` : ''}

          <details class="optional-xpub-box">
            <summary class="mono">可选高级问题：是否曾向外部工具分享过扩展公钥（xpub / zpub）？</summary>
            <div class="xpub-inner">
              <p class="xpub-what">
                <strong>什么是 xpub？</strong> 它是 HD 钱包里的“母公钥”，常被部分税务/看盘工具用来同步只读余额。拿到 xpub 不能直接转走你的币，但能推导出钱包下的全部派生公钥。如果你从没听说过这个词，通常选“未分享 / 跳过”即可。
              </p>
              <div class="seg-switch">
                <button type="button" class="seg-btn ${a.xpub === 'no' ? 'active' : ''}" data-xpub="no">从未分享过</button>
                <button type="button" class="seg-btn ${a.xpub === 'yes' ? 'active' : ''}" data-xpub="yes">曾分享给外部工具</button>
                <button type="button" class="seg-btn ${a.xpub === 'unsure' ? 'active' : ''}" data-xpub="unsure">不太确定</button>
              </div>
            </div>
          </details>

          <div class="wizard-submit-row">
            <button type="button" class="cta-primary" id="finish-self-check" ${a.spentBefore ? '' : 'disabled'}>
              ${a.spentBefore ? '查看我的情景对照 →' : '请先选择上方任意一项'}
            </button>
          </div>
        </div>
      `;
    } else if (state.step === 'multisig_detail') {
      const ready = a.msScript && a.msThreshold && a.msCoord;
      root.innerHTML = `
        ${renderTopBar(2, 2)}
        <div class="wizard-stage">
          <span class="mono wizard-kicker">多签分支 · 补充 3 个基础细节</span>
          <h2 class="wizard-q">了解你的多签脚本与地址派生方式</h2>
          <p class="wizard-note">多签能大幅减少单个密钥失窃风险，但量子暴露条件取决于底层脚本、公钥是否公开以及门限条件（例如 2-of-3）。不清楚的地方可以直接选「不确定」。</p>

          <div class="ms-group">
            <span class="mono ms-label">1. 多签地址属于哪种脚本类型？</span>
            <div class="seg-switch">
              ${data.multisigQuestions.scriptTypes.map((o) => `
                <button type="button" class="seg-btn ${a.msScript === o.value ? 'active' : ''}" data-ms-script="${escapeHtml(o.value)}">${escapeHtml(o.label)}</button>
              `).join('')}
            </div>
          </div>

          <div class="ms-group">
            <span class="mono ms-label">2. 你的签名门限设置？</span>
            <div class="seg-switch">
              ${data.multisigQuestions.thresholds.map((o) => `
                <button type="button" class="seg-btn ${a.msThreshold === o.value ? 'active' : ''}" data-ms-thresh="${escapeHtml(o.value)}">${escapeHtml(o.label)}</button>
              `).join('')}
            </div>
          </div>

          <div class="ms-group">
            <span class="mono ms-label">3. 你是否使用协调钱包自动派生新地址？</span>
            <div class="seg-switch">
              ${data.multisigQuestions.coordinators.map((o) => `
                <button type="button" class="seg-btn ${a.msCoord === o.value ? 'active' : ''}" data-ms-coord="${escapeHtml(o.value)}">${escapeHtml(o.label)}</button>
              `).join('')}
            </div>
          </div>

          <div class="wizard-submit-row">
            <button type="button" class="cta-primary" id="finish-multisig" ${ready ? '' : 'disabled'}>
              ${ready ? '查看我的多签情景对照 →' : '请完成以上 3 项选择（不确定可选“不确定”）'}
            </button>
          </div>
        </div>
      `;
    } else if (state.step === 'result') {
      const res = buildPersonalizedResult();
      root.innerHTML = `
        ${renderTopBar(4, 4)}
        <div class="result-sheet">
          <div class="result-grid">
            <article class="result-block">
              <span class="mono result-kicker">01 · 你的情况</span>
              <h3>基于你刚才提供的信息</h3>
              <ul>${res.summary.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
            </article>

            <article class="result-block tone-mint">
              <span class="mono result-kicker">02 · 我们可以确定什么</span>
              <h3>有明确机制依据的判断</h3>
              <ul>${res.certain.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
            </article>

            <article class="result-block tone-amber">
              <span class="mono result-kicker">03 · 还有什么无法确定</span>
              <h3>信息边界与未覆盖维度</h3>
              <ul>${res.uncertain.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
            </article>

            <article class="result-block tone-blue">
              <span class="mono result-kicker">04 · 你现在可以了解或改善什么</span>
              <h3>具体、低风险的当下做法</h3>
              <ul>${res.actions.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
            </article>
          </div>

          <div class="result-bridges">
            <div class="bridge-box">
              <span class="mono bridge-kicker">05 · 为什么会这样？</span>
              <p>亲手点开交互实验，直接观察你所选地址类型在收款、花费与复用时的链上变化。</p>
              <a class="cta-primary" href="${withLang(res.labUrl, lang)}">${escapeHtml(res.labLabel)}</a>
            </div>
            <div class="bridge-box">
              <span class="mono bridge-kicker">06 · Bitcoin 社区正在研究什么？</span>
              <p>看看开发者针对你这类情景正在推进的协议提案、公开证据与当前局限。</p>
              <a class="cta-ghost" href="${withLang(res.matrixUrl, lang)}">${escapeHtml(res.matrixLabel)}</a>
            </div>
          </div>

          <div class="result-bottom-actions">
            <button type="button" class="wizard-btn-ghost mono" id="wiz-reset-bottom">重新了解我的情况</button>
            <a href="${withLang(res.labUrl, lang)}" class="wizard-btn-ghost mono">继续看对应原理 →</a>
            <a href="${withLang(res.matrixUrl, lang)}" class="wizard-btn-ghost mono">查看相关升级进展 →</a>
            <a href="${withLang('./pulse.html', lang)}" class="wizard-btn-ghost mono">去 04 问题与核查 →</a>
          </div>
          <p class="result-footnote">
            本页依据固定公开规则在浏览器本地生成，不构成投资或资产迁移指令；核对防骗基础请参考 ${citeBadge('scams')} 与 ${citeBadge('optech')}。
          </p>
        </div>
      `;
    }

    // Render sample bar below wizard when on Q1
    if (samplesBar) {
      if (state.step === 'q1') {
        samplesBar.hidden = false;
        samplesBar.innerHTML = `
          <div class="samples-head">
            <span class="mono" style="font-size:0.78rem;color:var(--text-muted);">不想逐题作答？也可以直接点一个虚构案例查看对照效果：</span>
          </div>
          <div class="sample-pick-row">
            ${data.sampleCases.map((sc) => `
              <button type="button" class="sample-case-btn" data-sample="${escapeHtml(sc.id)}">
                <strong>${escapeHtml(sc.title)}</strong>
                <span>${escapeHtml(sc.desc)}</span>
              </button>
            `).join('')}
          </div>
        `;
      } else {
        samplesBar.hidden = true;
      }
    }
  }

  function applySampleCase(sampleId) {
    const found = data.sampleCases.find((s) => s.id === sampleId);
    if (!found) return;
    state.history = ['q1'];
    state.answers = { ...found.preset };
    state.isSampleMode = true;
    state.sampleLabel = found.title;
    state.step = 'result';
    render();
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  root.addEventListener('click', (e) => {
    if (e.target.id === 'wiz-back') { goBack(); return; }
    if (e.target.id === 'wiz-reset' || e.target.id === 'wiz-reset-bottom') { resetAll(); return; }

    const q1Btn = e.target.closest('[data-q1]');
    if (q1Btn) {
      const val = q1Btn.dataset.q1;
      state.answers = { custody: val };
      state.isSampleMode = false;
      state.sampleLabel = '';
      if (val === 'exchange') goToStep('result');
      else if (val === 'software' || val === 'hardware') goToStep('self_prefix');
      else if (val === 'multisig') goToStep('multisig_detail');
      else goToStep('unsure_learn');
      return;
    }

    const prefixBtn = e.target.closest('[data-prefix]');
    if (prefixBtn) {
      const val = prefixBtn.dataset.prefix;
      state.answers.prefix = val;
      if (val === 'unknown') {
        state.showWalletGuide = true;
        render();
      } else {
        state.showWalletGuide = false;
        goToStep('self_habit');
      }
      return;
    }

    if (e.target.id === 'continue-unknown-prefix') {
      state.answers.prefix = 'unknown';
      goToStep('self_habit');
      return;
    }

    const habitBtn = e.target.closest('[data-habit]');
    if (habitBtn) {
      state.answers.receiveHabit = habitBtn.dataset.habit;
      goToStep('self_spent');
      return;
    }

    const spentBtn = e.target.closest('[data-spent]');
    if (spentBtn) {
      state.answers.spentBefore = spentBtn.dataset.spent;
      state.showSpentGuide = spentBtn.dataset.spent === 'dont_know_how';
      render();
      return;
    }

    const xpubBtn = e.target.closest('[data-xpub]');
    if (xpubBtn) {
      state.answers.xpub = xpubBtn.dataset.xpub;
      render();
      return;
    }

    if (e.target.id === 'finish-self-check' && state.answers.spentBefore) {
      goToStep('result');
      return;
    }

    const msScript = e.target.closest('[data-ms-script]');
    if (msScript) { state.answers.msScript = msScript.dataset.msScript; render(); return; }
    const msThresh = e.target.closest('[data-ms-thresh]');
    if (msThresh) { state.answers.msThreshold = msThresh.dataset.msThresh; render(); return; }
    const msCoord = e.target.closest('[data-ms-coord]');
    if (msCoord) { state.answers.msCoord = msCoord.dataset.msCoord; render(); return; }

    if (e.target.id === 'finish-multisig' && state.answers.msScript && state.answers.msThreshold && state.answers.msCoord) {
      goToStep('result');
      return;
    }

    const sampleBtn = e.target.closest('[data-sample]');
    if (sampleBtn) {
      applySampleCase(sampleBtn.dataset.sample);
    }
  });

  if (samplesBar) {
    samplesBar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sample]');
      if (btn) applySampleCase(btn.dataset.sample);
    });
  }

  render();
}

initActiveNav();
initCheckWizard();
initCitationPopover();
initGlossaryDrawer();
initCopyButtons();
