# IEO Learning Hub

IEO Junior-HL 22 天备考计划。第 1 课包含需求价格弹性双语讲义、互动图像、计算器、练习和答案。

## 本地使用

用浏览器打开 `docs/index.html`，无需安装依赖。练习进度保存在当前浏览器。讲义和答案 PDF 位于 `docs/pdf/`。

## 更新课程

网页和静态资源位于 `docs/`，该目录也是 GitHub Pages 的发布目录。修改讲义或题目后，可在装有 Playwright 和 Chromium 的环境中运行 `node scripts/export-pdf.cjs` 重新生成两份 PDF。
