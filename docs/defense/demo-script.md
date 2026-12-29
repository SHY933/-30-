# 3 分钟演示脚本

1. 录入读者 R1、图书 B1（副本 1）。
2. 正常借书：生成借阅记录，可借副本变 0。
3. 再次借同一本书：演示 BOOK_NO_AVAILABLE_COPIES。
4. 补足 5 条借阅后再次借书：演示 READER_BORROW_LIMIT_REACHED。
5. 构造逾期记录后借书：演示 READER_HAS_OVERDUE_LOAN。
6. 办理还书：库存恢复；再次还书演示 LOAN_ALREADY_RETURNED。
7. 办理续借：应还日期 +15 天；再次续借演示 LOAN_ALREADY_RENEWED。
8. 查询 R1 借阅记录：展示状态、续借次数、逾期标记。

