# IEO Learning Hub

IEO Junior-HL 22 天备考计划。第 1 课包含需求价格弹性双语讲义、互动图像、计算器、练习和答案。

## 登录、课程解锁和同步

- 在网站输入教师邮箱或学生用户名及密码。学生登录后可以查看备考目录，并学习老师已解锁的课程。
- 教师端可按学生逐课解锁或重新锁定，也可查看课程状态、最近提交和待复习知识点。
- 学习目标、课程状态和已提交的练习跨设备同步。未提交的草稿保存在当前设备。断网期间的待同步记录在联网且课程解锁时补传。

## 维护

网页和静态资源位于 `docs/`，这是 GitHub Pages 的发布目录。PDF 源文件在 `materials/lesson-01/`，上线后的 PDF 下载按钮随课程一起开放。GitHub 仓库中的教学源文件公开。

修改讲义或题目后，可在装有 Playwright 和 Chromium 的环境中运行 `node scripts/export-pdf.cjs` 重新生成两份 PDF。

数据库迁移位于 `supabase/migrations/`。前端的 `docs/assets/study-config.js` 包含 Supabase 项目地址和可公开的 publishable key。运行 `node --test scripts/study-sync.test.cjs` 可检查进度合并和课程权限判断。
