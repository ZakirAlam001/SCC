select * from tbl_SaleMaster
select * from tbl_SaleDetail
select * from tbl_Account_Mst_Transaction
select * from tbl_Account_Mst_Transaction_Backup
select * from tbl_Payment_Rcv

select * from tbl_Vendor
select * from tbl_Vendor_Payment
select * from tbl_Vendors_Mst_Transaction
select * from tbl_Vendors_Mst_Transaction_Backup
select * from tbl_StockMst
select * from tbl_Stock

select * from tbl_MstExpense
Select * from tbl_ExpenseDetail
select * from [dbo].[tbl_deposit_Amount]
select * from [dbo].[tbl_daily_profit_loss]
select * from [dbo].[tbl_DataEntery]

--DBCC CHECKIDENT ('dbo.tbl_Stock', RESEED, 0);
--DELETE FROM dbo.tbl_MstExpense;
--TRUNCATE TABLE tbl_deposit_Amount





SELECT
    FK.name AS ForeignKeyName,
    OBJECT_NAME(FK.parent_object_id) AS ChildTable,
    COL_NAME(
        FKC.parent_object_id,
        FKC.parent_column_id
    ) AS ChildColumn,
    OBJECT_NAME(FK.referenced_object_id) AS ParentTable,
    COL_NAME(
        FKC.referenced_object_id,
        FKC.referenced_column_id
    ) AS ParentColumn
FROM sys.foreign_keys FK
INNER JOIN sys.foreign_key_columns FKC
    ON FK.object_id = FKC.constraint_object_id
WHERE FK.referenced_object_id = OBJECT_ID('dbo.tbl_Payment_Rcv');