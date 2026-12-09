# BTC × PQ — 在量子之前，看清比特币

一个中立、可交互、纯静态的比特币后量子交互图鉴与观察站，专为 **GitHub Pages 免费托管**与**长期低成本维护**设计。

## 站点结构（4 个独立静态页面）

- `index.html`：全画幅解剖主视觉（4 条可交互牵引线）+「本次校对 · 改变了什么」+「自动一手雷达」+ 三大板块精选入口
- `labs.html`：01 原理实验室（链上公钥透视镜 / 加密通信 vs 比特币签名 / Shor vs Grover / 4M WU 区块空间账单）
- `matrix.html`：02 方案证据矩阵（按首屏解剖层级挂载，使用 6 项独立证据状态：`论文 / 实现 / 可复现测试 / 主网记录 / 独立审查 / 实际使用`）
- `pulse.html`：03 热点降噪录（精确一手引用 + `待核` 诚实标注）+ 4 题本地习惯自查 + 信源与透明方法论

## 长期更新机制（零 API 费）

1. **云端全自动一手雷达（免费 GitHub Actions）**
   - `.github/workflows/update-radar.yml` 每天定时运行 `scripts/fetch_radar.py`（纯 Python 标准库，零依赖），抓取 `bitcoin/bips`、`EspressoSystems/PQSB`、`Bitcoin Optech` 与 `Delving Bitcoin`，自动写入 `data/radar.json` 并触发 GitHub Pages 更新。
2. **人工/半自动周度校对**
   - 使用 [GROK_PROMPT.md](./GROK_PROMPT.md) 配合你的 Grok 网页版会员发现新线索与争议，核对原文后直接编辑 `data/changelog.json`、`data/proposals.json` 或 `data/pulse.json` 并推送即可。

## 本地预览

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

打开 `http://127.0.0.1:8765/` 即可完整预览。

## 免费部署到 GitHub Pages

1. 新建一个公开 GitHub 仓库并将本目录内容推送至 `main` 分支。
2. 进入仓库 **Settings → Pages**，Source 选择 `Deploy from a branch`，分支选 `main`，目录选 `/ (root)` 并保存。
3. 进入仓库 **Settings → Actions → General**，在 `Workflow permissions` 中勾选 **Read and write permissions**，这样每日自动雷达就能自动提交 `data/radar.json` 并刷新页面。
