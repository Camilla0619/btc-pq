// Stable Educational Constants, Hero Anatomy (Strict 01 -> 02 -> 03), Ticker, and Glossary

export const ANATOMY_LAYERS = [
  {
    id: 'shield',
    num: '01',
    shortLabel: '地址与遮蔽',
    enSub: 'ADDRESS & HASH SHIELD',
    title: '01 · 第一道防线：地址与哈希遮蔽',
    tone: 'btc',
    color: '#F7931A',
    labelY: 202,
    linePoints: '635,240 812,240 860,214',
    anchor: { x: 860, y: 214 },
    desc: '平时你用的收款地址，决定了公钥会不会提前暴露在公开账本上。以未花过的 P2WPKH（常见 42 位 bc1q 地址）为例，链上只公开 20 字节哈希；而地址重用或 Taproot（bc1p）会让公钥直接暴露。',
    jumpUrl: './labs.html?lab=xray',
    jumpText: '打开 LAB A · 链上公钥透视镜 →',
  },
  {
    id: 'core',
    num: '02',
    shortLabel: '签名与私钥',
    enSub: 'SIGNATURE & PRIVATE KEY',
    title: '02 · 第二道防线：签名与私钥核心',
    tone: 'blue',
    color: '#7CC4E8',
    labelY: 424,
    linePoints: '635,462 872,462 1054,442',
    anchor: { x: 1054, y: 442 },
    desc: '比特币账本上没有“密文”，真正要守住的是私钥的签名控制权。现行 ECDSA / Schnorr 签名依赖椭圆曲线数学假设，未来若出现容错大型量子计算机，已暴露公钥将面临反推私钥的风险。',
    jumpUrl: './labs.html?lab=crypto',
    jumpText: '打开 LAB C · 对比 Shor 与 Grover 防线 →',
  },
  {
    id: 'consensus',
    num: '03',
    shortLabel: '共识与旧币',
    enSub: 'CONSENSUS & DORMANT COINS',
    title: '03 · 第三道防线：全网共识与旧币去向',
    tone: 'ivory',
    color: '#F3F2EE',
    labelY: 626,
    linePoints: '635,664 865,664 926,648',
    anchor: { x: 926, y: 648 },
    desc: '比特币没有中心服务器能“一键热更新”。抗量子签名体积暴涨会挤占区块空间，再加上数百万枚早期休眠币的产权争议，决定了全网换锁是一场耗时数年的公开共识工程。',
    jumpUrl: './matrix.html',
    jumpText: '进入方案矩阵 · 查看 7 条路线真实进度 →',
  },
];

export const TICKER_ITEMS = [
  {
    tag: '现实校准',
    text: '公开密码学文献中，目前尚无针对比特币 secp256k1 或 SHA-256 的实用量子破解',
    url: './pulse.html#ai-ecc-weakness-rumor',
  },
  {
    tag: '常见误区',
    text: '互联网 TLS 急着换锁是防“今天截获密文、十年后解密”；比特币账本公开、没有密文',
    url: './labs.html?lab=threat',
  },
  {
    tag: '当下最实用习惯',
    text: '每次收款使用新地址，尤其不要再次收款到已花费过的地址；绝不相信“官方抗量子紧急迁移”链接',
    url: './pulse.html#foundation',
  },
  {
    tag: '实验边界',
    text: 'PQSB 已在主网完成实验花费，但官方 security.md 明确标注未经审计、勿存输不起的资产',
    url: './matrix.html#pqsb',
  },
  {
    tag: '协议进度',
    text: 'BIP-360（P2MR）与 BIP-361 仍为 Draft 草案，主网目前不存在任何已激活的抗量子地址',
    url: './matrix.html#bip360',
  },
];

