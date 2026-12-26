# 🧠 ai-skills

> **专为「光学 × 人工智能 × 开源工程」打造的零依赖跨平台 AI 智能体技能库（`SKILL.md` 开放规范）—— 同时兼容 Google Antigravity、Claude Code、OpenAI Codex 与 Cursor。**

[![CI](https://img.shields.io/github/actions/workflow/status/jntmzhang/ai-skills/ci.yml?branch=main&style=flat-square&label=Lint%20%26%20Tests)](./.github/workflows/ci.yml)
[![Skills](https://img.shields.io/badge/skills-9%20categorized-f59e0b?style=flat-square)](./skills)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-10b981?style=flat-square)](./package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)

[English](./README.md) | 简体中文 · **[📚 大三「光学 × AI」GitHub 外部万星 Skill 导航手册](./docs/OPTICS-AI-ECOSYSTEM.zh-CN.md)**

---

## 🗂️ 五大分类技能全景（共 9 项核心技能）

所有技能均采用 **渐进式披露（`SKILL.md` + `references/`）+ 零依赖可执行校验工具（`scripts/*.mjs`）** 构建，无需 `npm install` 即装即用：

### 1. 🛠️ 通用编程与工程基石 (`foundation`)
| 技能名称 | 解决的核心痛点 | 内置可执行脚本 |
| :--- | :--- | :--- |
| **[`systematic-debug`](./skills/systematic-debug/SKILL.md)**<br>*系统性根因调试* | 拒绝 AI 盲猜乱改代码！强制执行“最小复现 → 数据边界二分排查 → 单一假设证伪 → 回归测试锁定”四步法。 | `env-doctor.mjs`（一键采集本机 Node / Python / PyTorch / CUDA 显卡环境诊断快照） |
| **[`git-pr-hygiene`](./skills/git-pr-hygiene/SKILL.md)**<br>*Git 提交与 CI 排错规范* | 提交前强制跑通验证、原子化 Conventional Commits 规范，以及跨操作系统（Win/Linux）GitHub Actions 报错精准定位。 | — |

### 2. 🔬 光学仿真与计算成像 (`optics`)
| 技能名称 | 解决的核心痛点 | 内置物理计算器与速查表 |
| :--- | :--- | :--- |
| **[`wave-optics-sim`](./skills/wave-optics-sim/SKILL.md)**<br>*波动光学与可微光学仿真* | 彻底治好 AI 写光学仿真时的经典物理错误：强制 SI 米制单位、`fftshift/ifftshift` 对称配对、非相干 PSF 能量守恒（$\sum\text{PSF}=1$）、Zernike 像差、高斯光束 ABCD 矩阵及 PyTorch `complex64` 端到端超构表面/衍射光学反向传播。 | `check-optics-sampling.mjs`（输入波长 $\lambda$、网格数 $N$、像元尺寸 $\Delta x$、传播距离 $z$，秒算**菲涅尔数 $N_F$、角谱法临界奈奎斯特距离 $z_{\text{crit}}$、艾里斑半径与混叠预警**！）<br>[傅里叶光学公式速查表](./skills/wave-optics-sim/references/fourier-optics-cheatsheet.md) |

### 3. 🤖 人工智能与深度学习实验 (`ai-ml`)
| 技能名称 | 解决的核心痛点 | 内置显存估算器 |
| :--- | :--- | :--- |
| **[`pytorch-experiment`](./skills/pytorch-experiment/SKILL.md)**<br>*PyTorch 科研实验规范* | 强制注释张量维度（`# [B, C, H, W]`）拦截静默广播灾难、训练前 50 步单 Batch 过拟合自检、混合精度 `bfloat16` 下保护 `torch.fft` 复数频域精度、随机种子全固定。 | `estimate-vram.mjs`（开训前精确估算权重 + 梯度 + AdamW 状态 + 激活值 **GPU 显存占用 GB**，告别半夜爆显存 OOM） |

### 4. 📄 学术文献精读、科研绘图与 LaTeX 论文 (`research`)
| 技能名称 | 解决的核心痛点 | 适用期刊 / 会议标准 |
| :--- | :--- | :--- |
| **[`paper-digest`](./skills/paper-digest/SKILL.md)**<br>*顶刊论文物理与算法拆解* | 专为计算光学与 AI 交叉论文设计：自动提炼**物理前向退化方程 $y=\mathcal{A}(x)+\eta$**、网络损失函数各项权重、实验光路标定隐患及 **3 步最小代码复现路线图**。 | *Optica, Light, Optics Express, CVPR, NeurIPS, arXiv* |
| **[`sci-figure-latex`](./skills/sci-figure-latex/SKILL.md)**<br>*顶刊科研绘图与 LaTeX 急救* | 禁用刺眼失真的 `jet` 色表！光强统一用 `inferno/viridis`、$[-\pi,\pi]$ 包裹相位强制用循环色表 `twilight`、自动叠加 $\mu\text{m}$ 物理比例尺、600 DPI / 矢量 PDF 导出，以及 LaTeX `booktabs` 三线消融实验表与编译报错修复。 | *IEEE, Optica, SPIE, CVPR* |

### 5. 🚀 开源铸造与智能体基建 (`open-source`)
| 技能名称 | 解决的核心痛点 | 内置可执行脚本 |
| :--- | :--- | :--- |
| **[`repo-craft`](./skills/repo-craft/SKILL.md)**<br>*开源项目铸造师* | 从差异化立项、单测、双语 README 到 GitHub Actions / Pages 自动部署上线的完整开源发布 SOP。 | `preflight-check.mjs`（防 Token/`.env` 密钥泄露安检）<br>`scaffold-ci.mjs`（CI/Pages 生成器） |
| **[`svg-card-craft`](./skills/svg-card-craft/SKILL.md)**<br>*GitHub 动态矢量卡片师* | 100% 仓库本地托管、带 CSS 呼吸与光标动画的 SVG 极光横幅与 2×2 无边框卡片（永不 503）。 | `validate-svg.mjs`（XML 与 GitHub CSP 沙箱校验） |
| **[`skill-smith`](./skills/skill-smith/SKILL.md)**<br>*AI 技能锻造器* | 随时把你新学到的光学算法或实验套路封装成合规的新 `SKILL.md` 并一键安装到本机。 | `lint-skills.mjs`（元数据、死链与篇幅校验） |

---

## 🚀 按分类或全量一键安装

```bash
git clone https://github.com/jntmzhang/ai-skills.git
cd ai-skills

# 按 5 大分类列出所有技能详情
node install.mjs --list

# 一键将全部 9 项技能安装到本机智能体（自带 SHA-256 指纹保护，绝不覆盖你的私有 handoff 技能）
node install.mjs

# 或者：只按分类安装「光学 + AI 实验 + 学术科研」三大专业包！
node install.mjs --category optics,ai-ml,research

# 或者：只安装到你某个课题实验目录 (<目录>/.agents/skills)
node install.mjs --workspace E:\光学实验课题 --category optics,ai-ml
```

同样支持社区 `skills` CLI 一行命令安装：

```bash
npx skills add jntmzhang/ai-skills
```

> 📖 想看 GitHub 上还有哪些适合你的万星外部开源 Skill 库？请直接阅读仓库内的 **[《大三「光学 × 人工智能」GitHub 开源 Skill 生态全景导航》](./docs/OPTICS-AI-ECOSYSTEM.zh-CN.md)**！

## 📄 开源协议

[MIT](./LICENSE)
