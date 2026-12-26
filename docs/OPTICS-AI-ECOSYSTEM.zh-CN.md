# 大三「光学 × 人工智能」GitHub 开源 Skill 生态全景导航

这份分类手册为你梳理了 **GitHub 上最值得收藏、可直接复用的头部开源 `SKILL.md` 技能仓库**，并与本仓库（`jntmzhang/ai-skills`）自研的 9 项核心技能互补联动。

---

## 一、通用编程与工程基石 (`Foundation & Software Engineering`)

做课程大作业、竞赛代码或实验室工程时，防止 AI“乱猜乱改 Bug”和“把 Git 提交搞乱”的底层方法论技能：

| 来源仓库 | Star 量级 | 精选必看子技能 | 适用场景与安装方式 |
| :--- | :--- | :--- | :--- |
| **本库自研 [`jntmzhang/ai-skills`](../README.zh-CN.md)** | MIT | `systematic-debug`<br>`git-pr-hygiene` | 4 步根因定位调试（附 `env-doctor.mjs` Python/PyTorch/CUDA 环境快照）+ Git 提交与 CI 排错规范。 |
| **[`obra/superpowers`](https://github.com/obra/superpowers)** | 340k+ ★ | `test-driven-development`<br>`writing-plans`<br>`using-git-worktrees`<br>`subagent-driven-development` | 业界最火的软件工程方法论技能集，强制 AI 先写设计规划与测试再动手改代码。<br>`npx skills add obra/superpowers` |
| **[`anthropics/skills`](https://github.com/anthropics/skills)** | 210k+ ★ | `pdf` / `docx` / `pptx` / `xlsx`<br>`mcp-builder`<br>`webapp-testing` | Anthropic 官方出品，处理实验报告 Word/PPT/Excel/PDF 文档与开发 MCP 工具的官方标杆。<br>`npx skills add anthropics/skills` |
| **[`openai/skills`](https://github.com/openai/skills)** | 30k+ ★ | `jupyter-notebook`<br>`gh-fix-ci`<br>`security-best-practices` | OpenAI 官方 Codex 技能集，在清洗整理实验 `.ipynb` Jupyter Notebook 时非常顺手。<br>`npx skills add openai/skills` |

---

## 二、光学仿真、光子学与计算成像 (`Optics, Photonics & Computational Imaging`)

GitHub 通用技能库在**物理光学与计算成像**领域几乎是空白——因此本库专门为你定制了带物理采样校验脚本的专属光学技能，并推荐配合以下开源仿真框架使用：

| 技能 / 工具库 | 核心方向 | 解决的痛点 |
| :--- | :--- | :--- |
| **本库自研 [`wave-optics-sim`](../skills/wave-optics-sim/SKILL.md)** | 波动光学 / 傅里叶光学 / 端到端可微光学 (Deep Optics) | 自带 **`check-optics-sampling.mjs` 奈奎斯特采样与菲涅尔数计算器** + 傅里叶光学速查表（带限角谱法 BL-ASM、PSF/OTF/MTF 能量归一化、Zernike 像差多项式、高斯光束 ABCD 矩阵、PyTorch `complex64` 相位掩膜反向传播），彻底杜绝 AI 写衍射代码时的混叠伪影和 `fftshift` 错位！ |
| **[`K-Dense-AI/scientific-agent-skills`](https://github.com/K-Dense-AI/scientific-agent-skills)** 中的 **`sympy`** | 符号物理公式推导 | 推导光线追迹矩阵、麦克斯韦方程边界条件、菲涅尔反射透射系数解析式时自动调用 SymPy 验算。<br>`npx skills add K-Dense-AI/scientific-agent-skills` |
| **必搭 Python 光学开源库**<br>*(写代码时可直接让 AI 调用)* | • **TorchOptics / DeepOptics**：基于 PyTorch 的可微波动光学与超构透镜（Metasurface/DOE）联合优化<br>• **Meep (PyMeep)**：MIT 开源 FDTD 微纳光子学电磁场仿真<br>• **LightPipes / Prysm**：激光光束传播、干涉仪与高精度像差 MTF 建模 | 结合本库的 `wave-optics-sim` + `pytorch-experiment` 两个技能，可以直接构建 **“光学物理前向成像 + 神经网络图像重建”**（大创/毕设/CVPR/Optica 最热门的计算成像交叉方向！）。 |

---

## 三、人工智能与深度学习实验 (`AI, PyTorch & Reproducible ML`)

| 来源仓库 | 精选子技能 | 适用场景 |
| :--- | :--- | :--- |
| **本库自研 [`pytorch-experiment`](../skills/pytorch-experiment/SKILL.md)** | `pytorch-experiment`<br>*(附 `estimate-vram.mjs`)* | 训练前秒算模型权重+梯度+AdamW+激活值 **GPU 显存占用**（防 OOM）、强制标注 `[B, C, H, W]` 张量形状防广播事故、50 步单 Batch 过拟合自检、混合精度下保护 `torch.fft` 复数精度！ |
| **[`K-Dense-AI/scientific-agent-skills`](https://github.com/K-Dense-AI/scientific-agent-skills)** | `pytorch-lightning`<br>`optimize-for-gpu`<br>`scikit-learn`<br>`statistical-analysis` | 多卡训练工程化模板、CUDA 算子/数据加载瓶颈提速、传统机器学习对比基线与显著性统计检验。 |
| **[`huggingface/skills`](https://github.com/huggingface/skills)** | Hugging Face Hub / Transformers / Datasets 技能 | 快速拉取公开视觉/多光谱数据集、微调 ViT / Diffusion 模型并托管模型权重。 |

---

## 四、学术文献精读、顶刊科研绘图与 LaTeX 论文 (`Research, Figures & LaTeX`)

大三进课题组看英文顶刊、画实验对比图、写课程论文 / 竞赛报告 / 本科毕设的高频刚需：

| 来源仓库 | 精选子技能 | 适用场景 |
| :--- | :--- | :--- |
| **本库自研 [`paper-digest`](../skills/paper-digest/SKILL.md)** | `paper-digest` | 专门针对光学（*Optica / Optics Express / Light*）与 AI（*CVPR / NeurIPS*）交叉论文：自动拆解**物理前向退化方程 $y=\mathcal{A}(x)+\eta$**、损失函数权重、硬件光路假设缺陷与 **3 步最小复现计划**。 |
| **本库自研 [`sci-figure-latex`](../skills/sci-figure-latex/SKILL.md)** | `sci-figure-latex` | 禁用刺眼的 `jet` 伪彩，强制对光强用 `inferno/viridis`、对 $[-\pi,\pi]$ 包裹相位用循环色表 `twilight`、自动加物理比例尺（`μm`）与 600 DPI / 矢量 PDF 导出，以及 LaTeX `booktabs` 三线消融实验表与编译报错急救。 |
| **[`K-Dense-AI/scientific-agent-skills`](https://github.com/K-Dense-AI/scientific-agent-skills)** | `literature-review`<br>`paper-lookup`<br>`matplotlib`<br>`latex-posters` | 跨库文献综述检索、学术海报（Poster）LaTeX 排版。 |
| **[`kepano/obsidian-skills`](https://github.com/kepano/obsidian-skills)** | Obsidian 知识库笔记技能 | Obsidian CEO 亲自开源的技能集！配合你刚做的 **`CleanClip MD`** 浏览器插件，把精读完的光学/AI 论文自动沉淀进双链笔记库。<br>`npx skills add kepano/obsidian-skills` |
