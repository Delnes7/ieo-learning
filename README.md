# IEO Learning Hub

IEO Junior-HL 22 天备考计划。第 1 课包含需求价格弹性双语讲义、互动图像、计算器、练习和答案。

## 本地使用

用浏览器打开 `docs/index.html`，无需安装依赖。练习进度保存在当前浏览器。讲义和答案 PDF 位于 `docs/pdf/`。

## 更新课程

网页和静态资源位于 `docs/`，该目录也是 GitHub Pages 的发布目录。修改讲义或题目后，可在装有 Playwright 和 Chromium 的环境中运行 `node scripts/export-pdf.cjs` 重新生成两份 PDF。

## 学习账号和云端同步

- GitHub Pages 的讲义、PDF 和访客练习可直接打开。在网站选择「登录」，输入教师邮箱或学生用户名及密码。
- 已绑定的学生账号会同步学习目标、课程状态及提交记录。未提交的答题草稿保存在当前设备。网络中断时，已产生的待同步记录会在恢复网络后补传。
- 已绑定的教师账号会显示「教师端」，可查看课程状态、最近提交和待复习知识点。师生关系由项目管理员维护，数据库只授予教师读取所绑定学生记录的权限。

数据库迁移位于 `supabase/migrations/`。前端的 `docs/assets/study-config.js` 仅包含 Supabase 项目地址和可公开的 publishable key。用于本地回归测试的命令是 `node --test scripts/study-sync.test.cjs`。