export const GLOSSARY_TERMS = [
  {
    term: 'UTXO（未花费交易输出）',
    en: 'Unspent Transaction Output',
    category: '基础概念',
    desc: '比特币没有像银行那样的“账户余额”，你的钱其实是一张张独立的“面额支票”（UTXO）。花钱时就是把旧支票撕掉，开出新的支票给收款人和找零地址。',
  },
  {
    term: '公钥与私钥',
    en: 'Public Key / Private Key',
    category: '密码学',
    desc: '私钥是你绝不能泄露的“印章”，用来签署转账；公钥是由私钥算出来的“印章样本”，全网用它来验证签名真伪。量子计算怕的就是从公开的公钥反推出私钥。',
  },
  {
    term: '哈希遮蔽（HASH160）',
    en: 'Hash Shielding',
    category: '01 · 地址与遮蔽',
    desc: '把公钥再做一次 SHA-256 + RIPEMD-160 哈希运算，只把这串 20 字节的摘要放进地址。只要这笔钱还没花过，链上根本看不到原始公钥，相当于多了一层免费护盾。',
  },
  {
    term: 'P2WPKH（常见 bc1q 地址为例）',
    en: 'Pay-to-Witness-Public-Key-Hash',
    category: '01 · 地址与遮蔽',
    desc: '最常见的原生隔离见证单签地址（42 位 bc1q 开头；注意 62 位 bc1q 为脚本地址 P2WSH）。未花费前链上只公开公钥哈希；只要不再往已花费过的旧地址收款，就不会静态暴露公钥。',
  },
  {
    term: 'Taproot / P2TR（bc1p 地址）',
    en: 'Pay-to-Taproot (SegWit v1)',
    category: '01 · 地址与遮蔽',
    desc: '比特币 2021 年激活的新地址格式，以 bc1p 开头，手续费更低、脚本隐私更好。但为了省空间，它的链上输出直接写入了微调后的公钥，即便从未花费也处于静态暴露状态。',
  },
  {
    term: 'BIP-360 / P2MR',
    en: 'Pay-to-Merkle-Root',
    category: '01 · 地址与遮蔽',
    desc: '一项尚在 Draft 草案阶段的提案：提议移除 Taproot 输出里直接露出的公钥路径，把输出改成纯脚本树默克尔根，既消除静态暴露，又为以后接入后量子签名留好接口。',
  },
  {
    term: 'Mempool（内存池）',
    en: 'Memory Pool',
    category: '交易机制',
    desc: '你点击发送比特币后、矿工真正打包进区块之前，交易会先停留在全网节点的“候车室”里排队几分钟到几十分钟。如果该地址此前未暴露公钥，发起花费交易进入内存池时，公钥会首次公开供全网验证。',
  },
  {
    term: 'Shor 算法与 Grover 算法',
    en: 'Quantum Algorithms',
    category: '02 · 签名与私钥',
    desc: '两种著名的量子算法：Shor 算法对椭圆曲线离散对数是指数级打击（质变），未来有足够强的容错量子机时能从公钥推私钥；Grover 算法对 SHA-256 哈希只是平方级加速（量变），哈希依然稳固。',
  },
  {
    term: '区块权重（4M WU）',
    en: 'Block Weight Units',
    category: '02 · 签名与私钥',
    desc: '比特币每个区块的容量上限是 4,000,000 权重单位（4M WU）。现行 Schnorr 签名只要 96 字节，而后量子签名动辄几千字节，会大幅减少单个区块能装下的交易笔数。',
  },
  {
    term: '软分叉（Soft Fork）',
    en: 'Soft Fork Consensus Upgrade',
    category: '03 · 共识与旧币',
    desc: '比特币升级协议规则的主要方式：通过收紧规则实现向后兼容，老节点不会立刻被踢出网络。因为比特币没有中心管理者，软分叉往往需要数年公开评审与广泛共识。',
  },
  {
    term: 'xpub（扩展公钥）',
    en: 'Extended Public Key',
    category: '安全习惯',
    desc: '用来批量生成你钱包下所有收款地址的“母公钥”。虽然别人拿到 xpub 不能直接转走你的币，但能算出你钱包里所有派生公钥，因此绝不要公开分享给陌生工具。',
  },
  {
    term: 'PQSB',
    en: 'Post-Quantum Spendable Bitcoin (Espresso)',
    category: '实验方案',
    desc: '一种无需修改比特币共识规则、仅用现有 Bitcoin Script 构造的一次性哈希承诺金库实验。已有官方主网演示记录，但官方明确标注未经审计、切勿存入输不起的资产。',
  },
];

export const CITATIONS = {
  optech: {
    id: 'optech',
    title: 'Bitcoin Optech: Quantum Resistance Topic',
    note: '追踪比特币核心开发者在后量子安全、输出架构与签名选型上的公开技术讨论索引。',
    url: 'https://bitcoinops.org/en/topics/quantum-resistance/',
    checked: '2026-12-09',
  },
  pqsb: {
    id: 'pqsb',
    title: 'EspressoSystems / PQSB 安全说明 (security.md)',
    note: '官方明确标注仍属实验性、未经独立安全审计，不得存入输不起的资产。',
    url: 'https://github.com/EspressoSystems/PQSB/blob/main/pqai-btc-everything/implementation-app/docs/security.md',
    checked: '2026-12-09',
  },
  bips: {
    id: 'bips',
    title: 'Bitcoin Improvement Proposals (bitcoin/bips)',
    note: '核对 BIP-360、BIP-361 等提案原文与当前状态（Draft），不把提案编号等同于已激活升级。',
    url: 'https://github.com/bitcoin/bips',
    checked: '2026-12-09',
  },
  scams: {
    id: 'scams',
    title: 'Bitcoin.org 防骗与安全指南',
    note: '转账前核对完整地址；任何索取助记词或引导“抗量子紧急迁移”的第三方均为高危诈骗。',
    url: 'https://bitcoin.org/en/scams',
    checked: '2026-12-09',
  },
  regtest: {
    id: 'regtest',
    title: '候选签名字节规格与区块权重测算（部分权重待独立复核）',
    note: '字节数参照 NIST FIPS 204/205 及公开草案；Bitcoin Core Regtest 权重测算来自二手技术简报，待补充原始复现仓库链接。',
    url: 'https://csrc.nist.gov/projects/post-quantum-cryptography',
    checked: '2026-12-09',
  },
};

