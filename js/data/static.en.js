// English Educational Constants, Hero Anatomy (01 -> 02 -> 03), Ticker, and Glossary

export const ANATOMY_LAYERS_EN = [
  {
    id: 'shield',
    num: '01',
    shortLabel: 'Address & Shield',
    enSub: 'LAYER 01 · HASH160 PROTECTION',
    title: '01 · First Line of Defense: Address & Hash Shielding',
    tone: 'btc',
    color: '#F7931A',
    labelY: 202,
    linePoints: '635,240 812,240 860,214',
    anchor: { x: 860, y: 214 },
    desc: 'Your receiving address determines whether your public key is exposed on-chain. Unspent P2WPKH outputs (typical 42-char bc1q addresses) reveal only a 20-byte hash; address reuse or Taproot (bc1p) exposes the public key directly.',
    jumpUrl: './labs.html?lab=xray',
    jumpText: 'Open LAB A · On-Chain Public Key X-Ray →',
  },
  {
    id: 'core',
    num: '02',
    shortLabel: 'Signature & Key',
    enSub: 'LAYER 02 · secp256k1 CORE',
    title: '02 · Second Line of Defense: Signatures & Private Keys',
    tone: 'blue',
    color: '#7CC4E8',
    labelY: 424,
    linePoints: '635,462 872,462 1054,442',
    anchor: { x: 1054, y: 442 },
    desc: 'Bitcoin has no encrypted ciphertext on-chain—what must be protected is signature authority over your private key. Current ECDSA / Schnorr signatures rely on elliptic-curve math, which future fault-tolerant quantum computers could attack where public keys are exposed.',
    jumpUrl: './labs.html?lab=crypto',
    jumpText: 'Open LAB C · Shor vs Grover Defenses →',
  },
  {
    id: 'consensus',
    num: '03',
    shortLabel: 'Consensus & Legacy',
    enSub: 'LAYER 03 · SOFT FORK & DORMANT COINS',
    title: '03 · Third Line of Defense: Consensus & Legacy Coins',
    tone: 'ivory',
    color: '#F3F2EE',
    labelY: 626,
    linePoints: '635,664 865,664 926,648',
    anchor: { x: 926, y: 648 },
    desc: 'Bitcoin has no central server for overnight hotfixes. Larger post-quantum signatures squeeze 4M WU block capacity, and millions of dormant legacy coins raise hard property-rights debates—making the upgrade a multi-year public consensus process.',
    jumpUrl: './matrix.html',
    jumpText: 'Open Evidence Matrix · Track All 7 Paths →',
  },
];

export const TICKER_ITEMS_EN = [
  {
    tag: 'REALITY CHECK',
    text: 'No public primary evidence shows a practical quantum or AI break of Bitcoin secp256k1 or SHA-256',
    url: './pulse.html#ai-ecc-weakness-rumor',
  },
  {
    tag: 'COMMON MYTH',
    text: 'Web TLS rushes PQC against "Harvest Now, Decrypt Later"—Bitcoin is a public ledger with no ciphertext',
    url: './labs.html?lab=threat',
  },
  {
    tag: 'BEST HABIT TODAY',
    text: 'Use a fresh receiving address each time—never reuse spent addresses, and ignore "quantum migration" scams',
    url: './pulse.html#foundation',
  },
  {
    tag: 'LAB BOUNDARY',
    text: 'PQSB ran mainnet demo spends, but its authors call it an unaudited stop-gap—never store funds you cannot lose',
    url: './matrix.html#pqsb',
  },
  {
    tag: 'PROTOCOL STATUS',
    text: 'BIP-360 (P2MR) and BIP-361 remain Draft; no post-quantum address type is active on Bitcoin mainnet yet',
    url: './matrix.html#bip360',
  },
];

