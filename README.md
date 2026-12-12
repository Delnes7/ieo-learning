# IEO Learning Hub

IEO Junior-HL 22 天备考课程。网站提供双语讲义、课前测、练习、作业、PDF 和教师教学指南。第 1 至 6 天已发布资料，第 7 至 22 天保留课程标题。

## 登录、课程解锁和同步

- 在网站输入教师邮箱或学生用户名及密码。学生登录后可以查看备考目录，并学习老师已解锁的课程。
- 教师端可按学生逐课解锁或重新锁定，也可查看课程状态、最近提交和待复习知识点。「备课资料」列出全部 22 天的标题，教师可以直接打开已制作的资料。
- 提交正式课后作业后，该课标记为已完成。学生首页显示最近解锁且尚未完成的一课。学习目标和已提交的练习跨设备同步。未提交的草稿保存在当前设备。断网期间的待同步记录在联网且课程解锁时补传。

## 维护

网页和静态资源位于 `docs/`，这是 GitHub Pages 的发布目录。PDF 源文件在各课的 `materials/lesson-NN/`，上线后的 PDF 下载按钮随课程一起开放。GitHub 仓库中的教学源文件公开。

修改讲义或题目后，可在装有 Playwright 和 Chromium 的环境中运行 `node scripts/export-pdf.cjs` 重新生成每课的讲义与答案 PDF。可以追加课号，例如 `node scripts/export-pdf.cjs 3 6`。

第 1 至 6 天的教学资料归档位于 `materials/`，当前互动讲义由各天的 `scripts/import-dayNN.cjs` 导入。备用原稿位于 `materials/expanded-lessons/` 和 `materials/source-handouts/`，插图位于 `docs/assets/expanded/`。修改新版原稿后，把附件中解压的 `teacher/` 路径作为 `IEO_TEACHER_SOURCE`，运行 `node scripts/build-expanded.cjs`，再导出讲义 PDF。教师原文件不参与静态部署，学生端的作答反馈可在浏览器源码中查看。

从仓库根目录运行 `python3 -m http.server 4176 --bind 127.0.0.1`。使用 `http://127.0.0.1:4176/scripts/print-layout.html?preview=1#day/1` 预览讲义和实验。使用 `http://127.0.0.1:4176/docs/` 查看带登录的完整网站。

数据库迁移位于 `supabase/migrations/`。前端的 `docs/assets/study-config.js` 包含 Supabase 项目地址和可公开的 publishable key。运行 `node --test scripts/*.test.cjs` 可检查题库、进度合并和课程权限判断。

学生登录后提交的作业、练习、第一课讲义自检及后续讲义应用题都使用同一套同步记录。开放式自评的输入不属于提交。生产部署需先应用相应数据库迁移，再启用对应版本的前端。