export const XRAY_STATES = [
  {
    id: 'p2wpkh_fresh',
    label: 'P2WPKH · 从未花费',
    severity: 'safe',
    threatLabel: '静态公钥未暴露 · 仅存哈希承诺',
    addressSample: 'bc1q9x7k...m4t28u（SegWit v0）',
    onChainVisible: 'HASH160(pubkey) = 20 Bytes 哈希摘要',
    pubkeyStatus: 'HIDDEN（隐藏在 SHA-256 + RIPEMD-160 之后）',
    explain:
      '只要这个地址<strong>只收款、从未向外花过币</strong>，你的椭圆曲线公钥就没有上链。Shor 算法针对椭圆曲线离散对数，对哈希摘要没有同样的指数级破解路径。',
    shielded: true,
    mempool: false,
  },
  {
    id: 'p2wpkh_reused',
    label: 'P2WPKH · 重复使用',
    severity: 'danger',
    threatLabel: 'Long-Exposure · 公钥已永久上链',
    addressSample: 'bc1q4v2r...9p0lqa（曾花费后又收款）',
    onChainVisible: '02a8f39c...e91b（33 Bytes 压缩公钥已在历史见证中公开）',
    pubkeyStatus: 'EXPOSED（任何节点均可直接读取原始公钥）',
    explain:
      '一旦你从某地址花过一次币，公钥就永久进入公开账本。若之后又往同一个老地址存新钱，<strong>哈希遮蔽层就彻底失效了</strong>——这就是为什么“一笔一址”是最立竿见影的防线。',
    shielded: false,
    mempool: false,
  },
  {
    id: 'p2tr',
    label: 'P2TR · Taproot',
    severity: 'warn',
    threatLabel: 'Long-Exposure · 输出直接包含微调公钥',
    addressSample: 'bc1p5d8n...w7c3z0（SegWit v1）',
    onChainVisible: 'Tweaked Pubkey = 32 Bytes x-only 公钥直接写入输出',
    pubkeyStatus: 'EXPOSED IN OUTPUT（未花费即公开）',
    explain:
      'Taproot 手续费低、脚本隐私好，但代价是<strong>即便从未花费，链上输出本身也直接包含微调公钥</strong>。因此社区提出了移除密钥路径的 <a class="inline-prose-link" href="https://github.com/bitcoin/bips" target="_blank" rel="noopener noreferrer">BIP-360（P2MR）</a> 草案。',
    shielded: false,
    mempool: false,
  },
  {
    id: 'mempool',
    label: 'Mempool · 转账广播中',
    severity: 'warn',
    threatLabel: 'Short-Exposure · 等待打包的数分钟窗口',
    addressSample: 'txid: 7f2c91...4b08（内存池待确认）',
    onChainVisible: 'Witness 内刚刚披露公钥 + 签名，等待矿工打包进块',
    pubkeyStatus: 'TEMPORARILY EXPOSED（约数分钟确认窗口）',
    explain:
      '这被称为<strong>短期暴露攻击（Short-Exposure）</strong>：攻击者需要极高速的量子算力，在交易确认前的几分钟内反推私钥并抢发更高费率的替换交易。这比离线破解门槛高得多，但也说明单靠哈希遮蔽终究不是终点。',
    shielded: false,
    mempool: true,
  },
];

