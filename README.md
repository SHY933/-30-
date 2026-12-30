# 图书馆借阅管理系统（第 30 组）

- 组员：史浩宇、马榕雪
- 技术栈：Node.js + TypeScript + SQLite（TypeORM）+ Vitest + Zod
- 形态：CLI 命令行
- 范围：图书/读者基础数据、借书资格校验、还书、续借、借阅查询与逾期识别

> 不做的功能：支付、罚款、预约排队、跨馆调拨、推荐、移动端、完整权限体系。

---

## 一键快速验证（答辩用）

在仓库根目录 Git Bash 执行：

```bash
npm install
npm test
npm run typecheck
npm run mutations
node tools/gate-check.mjs
node tools/plan-check.mjs
node tools/ac-coverage.mjs --iter 1
node tools/ac-coverage.mjs --iter 2
node tools/ac-coverage.mjs --iter 3
node tools/ac-coverage.mjs --iter 4