export const GLOSSARY_TERMS_EN = [
  {
    term: 'UTXO (Unspent Transaction Output)',
    en: 'Bitcoin Balance Model',
    category: 'Core Concept',
    desc: 'Bitcoin does not use bank-style account balances. Your coins are discrete spendable "checks" (UTXOs). Spending consumes old outputs and creates new ones for the recipient and change.',
  },
  {
    term: 'Public Key & Private Key',
    en: 'Asymmetric Cryptography',
    category: 'Cryptography',
    desc: 'Your private key is the secret stamp that authorizes spending; the public key lets the network verify your signature. Quantum attacks target deriving private keys from exposed public keys.',
  },
  {
    term: 'Hash Shielding (HASH160)',
    en: 'SHA-256 + RIPEMD-160',
    category: '01 · Address & Shield',
    desc: 'Hashing a public key down to a 20-byte commitment inside the address. As long as that output remains unspent, the raw public key never appears on-chain.',
  },
  {
    term: 'P2WPKH (Typical 42-char bc1q)',
    en: 'Pay-to-Witness-Public-Key-Hash',
    category: '01 · Address & Shield',
    desc: 'The standard single-sig native SegWit address (42-char bc1q; note 62-char bc1q is P2WSH script hash). Public keys stay hidden behind a hash until spent, provided you never reuse spent addresses.',
  },
  {
    term: 'Taproot / P2TR (bc1p)',
    en: 'Pay-to-Taproot (SegWit v1)',
    category: '01 · Address & Shield',
    desc: 'Activated in 2021 for lower fees and better script privacy, but embeds a tweaked 32-byte public key directly in the on-chain output—exposing it statically even before spending.',
  },
  {
    term: 'BIP-360 / P2MR',
    en: 'Pay-to-Merkle-Root',
    category: '01 · Address & Shield',
    desc: 'A Draft proposal removing Taproot\'s exposed key-path spend so outputs commit directly to a script-tree Merkle root, eliminating static exposure and preparing for PQC script leaves.',
  },
  {
    term: 'Mempool',
    en: 'Memory Pool',
    category: 'Transactions',
    desc: 'The waiting room where broadcast transactions sit for minutes before miners confirm them in a block. If an address had not previously revealed its public key, spending exposes it here for the first time.',
  },
  {
    term: 'Shor\'s & Grover\'s Algorithms',
    en: 'Quantum Speedups',
    category: '02 · Signature & Key',
    desc: 'Shor\'s algorithm gives an exponential break against elliptic-curve discrete logarithms (ECDSA/Schnorr). Grover\'s algorithm gives only a quadratic speedup against SHA-256 hashes, leaving strong margin.',
  },
  {
    term: 'Block Weight (4M WU)',
    en: 'Block Capacity Limit',
    category: '02 · Signature & Key',
    desc: 'Each Bitcoin block is capped at 4,000,000 weight units. Schnorr needs just 96 bytes, whereas post-quantum signatures span hundreds to thousands of bytes, dramatically cutting transactions per block.',
  },
  {
    term: 'Soft Fork',
    en: 'Backward-Compatible Upgrade',
    category: '03 · Consensus & Legacy',
    desc: 'Bitcoin\'s primary consensus upgrade path: tightening rules while remaining backward-compatible with older nodes. Because Bitcoin has no central ruler, soft forks require years of review.',
  },
  {
    term: 'xpub (Extended Public Key)',
    en: 'BIP-32 Master Public Key',
    category: 'Security Hygiene',
    desc: 'Derives every public key in a wallet branch. While an xpub alone cannot sign transactions, sharing it exposes all derived public keys—never publish it to untrusted tools.',
  },
  {
    term: 'PQSB',
    en: 'Practical Quantum-Safe Bitcoin (Espresso)',
    category: 'Experimental',
    desc: 'A no-fork one-time hash-based vault built with existing Bitcoin Script. Demonstrated on mainnet, but explicitly labeled an unaudited stop-gap—not for funds you cannot afford to lose.',
  },
];

export const CITATIONS_EN = {
  optech: {
    id: 'optech',
    title: 'Bitcoin Optech: Quantum Resistance Topic',
    note: 'Curated index of primary Bitcoin developer discussions on post-quantum signatures, output types, and upgrade tradeoffs.',
    url: 'https://bitcoinops.org/en/topics/quantum-resistance/',
    checked: '2026-12-09',
  },
  pqsb: {
    id: 'pqsb',
    title: 'EspressoSystems / PQSB Security Notice (security.md)',
    note: 'Explicitly marks the software as experimental and unaudited; warns against storing funds you cannot afford to lose.',
    url: 'https://github.com/EspressoSystems/PQSB/blob/main/pqai-btc-everything/implementation-app/docs/security.md',
    checked: '2026-12-09',
  },
  bips: {
    id: 'bips',
    title: 'Bitcoin Improvement Proposals (bitcoin/bips)',
    note: 'Primary repository to verify BIP-360 / BIP-361 draft specs and current status without confusing a draft number for an activated upgrade.',
    url: 'https://github.com/bitcoin/bips',
    checked: '2026-12-09',
  },
  scams: {
    id: 'scams',
    title: 'Bitcoin.org Scam Prevention Guide',
    note: 'Always verify full addresses; any third party asking for seed phrases or pushing "urgent quantum migration" is a high-risk scam.',
    url: 'https://bitcoin.org/en/scams',
    checked: '2026-12-09',
  },
  regtest: {
    id: 'regtest',
    title: 'Signature Byte Specs & Block Weight Estimates (Some Benchmarks Pending)',
    note: 'Byte sizes follow NIST FIPS 204/205 & public SHRINCS drafts; Bitcoin Core Regtest single-in/out WU estimates come from secondary briefs and remain pending direct repo verification.',
    url: 'https://csrc.nist.gov/projects/post-quantum-cryptography',
    checked: '2026-12-09',
  },
};

