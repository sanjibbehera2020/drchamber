-- mysql_migrate_usd_to_inr.sql
-- Purpose: Convert monetary numeric columns currently stored as USD to INR by multiplying values by a chosen conversion rate.
-- IMPORTANT: Run only after taking a full database backup. Test on a staging copy first.
-- Usage (example from PowerShell):
--   mysql -u root -p drchamber < mysql_migrate_usd_to_inr.sql
-- Replace the RATE value below with the INR per USD rate you want to apply (e.g., 83.0)

SET @RATE = 83.0; -- <-- set this to the INR per USD exchange rate you want to apply

-- Wrap all updates in a transaction where supported. If your MySQL engine is InnoDB this will be atomic.
START TRANSACTION;

-- Backup suggestions (run before executing this script):
-- 1) Logical dump: mysqldump -u <user> -p drchamber > drchamber_backup_$(Get-Date -Format yyyyMMdd_HHmmss).sql
-- 2) OR snapshot the DB using your hosting provider tools.

-- Preview queries (run these before committing to see what will change):
-- SELECT id, price AS old_price, price * @RATE AS new_price FROM products LIMIT 10;
-- SELECT id, price AS old_price, price * @RATE AS new_price FROM invoice_items LIMIT 10;
-- SELECT id, total AS old_total, total * @RATE AS new_total FROM invoices LIMIT 10;
-- SELECT id, charges AS old_charges, charges * @RATE AS new_charges FROM doctors LIMIT 10;

-- 1) Update products.price
UPDATE products
SET price = ROUND(price * @RATE, 2)
WHERE price IS NOT NULL;

-- 2) Update invoice_items.price
UPDATE invoice_items
SET price = ROUND(price * @RATE, 2)
WHERE price IS NOT NULL;

-- 3) Update invoices.total
UPDATE invoices
SET total = ROUND(total * @RATE, 2)
WHERE total IS NOT NULL;

-- 4) Update doctors.charges
UPDATE doctors
SET charges = ROUND(charges * @RATE, 2)
WHERE charges IS NOT NULL;

-- 5) If you have other monetary columns, add them here following the same pattern.

-- Verification queries (run after the updates, before COMMIT):
-- SELECT COUNT(*) AS total_products, SUM(price) AS sum_price FROM products;
-- SELECT COUNT(*) AS total_invoice_items, SUM(price) AS sum_price FROM invoice_items;
-- SELECT COUNT(*) AS total_invoices, SUM(total) AS sum_total FROM invoices;
-- SELECT COUNT(*) AS total_doctors, SUM(charges) AS sum_charges FROM doctors;

-- If everything looks good, commit the transaction.
COMMIT;

-- If you need to rollback (only possible before COMMIT), run:
-- ROLLBACK;

-- Notes:
-- - This script assumes the values currently in DB are USD amounts and converts them numerically to INR.
-- - The script updates values in-place; keeping a logical dump backup is required to restore original numbers if needed.
-- - After running the migration, ensure all application code expects stored values to be INR (we already updated frontend code in this repo).

-- End of migration script
