# ICLR 2027 投稿分类统计

根据 [2026-12-21 的 OpenReview 公开快照](https://huggingface.co/datasets/ngocquanofficial/iclr2027-submissions/blob/063d1e8e2404221fee796fbeb90058763265818e/README.md)，下表统计收到正式决定的投稿，包括 Accept 10,876 篇、Conditional Accept 19 篇和 Reject 22,056 篇。

有效投稿 32,951 篇（另有撤稿 7,561 篇、Desk Reject 2,250 篇，不计入下表）。每篇平均 4.1 个标签，未命中任何标签 342 篇（1.0%）。标签可重叠，所以各标签数量之和大于论文总数。

## 一级：OpenReview primary area（作者自选）

| Primary area | 篇数 |
|---|---:|
| foundation or frontier models, including LLMs | 5,420 |
| applications to computer vision, audio, language, and other modalities | 3,698 |
| alignment, fairness, safety, privacy, and societal considerations | 2,585 |
| datasets and benchmarks | 2,448 |
| generative models | 2,154 |
| reinforcement learning | 1,921 |
| unsupervised, self-supervised, semi-supervised, and supervised representation learning | 1,628 |
| applications to physical sciences (physics, chemistry, biology, etc.) | 1,584 |
| applications to robotics, autonomy, planning | 1,554 |
| interpretability and explainable AI | 1,409 |
| optimization | 1,335 |
| learning theory | 1,162 |
| learning on time series and dynamical systems | 931 |
| other topics in machine learning (i.e., none of the above) | 888 |
| transfer learning, meta learning, and lifelong learning | 869 |
| learning on graphs and other geometries & topologies | 769 |
| probabilistic methods (Bayesian methods, variational inference, sampling, UQ, etc.) | 737 |
| applications to neuroscience & cognitive science | 577 |
| infrastructure, software libraries, hardware, systems, etc. | 570 |
| neurosymbolic & hybrid AI systems (physics-informed, logic & formal reasoning, etc.) | 441 |
| causal reasoning | 271 |

## 二级：细分标签（规则匹配，见 `scripts/taxonomy.py`）

### LLM 训练与推理（LLM Training & Reasoning）— 17,499 篇

| 标签 | English | 篇数 |
|---|---|---:|
| LLM 相关（全部） | LLM-related (all) | 13,600 |
| LLM 推理 / 思维链 / 推理模型 | LLM Reasoning / CoT / Reasoning Models | 2,716 |
| LLM 强化学习（RLVR / GRPO） | RL for LLMs (RLVR/GRPO) | 2,504 |
| 知识蒸馏（通用） | Knowledge Distillation | 1,693 |
| 参数高效微调（LoRA / PEFT） | PEFT / LoRA | 934 |
| 代码生成 | Code Generation | 921 |
| 检索增强 / 检索 / Embedding | RAG, Retrieval & Embeddings | 771 |
| 测试时扩展（Test-time Scaling） | Test-time Scaling & Search | 763 |
| 在线策略蒸馏（OPD） | On-Policy Distillation (OPD) | 744 |
| 指令微调 / SFT | Instruction Tuning & SFT | 701 |
| 长上下文 | Long Context | 621 |
| 奖励模型（ORM / PRM / Verifier） | Reward Models & Verifiers | 525 |
| 高效推理（Overthinking / 推理长度） | Efficient Reasoning (overthinking, length) | 495 |
| 数学推理与定理证明 | Math Reasoning & Theorem Proving | 454 |
| RLHF 与偏好优化（DPO 等） | RLHF & Preference Optimization | 387 |
| 预训练与 Scaling Law | Pretraining & Scaling Laws | 362 |
| 个性化 / 角色扮演 / 用户模拟 | Personalization, Persona & User Simulation | 362 |
| 幻觉与事实性 | Hallucination & Factuality | 354 |
| 上下文学习（ICL） | In-Context Learning | 331 |
| LLM-as-a-Judge / 自动评测 | LLM-as-a-Judge | 286 |
| 隐式 / 连续空间推理 | Latent / Continuous Reasoning | 270 |
| Tokenizer / 分词 | Tokenization | 266 |
| 多语言 / 翻译 | Multilingual & Translation | 263 |
| 模型合并 / 任务向量 | Model Merging & Task Vectors | 194 |
| 奖励欺骗（Reward Hacking） | Reward Hacking | 159 |
| 知识编辑 | Knowledge / Model Editing | 141 |

### 智能体（Agents）— 6,301 篇

| 标签 | English | 篇数 |
|---|---|---:|
| LLM 智能体（全部） | LLM Agents (all) | 6,301 |
| 智能体评测 / Benchmark | Agent Benchmarks & Evaluation | 1,246 |
| Harness / Skills / 上下文工程 / Prompt 优化 | Harness, Skills, Context Eng. & Prompt Optimization | 1,229 |
| 工具调用 / Function Calling / MCP | Tool Use / Function Calling / MCP | 1,023 |
| 智能体强化学习（Agentic RL） | Agentic RL | 799 |
| 智能体记忆 | Agent Memory | 780 |
| 多智能体系统（LLM） | LLM Multi-Agent Systems | 708 |
| 代码智能体 / SWE Agent | Coding / SWE Agents | 684 |
| 深度研究 / 搜索智能体 | Deep Research / Search Agents | 413 |
| GUI / Web / Computer-use 智能体 | GUI / Web / Computer-use Agents | 361 |

### 自动化科研与自我改进（Auto Research & Self-Improvement (RSI)）— 1,630 篇

| 标签 | English | 篇数 |
|---|---|---:|
| 自我改进（全部：RSI / 自进化 / Self-Play / 自纠错） | Self-Improvement (all) | 1,134 |
| 自进化智能体（经验 / 技能 / 记忆进化） | Self-Evolving Agents (experience, skills, memory) | 661 |
| 自动化科研（全部） | Automated Research (all) | 562 |
| AutoResearch / AI Scientist（端到端自动科研） | AutoResearch / AI Scientist | 299 |
| 递归自我改进（RSI） | Recursive Self-Improvement (RSI) | 197 |
| LLM 驱动的算法 / 启发式 / 数学发现（AlphaEvolve 类） | LLM-driven Algorithm & Math Discovery (AlphaEvolve-style) | 135 |
| 论文写作 / 审稿（AI Reviewer） | Paper Writing & Peer Review | 83 |
| 科研构思 / 假设生成 / 新颖性评估 | Research Ideation, Hypotheses & Novelty | 73 |
| ML 工程 / AI 研发自动化 / 论文复现 | ML Engineering, AI R&D Automation & Replication | 65 |

### 模型架构（Architectures）— 2,743 篇

| 标签 | English | 篇数 |
|---|---|---:|
| 混合专家（MoE） | Mixture-of-Experts | 662 |
| 注意力机制 / 稀疏注意力 | Attention Mechanisms / Sparse Attention | 531 |
| 线性注意力 / SSM / RNN | Linear Attention / SSM / RNN | 454 |
| 位置编码 / 长度泛化 | Positional Encoding & Length Generalization | 376 |
| 自适应计算 / Early Exit / 动态深度 | Adaptive Computation / Early Exit | 265 |
| 测试时训练 / 记忆层 / 联想记忆 | Test-time Training / Memory Layers / Associative Memory | 233 |
| 循环 / 递归深度 Transformer（Loop Transformer） | Looped / Recurrent-depth Transformers | 219 |
| KAN / 归一化 / 超网络等网络组件 | KANs, Normalization, Hypernetworks & Other Blocks | 193 |
| 脉冲 / 类脑网络 | Spiking & Neuromorphic | 164 |

### 生成模型（Generative Models）— 5,419 篇

| 标签 | English | 篇数 |
|---|---|---:|
| 扩散模型（全部） | Diffusion Models (all) | 2,652 |
| Flow Matching / 归一化流 | Flow Matching & Normalizing Flows | 1,037 |
| 图像生成 / 文生图 | Image Generation / Text-to-Image | 885 |
| 视频生成 | Video Generation | 860 |
| 引导与可控生成（CFG 等） | Guidance & Controllable Generation | 571 |
| 扩散语言模型 / 离散扩散 | Diffusion Language Models / Discrete Diffusion | 543 |
| 少步生成 / 一致性模型 / 扩散加速 | Few-step / Consistency / Diffusion Acceleration | 536 |
| 逆问题 / 图像复原 / 底层视觉 | Inverse Problems, Restoration & Low-level Vision | 472 |
| 统一理解与生成模型 | Unified Understanding & Generation | 419 |
| 扩散模型对齐 / 奖励微调 | Diffusion Alignment & Reward Fine-tuning | 413 |
| VAE / GAN / EBM / 其他生成模型 | VAEs / GANs / EBMs | 382 |
| 图像 / 视频编辑与个性化生成 | Image/Video Editing & Personalization | 344 |
| 自回归视觉生成 / 视觉 Tokenizer | Autoregressive Visual Generation & Visual Tokenizers | 266 |
| 扩散 / 生成模型理论 | Diffusion & Generative Model Theory | 184 |
| 3D / 4D 生成 | 3D / 4D Generation | 172 |

### 多模态与视觉（Multimodal & Vision）— 6,653 篇

| 标签 | English | 篇数 |
|---|---|---:|
| 视觉语言模型（VLM / MLLM） | Vision-Language Models (VLM/MLLM) | 2,956 |
| 3D 视觉（3DGS / NeRF / 重建） | 3D Vision (3DGS / NeRF / Reconstruction) | 1,009 |
| 检测 / 分割 / 跟踪 / 定位 | Detection, Segmentation, Tracking & Grounding | 999 |
| 音频 / 语音 / 音乐 | Audio, Speech & Music | 860 |
| 视频理解 | Video Understanding | 654 |
| CLIP / 图文对比学习 / 跨模态检索 | CLIP, Image-Text Contrastive & Cross-modal Retrieval | 620 |
| 空间推理 / 空间智能 | Spatial Reasoning / Spatial Intelligence | 443 |
| 多模态推理 | Multimodal Reasoning | 421 |
| 视觉骨干 / ViT / 图像分类 | Vision Backbones / ViT / Classification | 396 |
| Token 剪枝 / 压缩 | Token Pruning / Compression | 283 |
| 文档 / OCR / 图表理解 | Documents, OCR & Charts | 141 |

### 强化学习（Reinforcement Learning）— 5,422 篇

| 标签 | English | 篇数 |
|---|---|---:|
| 强化学习（全部，含 LLM RL） | Reinforcement Learning (all, incl. RL for LLMs) | 4,869 |
| Bandit / 在线学习 | Bandits & Online Learning | 595 |
| 值函数 / TD 学习 / Actor-Critic | Value-based, TD & Actor-Critic | 533 |
| 模仿学习 / 行为克隆 / 逆强化学习 | Imitation Learning / BC / IRL | 301 |
| 离线强化学习 | Offline RL | 285 |
| 多智能体强化学习（MARL） | Multi-Agent RL | 274 |
| 目标条件 / 分层 / 无监督 RL | Goal-conditioned / Hierarchical / Unsupervised RL | 257 |
| 探索 / 内在激励 | Exploration & Intrinsic Motivation | 240 |
| 强化学习理论 | RL Theory | 220 |
| 基于模型的强化学习 | Model-based RL | 192 |
| 安全 / 约束强化学习 | Safe & Constrained RL | 123 |

### 具身智能 / 机器人 / 世界模型（Embodied AI, Robotics & World Models）— 3,774 篇

| 标签 | English | 篇数 |
|---|---|---:|
| 机器人学习（全部） | Robot Learning (all) | 2,370 |
| 世界模型 | World Models | 987 |
| 规划（LLM / 经典） | Planning | 913 |
| 机器人操作 / 灵巧手 | Robot Manipulation & Dexterity | 910 |
| 视觉-语言-动作模型（VLA） | Vision-Language-Action Models | 736 |
| 自动驾驶 | Autonomous Driving | 425 |
| 世界-动作模型 / 视频策略 | World Action Models / Video Policies | 338 |
| 人体动作生成 / 数字人 | Human Motion Generation & Avatars | 327 |
| 运动控制 / 人形机器人 / Sim2Real | Locomotion, Humanoids & Sim2Real | 320 |
| 具身导航 | Embodied Navigation | 172 |

### 可解释性（Interpretability）— 3,543 篇

| 标签 | English | 篇数 |
|---|---|---:|
| 可解释性（全部） | Interpretability (all) | 3,298 |
| 机制可解释性 / 电路分析 | Mechanistic Interpretability & Circuits | 1,005 |
| 探针 / 表征分析与几何 | Probing & Representation Analysis/Geometry | 823 |
| 激活引导 / 表征工程（Steering） | Activation Steering & Representation Engineering | 600 |
| 特征归因 / 数据归因 / XAI | Feature & Data Attribution / XAI | 396 |
| 稀疏自编码器 / 字典学习（SAE） | Sparse Autoencoders & Dictionary Learning | 288 |
| 记忆 / 数据污染 | Memorization & Contamination | 276 |
| 概念模型 / 可解释模型设计 | Concept-based & Inherently Interpretable Models | 234 |
| CoT 忠实性与监控 | CoT Faithfulness & Monitoring | 110 |

### 安全、对齐与可信（Safety, Alignment & Trust）— 3,675 篇

| 标签 | English | 篇数 |
|---|---|---:|
| 安全对齐 / 拒答 / 护栏 | Safety Alignment, Refusal & Guardrails | 957 |
| 对抗鲁棒性 | Adversarial Robustness | 450 |
| 隐私 / 差分隐私 / 成员推断 | Privacy, DP & Membership Inference | 437 |
| 水印 / AIGC 检测 / 深度伪造 | Watermarking, AIGC Detection & Deepfakes | 428 |
| 越狱 / 红队测试 | Jailbreaks & Red-teaming | 403 |
| 联邦学习 | Federated Learning | 388 |
| Prompt 注入 / 智能体安全 | Prompt Injection & Agent Security | 377 |
| 机器遗忘 / 概念擦除 | Machine Unlearning & Concept Erasure | 344 |
| AI 对齐 / 价值对齐 / 可扩展监督 | AI Alignment, Values & Scalable Oversight | 319 |
| 欺骗 / 谄媚 / 谋划 / 涌现失准 | Deception, Sycophancy, Scheming & Misalignment | 299 |
| 后门 / 数据投毒 | Backdoors & Data Poisoning | 266 |
| 公平性与偏见 | Fairness & Bias | 260 |

### 可靠性与泛化（Reliability & Generalization）— 3,422 篇

| 标签 | English | 篇数 |
|---|---|---:|
| 不确定性 / 校准 / 共形预测 | Uncertainty, Calibration & Conformal Prediction | 1,314 |
| OOD 检测 / 分布偏移 / 虚假相关 | OOD, Distribution Shift & Spurious Correlations | 1,018 |
| 领域适应 / 领域泛化 / 测试时适应 | Domain Adaptation / Generalization / TTA | 746 |
| 持续学习 / 灾难性遗忘 | Continual Learning & Forgetting | 708 |

### 高效机器学习（Efficient ML）— 4,666 篇

| 标签 | English | 篇数 |
|---|---|---:|
| 高效推理（全部） | Efficient Inference (all) | 3,446 |
| 量化 | Quantization | 921 |
| 推理服务 / 系统 / 硬件 | Serving, Systems & Hardware | 782 |
| 高效训练 / 低精度训练 | Efficient & Low-precision Training | 762 |
| KV Cache 优化 | KV Cache | 684 |
| 剪枝与稀疏化 | Pruning & Sparsity | 669 |
| 投机解码 / 并行解码 / 多 Token 预测 | Speculative & Parallel Decoding / MTP | 332 |
| 模型路由 / 级联 | Model Routing & Cascades | 136 |

### 优化与理论（Optimization & Theory）— 4,898 篇

| 标签 | English | 篇数 |
|---|---|---:|
| 优化理论 | Optimization Theory | 1,704 |
| 学习理论（泛化 / 样本复杂度） | Learning Theory (generalization, sample complexity) | 1,508 |
| 优化器（Muon / Adam / 二阶等） | Optimizers (Muon, Adam, second-order...) | 793 |
| 训练动力学 / 深度学习科学（Grokking 等） | Training Dynamics & Science of DL | 591 |
| 最优传输 / 薛定谔桥 | Optimal Transport & Schrödinger Bridges | 503 |
| 博弈论 / 机制设计 / 经济学 | Game Theory, Mechanism Design & Economics | 498 |
| Transformer 理论 / 表达能力 | Transformer Theory & Expressivity | 420 |
| 深度学习理论（NTK / 平均场 / 特征学习） | Deep Learning Theory (NTK, mean-field, feature learning) | 399 |

### 表征学习（Representation Learning）— 2,771 篇

| 标签 | English | 篇数 |
|---|---|---:|
| 自监督 / 对比学习 | Self-supervised & Contrastive Learning | 1,400 |
| 多模态表征 / 融合 | Multimodal Representation & Fusion | 637 |
| JEPA / 隐空间预测 | JEPA & Latent Prediction | 392 |
| 聚类 | Clustering | 266 |
| 表征对齐 / 柏拉图表征 | Representation Alignment / Platonic Representations | 249 |
| 元学习 / 小样本 | Meta-learning & Few-shot | 207 |

### AI for Science 与应用（AI for Science & Applications）— 8,136 篇

| 标签 | English | 篇数 |
|---|---|---:|
| 时间序列 | Time Series | 1,658 |
| 图学习 / GNN | Graph Learning / GNNs | 1,058 |
| 医疗健康 | Medicine & Healthcare | 993 |
| 物理 / 科学机器学习（其他） | Physics & Scientific ML (other) | 955 |
| 几何深度学习 / 等变性 | Geometric DL & Equivariance | 877 |
| 神经科学 / 脑解码 / 认知科学 | Neuroscience, Brain Decoding & Cognitive Science | 786 |
| 蛋白质 / 生物 / 基因组 / 单细胞 | Proteins, Biology, Genomics & Single-cell | 769 |
| 分子 / 化学 / 材料 | Molecules, Chemistry & Materials | 735 |
| PDE / 神经算子 / 物理信息 | PDEs, Neural Operators & Physics-informed ML | 549 |
| 表格数据 | Tabular Data | 468 |
| 神经符号 / 形式化验证 / 逻辑推理 | Neurosymbolic, Formal Verification & Logic | 392 |
| 组合优化 / 运筹 | Combinatorial Optimization & OR | 357 |
| 气象 / 气候 / 遥感 | Weather, Climate & Remote Sensing | 340 |
| 推荐系统 | Recommender Systems | 298 |
| 量子机器学习 | Quantum ML | 151 |

### 概率与因果（Probabilistic & Causal）— 2,190 篇

| 标签 | English | 篇数 |
|---|---|---:|
| 贝叶斯 / 变分推断 / 采样 | Bayesian, Variational Inference & Sampling | 740 |
| 因果推断 / 因果发现 | Causal Inference & Discovery | 654 |
| 贝叶斯优化 / 黑盒优化 / AutoML / 进化搜索 | Bayesian Opt., Black-box, AutoML & Evolutionary Search | 629 |
| 统计推断 / 假设检验 | Statistical Inference & Testing | 431 |

### 数据与评测（Data & Evaluation）— 5,309 篇

| 标签 | English | 篇数 |
|---|---|---:|
| 新 Benchmark / 数据集 | New Benchmarks & Datasets | 3,547 |
| 评测方法论 | Evaluation Methodology | 1,117 |
| 数据选择 / 数据配比 / 数据集蒸馏 | Data Selection, Mixing & Dataset Distillation | 850 |
| 合成数据 / 模型坍塌 | Synthetic Data & Model Collapse | 650 |