export const XRAY_STATES_EN = [
  {
    id: 'p2wpkh_fresh',
    label: 'P2WPKH · Unspent',
    severity: 'safe',
    threatLabel: 'No Static Exposure · Hash Commitment Only',
    addressSample: 'bc1q9x7k...m4t28u (SegWit v0)',
    onChainVisible: 'HASH160(pubkey) = 20-byte hash digest',
    pubkeyStatus: 'HIDDEN (shielded behind SHA-256 + RIPEMD-160)',
    explain:
      'As long as this address has <strong>only received funds and never spent</strong>, your elliptic-curve public key is not on-chain. Shor\'s algorithm targets elliptic-curve discrete logs, not hash preimages.',
    shielded: true,
    mempool: false,
  },
  {
    id: 'p2wpkh_reused',
    label: 'P2WPKH · Reused',
    severity: 'danger',
    threatLabel: 'Long-Exposure · Public Key Permanently On-Chain',
    addressSample: 'bc1q4v2r...9p0lqa (Spent & Reused)',
    onChainVisible: '02a8f39c...e91b (33-byte compressed pubkey permanently recorded in prior witness)',
    pubkeyStatus: 'EXPOSED (readable by any node on-chain)',
    explain:
      'Once you spend from an address, its public key is permanently published. Receiving new funds to that same address <strong>completely bypasses hash shielding</strong>—which is why never reusing spent addresses matters today.',
    shielded: false,
    mempool: false,
  },
  {
    id: 'p2tr',
    label: 'P2TR · Taproot',
    severity: 'warn',
    threatLabel: 'Long-Exposure · Tweaked Public Key In Output',
    addressSample: 'bc1p5d8n...w7c3z0 (SegWit v1)',
    onChainVisible: 'Tweaked Pubkey = 32-byte x-only public key embedded directly in output',
    pubkeyStatus: 'EXPOSED IN OUTPUT (visible even before spending)',
    explain:
      'Taproot lowers fees and improves script privacy, but <strong>embeds a tweaked public key directly on-chain even when unspent</strong>. Proposals like <a class="inline-prose-link" href="https://github.com/bitcoin/bips" target="_blank" rel="noopener noreferrer">BIP-360 (P2MR)</a> aim to remove this key-path exposure.',
    shielded: false,
    mempool: false,
  },
  {
    id: 'mempool',
    label: 'Mempool · In-Flight Spend',
    severity: 'warn',
    threatLabel: 'Short-Exposure · Minutes-Long Confirmation Window',
    addressSample: 'txid: 7f2c91...4b08 (Unconfirmed in Mempool)',
    onChainVisible: 'Witness reveals public key + signature while waiting to be mined',
    pubkeyStatus: 'TEMPORARILY EXPOSED (~minutes until confirmation)',
    explain:
      'Known as a <strong>Short-Exposure attack</strong>: an adversary would need an extraordinarily fast quantum computer to derive the private key and front-run the transaction before block confirmation—far harder than offline attacks, yet why hash shielding alone is not a final solution.',
    shielded: false,
    mempool: true,
  },
];

