# 🧠 ai-skills

> **零外部依赖、自带可执行校验脚本的通用 AI 智能体技能库（`SKILL.md` 开放规范）—— 同时兼容 Google Antigravity、Claude Code、OpenAI Codex 与 Cursor。**

[![CI](https://img.shields.io/github/actions/workflow/status/jntmzhang/ai-skills/ci.yml?branch=main&style=flat-square&label=Lint%20%26%20Tests)](./.github/workflows/ci.yml)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-10b981?style=flat-square)](./package.json)
[![Agent Skills](https://img.shields.io/badge/standard-SKILL.md-6366f1?style=flat-square)](./skills)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)

[English](./README.md) | 简体中文

---

## ✨ 首批内置硬核技能

不同于纯文字口号式的提示词模板，本库中的每个技能都采用 **渐进式披露（`SKILL.md` + `references/`）+ 确定性可执行脚本（`scripts/*.mjs`）** 架构，连 `npm install` 都不需要就能直接运行：

| 技能名称 | 核心能力与触发场景 | 内置可执行脚本工具 |
| :--- | :--- | :--- |
| **[`repo-craft`](./skills/repo-craft/SKILL.md)**<br>*开源项目铸造师* | 从差异化立项、模块化架构、单元测试、中英双语高颜值 README、GitHub Actions / Pages 自动部署到上线发布的完整开源标准流。 | `preflight-check.mjs`（发布前自动扫描硬编码 Token / `.env` 密钥泄露与开源文件齐备度）<br>`scaffold-ci.mjs`（一键生成 CI / Pages 流水线与 MIT 协议） |
| **[`svg-card-craft`](./skills/svg-card-craft/SKILL.md)**<br>*GitHub 动态矢量卡片师* | 设计 100% 仓库本地托管、带 CSS `@keyframes` 呼吸与光标动画的 GitHub 主页极光横幅与无边框 2×2 项目矩阵卡（彻底告别第三方卡片 503 裂图）。 | `validate-svg.mjs`（严格检查 XML 标签闭合与 GitHub `<img>` CSP 沙箱限制） |
| **[`skill-smith`](./skills/skill-smith/SKILL.md)**<br>*AI 技能锻造器* | “造技能的元技能”——随时把你日常沉淀的好流程封装成符合渐进式披露规范的新 `SKILL.md` 并自动安装到本机。 | `lint-skills.mjs`（自动校验 YAML 元数据、触发描述质量、相对路径死链与行数预算） |

---

## 🚀 一键安装到本机智能体

自带零依赖跨平台安装器 `install.mjs`，**内置 SHA-256 指纹保护机制**（绝不会覆盖你自己手写或来自其他私有库的同名技能，例如你的私有 `handoff`）：

```bash
git clone https://github.com/jntmzhang/ai-skills.git
cd ai-skills

# 自动识别你电脑上已安装的智能体（Antigravity / Codex / Claude Code）并安装全部技能
node install.mjs
```

### 常用安装参数

```bash
# 查看库内所有技能清单
node install.mjs --list

# 仅安装到 Antigravity 全局目录 (~/.gemini/config/skills)
node install.mjs --target antigravity

# 将指定技能安装到某个具体项目目录 (<项目>/.agents/skills)
node install.mjs --workspace E:\某个项目 --skill repo-craft

# 预览安装路径（不写入磁盘）
node install.mjs --dry-run
```

也支持社区通用 `skills` CLI 一行安装：

```bash
npx skills add jntmzhang/ai-skills
```

---

## 💬 安装后日常怎么召唤它？

- **造新开源项目时**：*“用 `repo-craft` 帮我做一个 XXX 开源项目，配齐单元测试、双语 README、CI 流水线，发布前跑一遍安全安检。”*
- **美化仓库或主页时**：*“用 `svg-card-craft` 给这个项目画一张深色毛玻璃动态 SVG 横幅并校验语法。”*
- **沉淀你自己的新技能时**：*“用 `skill-smith` 把我们刚才调试这套工作流的方法封装成一个新技能，加进我的 `ai-skills` 库里。”*

---

## 🧪 自检与测试（零第三方依赖）

```bash
npm run lint    # 校验全部 SKILL.md 元数据与相对链接完整性
npm test        # 运行 Node 原生单元测试套件
```

## 📄 开源协议

[MIT](./LICENSE)

## Safe updates / 安全更新

The installer stages and verifies each copy before swapping directories. Missing or invalid digests and modified assets require manual review. Back up before using --force.
安装器先验证临时副本，再替换目录。来源记录不完整或文件发生变化时会跳过，请先备份再考虑强制覆盖。

Use the root composite action with a pinned commit after checkout for the same preflight checks in other repositories.
其他项目可在 checkout 后按提交哈希引用本库根目录的组合动作，复用 repo-craft 发布前检查。

[Optional handoff skill / 可选任务交接技能](https://github.com/jntmzhang/agent-skills) runs separately with Python. Check for a local skill with the same name first. Cloud handoffs require a private target. The public demo repository is unsuitable for personal work.
交接技能单独安装，需要 Python。请先检查同名技能。云端交接需要私有目标，公开示例库仅供演示。

Preview a trusted local checkout with `node install.mjs --handoff-from ../agent-skills --target codex --dry-run`. Omit --dry-run to install just handoff. A conflicting personal skill is skipped, and this option does not accept --force.
先用上面的命令预览可信的本地副本，移除 --dry-run 后只安装 handoff。遇到同名个人技能时跳过，此选项不接受 --force。
