# ICLR 2027 投稿分类浏览

[Accept](https://liao1123.github.io/iclr2027-explorer/) · [有条件录用](https://liao1123.github.io/iclr2027-explorer/#s=conditional_accept) · [被拒](https://liao1123.github.io/iclr2027-explorer/#s=reject) · [撤稿](https://liao1123.github.io/iclr2027-explorer/#s=withdrawn) · [桌拒](https://liao1123.github.io/iclr2027-explorer/#s=desk_rejected) · [投稿规律](https://liao1123.github.io/iclr2027-explorer/trends.html)

首页默认展示 10,876 篇 Accept 论文。第二项单独列出 19 篇 Conditional Accept。五个状态互斥，切换时保留搜索、标签和领域条件。CSV 的 `status` 列保留投稿状态，`decision` 列记录正式决定。

## 数据来源与统计范围

本项目基于 [yzc-666/iclr2027-explorer](https://github.com/yzc-666/iclr2027-explorer)，沿用 2026-10-07 收集的摘要、关键词、领域和主题标签。论文卡片链接到 [ICLR 2027 的 OpenReview 原始记录](https://openreview.net/group?id=ICLR.cc/2027/Conference)，可查看作者、最新稿件及决定。

标题、评审结果和创建时间取自 [ngocquanofficial 整理的 2026-12-21 公开快照](https://huggingface.co/datasets/ngocquanofficial/iclr2027-submissions/blob/063d1e8e2404221fee796fbeb90058763265818e/README.md)，按 OpenReview forum ID 匹配。评审决定来自 ICLR 和 OpenReview，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 引用。撤稿记录仅有占位标题时，页面显示编号，CSV 保留快照原值。旧库中未能在快照中核实的 251 条记录已排除。

| 结果 | 篇数 |
| --- | ---: |
| Accept | 10,876 |
| Conditional Accept | 19 |
| Reject | 22,056 |
| Withdrawn | 7,561 |
| Desk Reject | 2,250 |

「投稿规律」和[分类统计](CATEGORIES.md)以获得正式决定的 32,951 篇投稿为基础。首页概览随筛选条件更新。

## 本地预览与更新

使用 Python 3 的标准库即可运行。执行 `python3 -m http.server 8000 --directory docs` 后访问 [本地页面](http://localhost:8000/)。

- 修改 JS 或 CSS 后，执行 `python3 scripts/build_site.py --stamp-only` 更新静态资源版本。
- 运行 `python3 scripts/refresh_status.py` 下载并校验固定版本的快照，重建列表、摘要分片和统计。已有本地快照时可运行 `python3 scripts/refresh_status.py data/raw/papers_full.csv.gz`。脚本从已提交的网站数据读取原文和标签，无需原作者的原始数据。
- 换用新的完整快照时，更新脚本中的版本、校验值和日期，核对新增或缺失的 ID，再同步统计数字。若出现新 ID，需先补齐对应的原文和标签。
- 执行 `python3 -m unittest discover -s tests` 检查生成数据。GitHub Pages 从 `cursor/openreview-fetch-scripts` 分支的 `/docs` 发布。
