# BTC × PQ — 在量子之前，看清比特币

一个独立维护、持续更新、以 Bitcoin 为核心的中文后量子公共知识项目，采用纯静态零构建架构，支持 **GitHub Pages 免费托管** 与 **中 / EN 双语切换**。

---

## 站点信息架构（5 个独立静态页面）

| 导航 | 页面文件 | 核心解决的问题 |
|---|---|---|
| `00 总览` | `index.html` | **现在是什么情况？** 三道防线交互主视觉 +「如果你只想知道三件事」+「Bitcoin 社区正在解决什么」+ 最近核查摘要 + 自动来源追踪 |
| `01 与我有关吗` | `check.html` | **我的 BTC 呢？** 分支式个人情景引导（交易所 / 自托管软件与硬件钱包 / 多签 / 不确定或尚未持币），纯本地内存计算，不连钱包、不填真实地址、不出虚假安全评分 |
| `02 原理实验` | `labs.html` | **为什么会这样？** Lab A（6 种地址 × 4 种交易阶段透视 + P2SH 三种细分脚本 + P2SH 双 UTXO 三幕旗舰实验）、Lab B（加密通信 vs 比特币）、Lab C（Shor vs Grover）、Lab D（4M WU 区块权重透明公式模拟），全部支持 URL 参数直达与一键复制分享 |
| `03 升级进展` | `matrix.html` | **大家正在怎么解决？** 6 大问题导向研究路线图 + 三道防线横向断面 + 9 条拆分路线全局对照表（点击证据标签可查具体依据、适用范围与一手链接）+ 方案时间线 |
| `04 问题与核查` | `pulse.html` | **我看到的说法是真的吗？** 20 条可搜索、可分享（`?q=<id>`）的常青问题库 + 近期事件核查（双向联动）+ 兼容原 `#foundation` 入口与信源方法论 |

全局内置 **40 条上下文术语词典**（`data/glossary.json`），支持中文、英文、缩写与别名搜索，关闭后停留在原阅读位置。

---

## 数据结构（单一事实源）

```text
data/
  changelog.json      # 首页「如果你只想知道三件事」、社区进展与周度核查摘要
  check-guide.json    # 01 与我有关吗 分支引导选项与模拟案例
  address-types.json  # Lab A 六种地址 × 四种交易阶段、P2SH 细分与双 UTXO 实验数据
  proposals.json      # 6 大研究问题、9 条拆分方案、5 态证据依据与时间线
  questions.json      # 20 条常青问题库（带 revisionHistory 与双向事件关联）
  pulse.json          # 近期事件核查（带 eventAt / publishedAt / firstSeenAt / verifiedAt）
  glossary.json       # 40 条术语词典
  sources.json        # 6 个一手来源目录与全站引用弹窗字典
  radar.json          # GitHub Actions 每日自动抓取输出（与人工结论完全隔离）
  en/                 # 英文版核心数据文件
```

---

## 日常内容维护流程

1. **自动来源追踪（零 API 费）**
   - `.github/workflows/update-radar.yml` 每日定时运行 `scripts/fetch_radar.py`（纯 Python 3 标准库），监测 `bitcoin/bips`、`Bitcoin Core`、`EspressoSystems/PQSB`、`Bitcoin Optech` 与 `Delving Bitcoin`。
   - 脚本仅写入 `data/radar.json`，抓取失败时自动保留上次有效数据与历史记录，绝不覆盖人工核查结论。
2. **周度人工核查与更新**
   - 使用 [GROK_PROMPT.md](./GROK_PROMPT.md) 整理当周线索并逐条回查一手原文。
   - **有实质新证据时**：更新 `data/changelog.json`、`data/proposals.json`（含 `timeline`）、`data/pulse.json` 或 `data/questions.json`，同步更新对应 `verifiedAt` 与 `updatedAt`。
   - **没有足以改变既有判断的新证据时**：无需制造新闻，只需在 `changelog.json` 注明“本期未发现足以改变既有判断的新证据”。
3. **JSON 校验**
   ```bash
   python3 -c "import json, glob; [json.load(open(f, encoding='utf-8')) for f in sorted(glob.glob('data/**/*.json', recursive=True))]; print('All JSON valid')"
   ```

---

## 本地开发与验证

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

在浏览器访问 `http://127.0.0.1:8765/` 即可完整预览全部 5 个页面。

---

## 免费部署到 GitHub Pages

1. 推送本地验证通过的代码至公开 GitHub 仓库 `main` 分支。
2. 在仓库 **Settings → Pages** 中选择 `Deploy from a branch` → `main` → `/ (root)`。
3. 在 **Settings → Actions → General** 开启 `Read and write permissions`，以便每日自动雷达提交 `data/radar.json`。
4. 确定正式自定义域名后，可在 `robots.txt` 与后续 `sitemap.xml` 中填入正式域名。
