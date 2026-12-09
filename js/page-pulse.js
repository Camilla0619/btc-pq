import { SELF_CHECK_QUESTIONS, SOURCE_PIPELINE } from './data/static.js';
import { initActiveNav, initCitationPopover, initGlossaryDrawer, initCopyButtons, loadJson, citeBadge } from './common.js';

async function initPulseList() {
  const listEl = document.getElementById('pulse-list');
  const data = await loadJson('./data/pulse.json');

  listEl.innerHTML = data.items.map((item) => {
    const isPartial = item.verificationStatus === 'partial';
    return `
      <article class="pulse-entry ${isPartial ? 'is-partial' : ''}" id="${item.id}">
        <div class="pulse-head-row">
          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:10px;">
            <span class="verify-chip ${isPartial ? 'chip-partial' : 'chip-verified'} mono">
              ${isPartial ? '◐ ' : '● '}${item.verificationLabel}
            </span>
            <span class="pulse-tag">${item.noiseTag}</span>
          </div>
          <div class="mono" style="display:flex;gap:10px;font-size:0.72rem;color:var(--text-muted);">
            <span>${item.layerTag}</span>
            <span>·</span>
            <span>核查 ${item.date}</span>
          </div>
        </div>

        <h2 class="pulse-claim">${item.quote}</h2>
        <p class="pulse-bg">${item.context}</p>

        <div class="pulse-columns">
          <div class="pulse-col ${isPartial ? 'partial-col' : 'valid'}">
            <h4>${item.validHeading || '✓ 成立的部分'}</h4>
            <p>${item.validPart}</p>
          </div>
          <div class="pulse-col over">
            <h4>${item.overHeading || '× 被放大 / 容易误读的部分'}</h4>
            <p>${item.overstatedPart}</p>
          </div>
        </div>

        ${item.pendingChecks?.length ? `
          <div class="pending-box">
            <strong>? 待补原始公告 / 论文出处（补齐前本卡维持「部分核查」状态）</strong>
            <ul>${item.pendingChecks.map((c) => `<li>${c}</li>`).join('')}</ul>
          </div>
        ` : ''}

        <div class="pulse-foot">
          <div>
            <strong>对普通持有者的含义：</strong>${item.takeaway}
            <div class="link-strip" style="margin-top:10px;">
              ${item.sources.map((s) => `
                <a class="inline-source-link ${s.verified === false ? 'unverified' : ''}" href="${s.url}" target="_blank" rel="noopener noreferrer">
                  ${s.verified === false ? '? ' : ''}${s.label} ↗
                </a>
              `).join('')}
            </div>
          </div>
          <a class="jump-link-btn" href="${item.jumpUrl}">${item.jumpLabel}</a>
        </div>
      </article>
    `;
  }).join('');
}

