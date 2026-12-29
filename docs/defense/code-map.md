# 代码导览图

## 分层

- `src/entities/`：Book、Reader、Loan（TypeORM 实体）
- `src/domain/`：错误码、借阅规则常量、Zod 输入校验
- `src/infra/db.ts`：SQLite DataSource 配置
- `src/usecases/`：CatalogService、BorrowingService
- `src/cli/index.ts`：CLI 入口
- `src/index.ts`：统一导出入口

## 逐轮增量

- 第 1 轮：Book、Reader、Loan + borrow（上限/逾期/库存校验）
- 第 2 轮：returnBook
- 第 3 轮：renewBook
- 第 4 轮：listLoansByReader + 逾期状态识别

## 数据表

- books：id, title, author, isbn, totalCopies, availableCopies
- readers：id, name, contact
- loans：id, readerId, bookId, borrowedAt, dueAt, returnedAt, renewCount, status

