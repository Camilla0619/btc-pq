# Grok 桌面版 / 网页版会员 · 每周核查指令（JSON 升级版）

> 原则：**Grok 找线索与争议，一手原文定结论。** 找不到一手原始链接的内容一律放进 `pendingChecks`，标为「待核」或「部分核查」。

把下面这段提示词复制进你的桌面版 Grok（可设为每周日定时 Task，或固定对话）：

```text
你是「BTC × PQ 比特币后量子图鉴」的每周核查助手。请检索过去 7 天内 X（Twitter）和公开网络上关于 Bitcoin Post-Quantum（比特币后量子安全）最重要的实质进展与刷屏争议，严格聚焦三道防线：
- 01 · 地址与遮蔽（P2WPKH / Taproot / BIP-360 P2MR / PQSB / QSB）
- 02 · 签名与私钥（SHRINCS / ML-DSA / Falcon / SLH-DSA / 区块权重 / MPC）
- 03 · 共识与旧币（BIP-361 / 沙漏限速 / 休眠币治理 / 开发者联合声明）

铁律（严禁违反）：
1. 绝不编造任何 URL、日期或数据；凡是找不到一手原始链接（GitHub / BIPs / Delving Bitcoin / arXiv / Bitcoin Optech / 官方公告原文）的二手转述，必须放进 pendingChecks。
2. 明确区分「事件首次发布日期」和「今天日期」。
3. 中立克制，不制造恐慌，不推荐任何项目或代币。

请严格按以下三部分输出：
一、【本周实质新证据（若无实质进展直接写“本周无实质变化”）】
- 事件日期 | 所属防线（01/02/03）| 一句话事实 | 一手原始 URL

二、【本周刷屏热点降噪草稿（1–2 条，直接按网站 JSON 字段输出）】
{
  "id": "简短英文标识",
  "date": "YYYY-MM-DD",
  "verificationStatus": "verified 或 partial（只要缺具体一手原文就写 partial）",
  "verificationLabel": "已核实一手原文 或 部分核查 · 原因",
  "layerTag": "关联 01 · 地址与遮蔽 / 02 · 签名与私钥 / 03 · 共识与旧币",
  "noiseTag": "一句话点出常见误读",
  "quote": "“流传最广的原话或标题”",
  "context": "事件背景（可直接附一手链接）",
  "validHeading": "✓ 一手资料支持的部分 / ✓ 已核实的密码学机制前提",
  "validPart": "成立的部分",
  "overHeading": "× 被放大 / 容易误读的部分",
  "overstatedPart": "被夸大或偷换概念的部分",
  "takeaway": "对普通 BTC 持有者的实际含义",
  "pendingChecks": ["仍缺一手原文或待核实项"],
  "sources": [{ "label": "来源名", "url": "精确一手链接", "verified": true }]
}

三、【本周是否有方案状态变动】
列出 PQSB / BIP-360 / QSB / SHRINCS / NIST PQC / BIP-361 中，是否有新论文、新代码、测试、主网记录、Bitcoin 集成审查或生产使用变化（附链接）。
```

## 拿回结果后怎么更新网站

1. 核对关键原文链接，把结果发给 Antigravity，或直接编辑 `data/changelog.json`、`data/pulse.json`、`data/proposals.json`。
2. `git pull --rebase`（先拉回 GitHub Actions 自动更新的 `data/radar.json`）→ `git commit` → `git push`，40 秒后 `https://camilla0619.github.io/btc-pq/` 自动更新。
