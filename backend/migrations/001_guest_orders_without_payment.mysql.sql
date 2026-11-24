ALTER TABLE orders
  DROP INDEX idx_orders_email_number,
  DROP COLUMN email,
  DROP COLUMN business_name,
  DROP COLUMN payment_method,
  ADD INDEX idx_orders_phone_number (phone, order_number);