export const SIGNATURE_ALGOS = [
  {
    id: 'schnorr',
    name: 'Schnorr (BIP-340)',
    family: '椭圆曲线 secp256k1 · 现行基准',
    pubkeyBytes: 32,
    sigBytes: 64,
    totalBytes: 96,
    txWeightWU: 444,
    ratio: 1.0,
    severity: 'safe',
    note: '极度紧凑且支持 MuSig2 / 门限签名，但依赖椭圆曲线离散对数假设，不具备抗量子能力。',
  },
  {
    id: 'shrincs_stateful',
    name: 'SHRINCS（有状态路径 · 估算）',
    family: 'SHA-256 纯哈希（有状态）',
    pubkeyBytes: 48,
    sigBytes: 548,
    totalBytes: 596,
    txWeightWU: 944,
    ratio: 2.13,
    severity: 'warn',
    note: '抗量子候选中常规体积最小，但依赖签名状态管理（严禁状态回滚重用），必须配套无状态后备路径。',
  },
  {
    id: 'falcon512',
    name: 'Falcon-512 (FN-DSA)',
    family: 'NTRU 格密码',
    pubkeyBytes: 897,
    sigBytes: 666,
    totalBytes: 1563,
    txWeightWU: 1986,
    ratio: 4.48,
    severity: 'warn',
    note: '格密码中最紧凑，但签名依赖浮点高斯采样，对硬件冷钱包防侧信道攻击提出了苛刻工程门槛。',
  },
  {
    id: 'mldsa44',
    name: 'ML-DSA-44 (FIPS 204)',
    family: '模块格密码（NIST 已定案）',
    pubkeyBytes: 1312,
    sigBytes: 2420,
    totalBytes: 3732,
    txWeightWU: 4156,
    ratio: 9.36,
    severity: 'danger',
    note: '纯整数运算更易于恒定时间实现、已获 NIST 标准化，但交易权重接近现行方案的 9.4 倍。',
  },
  {
    id: 'shrincs_stateless',
    name: 'SHRINCS（无状态后备 · 估算）',
    family: 'SHA-256 纯哈希（恢复后备）',
    pubkeyBytes: 48,
    sigBytes: 5777,
    totalBytes: 5825,
    txWeightWU: 6173,
    ratio: 13.9,
    severity: 'danger',
    note: '仅用于静态备份恢复或机构多地并发场景避开状态回滚，日常不走此路径，极端恢复时付出更高空间成本。',
  },
  {
    id: 'slhdsa128s',
    name: 'SLH-DSA-128s (FIPS 205)',
    family: '纯哈希无状态（NIST 已定案）',
    pubkeyBytes: 32,
    sigBytes: 7856,
    totalBytes: 7888,
    txWeightWU: 8307,
    ratio: 18.71,
    severity: 'danger',
    note: '安全假设最保守（仅依赖哈希、完全无状态），但无额外折扣时单笔权重接近现行方案的 19 倍，全网吞吐骤降逾九成。',
  },
];

export const SELF_CHECK_QUESTIONS = [
  {
    id: 'reuse',
    question: '1. 你收款时，是否经常反复使用同一个比特币地址（包括之前已经转出过钱的地址）？',
    options: [
      { value: 'never', label: '每次收款都换新地址' },
      { value: 'sometimes', label: '偶尔复用 / 不太确定' },
      { value: 'often', label: '经常用同一个老地址' },
    ],
  },
  {
    id: 'addrType',
    question: '2. 如果你使用自托管冷钱包长期存币，目前主要用的是哪种地址开头？',
    options: [
      { value: 'bc1q', label: 'bc1q（SegWit v0 哈希地址）' },
      { value: 'bc1p', label: 'bc1p（Taproot 地址）' },
      { value: 'exchange', label: '主要放在交易所 / 不清楚开头' },
    ],
  },
  {
    id: 'xpub',
    question: '3. 你是否曾经把钱包的扩展公钥（xpub / zpub）公开分享给外部工具或陌生人？',
    options: [
      { value: 'no', label: '从未分享过' },
      { value: 'yes', label: '分享过 / 不太确定' },
    ],
  },
  {
    id: 'scam',
    question: '4. 如果现在有人在 X、Telegram 或邮件里发来“官方抗量子紧急迁移工具”，你会怎么处理？',
    options: [
      { value: 'ignore', label: '直接无视，绝不输入助记词或转账' },
      { value: 'curious', label: '可能会点进去看看是不是官方出的' },
    ],
  },
];

export const SOURCE_PIPELINE = [
  {
    source: 'X 社区与公开讨论',
    url: null,
    role: '用来发现新方案、热点争议和大家最关心的疑问，绝不把社交媒体转述直接当成结论。',
  },
  {
    source: '论文 · 代码 · BIP 原文',
    url: 'https://github.com/bitcoin/bips',
    role: '逐条回到一手仓库核对方案实际做了什么、依赖哪些前提，以及提案当前的正式状态。',
  },
  {
    source: '测试 · 链上记录 · 独立研究',
    url: 'https://github.com/EspressoSystems/PQSB/blob/main/pqai-btc-everything/implementation-app/docs/security.md',
    role: '严格区分“项目方宣称”“主网实验演示”与“独立安全审计”；没查到一手原文的数字直接标「待核」。',
  },
  {
    source: 'Bitcoin Optech & Delving',
    url: 'https://bitcoinops.org/en/topics/quantum-resistance/',
    role: '长期跟进比特币核心开发者在后量子签名、输出类型与共识升级上的公开技术进展。',
  },
];
