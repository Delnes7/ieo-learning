# IEO Learning Hub

IEO Junior-HL 22 天备考课程。网站提供双语讲义、课前测、练习、作业、PDF 和教师教学指南。第 20 天为 30 题限时原创综合模拟，第 21 天备有计时复盘，第 22 天提供比赛日清单。

## 登录、课程解锁和同步

- 在网站输入教师邮箱或学生用户名及密码。学生登录后可以查看备考目录，并学习老师已解锁的课程。
- 教师端可按学生逐课解锁或重新锁定，也可查看课程状态、最近提交和待复习知识点。「备课资料」显示全部 22 天的资料状态，教师可以直接打开已制作的资料。
- 学习目标、课程状态和已提交的练习跨设备同步。未提交的草稿保存在当前设备。断网期间的待同步记录在联网且课程解锁时补传。

## 维护

网页和静态资源位于 `docs/`，这是 GitHub Pages 的发布目录。PDF 源文件在各课的 `materials/lesson-NN/`，上线后的 PDF 下载按钮随课程一起开放。GitHub 仓库中的教学源文件公开。

修改讲义或题目后，可在装有 Playwright 和 Chromium 的环境中运行 `node scripts/export-pdf.cjs` 重新生成每课的讲义与答案 PDF。可以追加课号，例如 `node scripts/export-pdf.cjs 9 20`。

第 1–21 天的讲义正文和插图来自 `materials/source-handouts/`；第 22 天保留网站原有内容。修改源文件后，使用可用的 `marked` Node 模块运行 `node scripts/import-source-handouts.cjs` 重新生成网页内容（也可通过 `MARKED_MODULE` 指定模块路径），再重新导出 PDF。源讲义的自学检测答案显示在教师端；网站原有的测验及其答案 PDF 是额外练习。源文件位于公开仓库，不应视为保密内容。

数据库迁移位于 `supabase/migrations/`。前端的 `docs/assets/study-config.js` 包含 Supabase 项目地址和可公开的 publishable key。运行 `node --test scripts/*.test.cjs` 可检查题库、进度合并和课程权限判断。