export const SIGNATURE_ALGOS_EN = [
  {
    id: 'schnorr',
    name: 'Schnorr (BIP-340)',
    family: 'secp256k1 ECC · Current Baseline',
    pubkeyBytes: 32,
    sigBytes: 64,
    totalBytes: 96,
    txWeightWU: 444,
    ratio: 1.0,
    severity: 'safe',
    note: 'Ultra-compact and supports MuSig2 / threshold signing, but relies on elliptic-curve discrete log assumptions and is not quantum-resistant.',
  },
  {
    id: 'shrincs_stateful',
    name: 'SHRINCS (Stateful Path · Est.)',
    family: 'Pure SHA-256 Hash (Stateful)',
    pubkeyBytes: 48,
    sigBytes: 548,
    totalBytes: 596,
    txWeightWU: 944,
    ratio: 2.13,
    severity: 'warn',
    note: 'Smallest routine footprint among PQC candidates, but strictly forbids state rollback—requiring a stateless fallback path for backup recovery.',
  },
  {
    id: 'falcon512',
    name: 'Falcon-512 (FN-DSA)',
    family: 'NTRU Lattice',
    pubkeyBytes: 897,
    sigBytes: 666,
    totalBytes: 1563,
    txWeightWU: 1986,
    ratio: 4.48,
    severity: 'warn',
    note: 'Most compact lattice signature, but relies on floating-point Gaussian sampling that makes side-channel hardening on hardware wallets very difficult.',
  },
  {
    id: 'mldsa44',
    name: 'ML-DSA-44 (FIPS 204)',
    family: 'Module Lattice (NIST Standard)',
    pubkeyBytes: 1312,
    sigBytes: 2420,
    totalBytes: 3732,
    txWeightWU: 4156,
    ratio: 9.36,
    severity: 'danger',
    note: 'Integer-only arithmetic simplifies constant-time code and is NIST-standardized, but inflates single-tx weight ~9.4x and adds lattice assumptions.',
  },
  {
    id: 'shrincs_stateless',
    name: 'SHRINCS (Stateless Fallback · Est.)',
    family: 'Pure SHA-256 Hash (Recovery Path)',
    pubkeyBytes: 48,
    sigBytes: 5777,
    totalBytes: 5825,
    txWeightWU: 6173,
    ratio: 13.9,
    severity: 'danger',
    note: 'Reserved for disaster backup recovery or multi-region institutional setups to avoid state rollback; pays higher weight only on fallback spends.',
  },
  {
    id: 'slhdsa128s',
    name: 'SLH-DSA-128s (FIPS 205)',
    family: 'Pure Hash Stateless (NIST Standard)',
    pubkeyBytes: 32,
    sigBytes: 7856,
    totalBytes: 7888,
    txWeightWU: 8307,
    ratio: 18.71,
    severity: 'danger',
    note: 'Most conservative security assumptions (pure hash, completely stateless), but inflates tx weight nearly 19x, cutting undiscounted block throughput by >94%.',
  },
];

export const SELF_CHECK_QUESTIONS_EN = [
  {
    id: 'reuse',
    question: '1. Do you reuse the same Bitcoin receiving address—especially one you have already spent from?',
    options: [
      { value: 'never', label: 'Fresh address every time' },
      { value: 'sometimes', label: 'Occasionally / Not sure' },
      { value: 'often', label: 'Often reuse an old address' },
    ],
  },
  {
    id: 'addrType',
    question: '2. If you self-custody cold storage, which address prefix do you mainly hold in?',
    options: [
      { value: 'bc1q', label: 'bc1q (SegWit v0 hash output)' },
      { value: 'bc1p', label: 'bc1p (Taproot output)' },
      { value: 'exchange', label: 'On an exchange / Not sure' },
    ],
  },
  {
    id: 'xpub',
    question: '3. Have you ever shared your wallet\'s extended public key (xpub / zpub) with external tools or strangers?',
    options: [
      { value: 'no', label: 'Never shared' },
      { value: 'yes', label: 'Shared / Not sure' },
    ],
  },
  {
    id: 'scam',
    question: '4. If you receive a DM or email linking to an "Official Urgent Quantum Migration Tool", what do you do?',
    options: [
      { value: 'ignore', label: 'Ignore—never enter seeds or move funds' },
      { value: 'curious', label: 'Might click to check if it is official' },
    ],
  },
];

export const SOURCE_PIPELINE_EN = [
  {
    source: 'X & Public Discourse',
    url: null,
    role: 'Used strictly to surface viral claims, debates, and emerging questions—never treated as verified truth on its own.',
  },
  {
    source: 'Papers · Code · BIP Drafts',
    url: 'https://github.com/bitcoin/bips',
    role: 'Primary verification of what a proposal actually specifies, its security assumptions, and its formal status (e.g., Draft).',
  },
  {
    source: 'Tests · On-Chain · Audits',
    url: 'https://github.com/EspressoSystems/PQSB/blob/main/pqai-btc-everything/implementation-app/docs/security.md',
    role: 'Clearly separates vendor claims, mainnet demos, and independent audits; anything without a primary link is marked "Pending".',
  },
  {
    source: 'Bitcoin Optech & Delving',
    url: 'https://bitcoinops.org/en/topics/quantum-resistance/',
    role: 'Long-term engineering anchors tracked daily via automated GitHub Actions to keep first-hand leads fresh.',
  },
];