function initFoundation() {
  const quizEl = document.getElementById('quiz-list');
  const resultEl = document.getElementById('quiz-result');
  const sourceEl = document.getElementById('source-table');

  // Start EMPTY so unanswered visitors never see a false "safe" verdict
  const answers = {};
  const totalQ = SELF_CHECK_QUESTIONS.length;

  function renderQuiz() {
    quizEl.innerHTML = SELF_CHECK_QUESTIONS.map((q) => `
      <div class="quiz-row">
        <p class="quiz-q">${q.question}</p>
        <div class="quiz-opts">
          ${q.options.map((o) => `
            <button
              type="button"
              class="seg-btn ${answers[q.id] === o.value ? 'active' : ''}"
              data-qid="${q.id}"
              data-val="${o.value}"
            >${o.label}</button>
          `).join('')}
        </div>
      </div>
    `).join('');

    const answeredCount = Object.keys(answers).length;

    if (answeredCount < totalQ) {
      resultEl.className = 'quiz-verdict neutral';
      resultEl.innerHTML = `
        <h4 class="mono" style="color:var(--text-secondary);">选择以上 4 项答案后查看对照（已作答 ${answeredCount} / ${totalQ}）</h4>
        <p style="margin:0;color:var(--text-muted);font-size:0.84rem;">
          未作答前不会给出“稳妥”或“高风险”结论；所有选择仅在当前浏览器内存中计算，不会上传任何数据。
        </p>
      `;
      return;
    }

    const tips = [];
    let hasHighRisk = false;
    let hasUncertainOrImprovable = false;

    if (answers.reuse === 'often') {
      hasHighRisk = true;
      tips.push('<strong class="accent-coral">优先改掉地址重用习惯：</strong>已花过币的老地址公钥已经永久上链，建议后续每次收款都由钱包生成全新未用地址，并检查找零地址是否自动换新。');
    } else if (answers.reuse === 'sometimes') {
      hasUncertainOrImprovable = true;
      tips.push('<strong>建议核查历史地址是否复用：</strong>如果不确定是否曾复用过收款地址，今后养成“一笔一址”习惯即可阻断新的静态公钥暴露。');
    } else {
      tips.push('<strong>地址卫生良好：</strong>保持“一笔一址”即可在现有规则下免费利用哈希遮蔽层，阻断静态公钥暴露。');
    }

    if (answers.addrType === 'bc1p') {
      hasUncertainOrImprovable = true;
      tips.push('<strong>留意 Taproot（bc1p）冷存特征：</strong>P2TR 输出本身直接包含微调公钥，超长期大额冷存储在官方后量子输出激活前，可优先考虑未花过的 P2WPKH（bc1q）。');
    } else if (answers.addrType === 'exchange') {
      hasUncertainOrImprovable = true;
      tips.push('<strong>明确托管边界（待自查）：</strong>资产在交易所时底层地址由平台管理；如果你不确定冷钱包地址开头，可在收款页查看是否以 bc1q 开头。');
    } else {
      tips.push('<strong>当前输出类型稳妥：</strong>未曾花费的原生隔离见证地址（bc1q）将公钥隐藏在 20 字节哈希后，目前无需激进操作。');
    }

    if (answers.xpub === 'yes') {
      hasUncertainOrImprovable = true;
      tips.push('<strong>留意 xpub 暴露风险：</strong>扩展公钥可用于批量推导出钱包下的全部衍生公钥；若不确定是否曾分享，后续新建冷钱包时切勿向第三方泄露。');
    }

    if (answers.scam === 'curious') {
      hasHighRisk = true;
      tips.push(`<strong class="accent-coral">高危防骗提醒：</strong>当前比特币主网<strong>不存在</strong>任何官方“抗量子紧急迁移工具”，任何索取助记词或引导转币的链接几乎必然是诈骗。${citeBadge('scams')}`);
    } else {
      tips.push(`<strong>防骗底线清晰：</strong>恐慌期往往是钓鱼骗局高发期，记住目前没有任何官方抗量子迁移通道。${citeBadge('scams')}`);
    }

    if (hasHighRisk) {
      resultEl.className = 'quiz-verdict danger';
      resultEl.innerHTML = `
        <h4 class="accent-coral">▲ 发现高危风险或需优先改善的习惯</h4>
        <ul>${tips.map((t) => `<li>${t}</li>`).join('')}</ul>
        <button type="button" class="reset-quiz-btn mono" id="reset-quiz-btn">重置自查</button>
      `;
    } else if (hasUncertainOrImprovable) {
      resultEl.className = 'quiz-verdict warn';
      resultEl.innerHTML = `
        <h4 class="accent-btc">● 存在待确认项或可进一步收紧的习惯（暂不归为“完全稳妥”）</h4>
        <ul>${tips.map((t) => `<li>${t}</li>`).join('')}</ul>
        <button type="button" class="reset-quiz-btn mono" id="reset-quiz-btn">重置自查</button>
      `;
    } else {
      resultEl.className = 'quiz-verdict';
      resultEl.innerHTML = `
        <h4 class="accent-mint">✓ 4 项基础习惯均较稳妥 · 保持冷静观察即可</h4>
        <ul>${tips.map((t) => `<li>${t}</li>`).join('')}</ul>
        <button type="button" class="reset-quiz-btn mono" id="reset-quiz-btn">重置自查</button>
      `;
    }
  }

  quizEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (btn) {
      answers[btn.dataset.qid] = btn.dataset.val;
      renderQuiz();
    }
  });

  resultEl.addEventListener('click', (e) => {
    if (e.target.id === 'reset-quiz-btn') {
      Object.keys(answers).forEach((k) => delete answers[k]);
      renderQuiz();
    }
  });

  sourceEl.innerHTML = SOURCE_PIPELINE.map((row) => `
    <div class="source-entry">
      <div class="source-title">
        ${row.url
          ? `<a href="${row.url}" target="_blank" rel="noopener noreferrer">${row.source} ↗</a>`
          : row.source}
      </div>
      <div class="source-desc">${row.role}</div>
    </div>
  `).join('');

  renderQuiz();
}

initActiveNav();
initPulseList();
initFoundation();
initCitationPopover();
initGlossaryDrawer();
initCopyButtons();
