CREATE TABLE IF NOT EXISTS products (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  sku VARCHAR(100) NOT NULL UNIQUE,
  category VARCHAR(100) NOT NULL,
  subcategory VARCHAR(100) NULL,
  description TEXT NULL,
  price INT UNSIGNED NOT NULL,
  sale_price INT UNSIGNED NULL,
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  image_url TEXT NULL,
  is_bestseller TINYINT(1) NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  light_needs VARCHAR(255) NULL,
  water_frequency VARCHAR(255) NULL,
  care_tips TEXT NULL,
  difficulty VARCHAR(30) NULL DEFAULT 'Easy',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categories (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  parent_id BIGINT UNSIGNED NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_categories_parent FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS orders (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(32) NOT NULL UNIQUE,
  customer_name VARCHAR(255) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  address_line TEXT NOT NULL,
  city VARCHAR(150) NOT NULL,
  state VARCHAR(150) NOT NULL,
  pincode VARCHAR(6) NOT NULL,
  items JSON NOT NULL,
  subtotal INT UNSIGNED NOT NULL,
  discount INT UNSIGNED NOT NULL DEFAULT 0,
  coupon_code VARCHAR(40) NULL,
  shipping INT UNSIGNED NOT NULL,
  total INT UNSIGNED NOT NULL,
  status ENUM('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled') NOT NULL DEFAULT 'Processing',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_orders_phone_number (phone, order_number),
  INDEX idx_orders_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS reviews (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT UNSIGNED NOT NULL,
  author_name VARCHAR(120) NOT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  comment TEXT NOT NULL,
  is_approved TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_reviews_rating CHECK (rating BETWEEN 1 AND 5),
  CONSTRAINT fk_reviews_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_reviews_product_created (product_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS coupons (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(40) NOT NULL UNIQUE,
  discount_percent TINYINT UNSIGNED NOT NULL,
  max_uses INT UNSIGNED NOT NULL DEFAULT 0,
  used INT UNSIGNED NOT NULL DEFAULT 0,
  expires_at DATE NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_coupon_discount CHECK (discount_percent BETWEEN 1 AND 100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS delivery_zones (
  pincode VARCHAR(6) NOT NULL PRIMARY KEY,
  city VARCHAR(150) NOT NULL,
  state VARCHAR(150) NOT NULL,
  shipping_charge INT UNSIGNED NOT NULL DEFAULT 49,
  is_serviceable TINYINT(1) NOT NULL DEFAULT 1,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS blogs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  excerpt TEXT NULL,
  content MEDIUMTEXT NOT NULL,
  image_url TEXT NULL,
  language VARCHAR(5) NOT NULL DEFAULT 'en',
  is_published TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  subscribed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS site_settings (
  setting_key VARCHAR(100) NOT NULL PRIMARY KEY,
  setting_value TEXT NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS inventory_movements (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT UNSIGNED NOT NULL,
  quantity_change INT NOT NULL,
  reason VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_inventory_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_inventory_product_created (product_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO categories (name) VALUES
  ('Indoor Plants'),
  ('Outdoor Plants'),
  ('Flowering Plants'),
  ('Air Purifying Plants'),
  ('Succulents & Cactus'),
  ('Hanging Plants'),
  ('Palms & Landscaping'),
  ('Groundcovers & Hedges'),
  ('Fruit Plants'),
  ('Vegetable Plants'),
  ('Medicinal Plants'),
  ('Gardening Accessories'),
  ('Soil, Fertilizer & Pots');

INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES
  ('base_shipping_charge', '49'),
  ('free_shipping_threshold', '499'),
  ('all_india_delivery', '1'),
  ('whatsapp_number', '917585825547'),
  ('tagline', 'Bring Nature Into Your Home');

INSERT IGNORE INTO products (name, sku, category, description, price, sale_price, stock, image_url, is_bestseller) VALUES
('Snake Plant (Sansevieria)', 'IND-001', 'Indoor Plants', 'Air-purifying, low-maintenance indoor plant', 299, 269, 15, 'https://images.pexels.com/photos/10467813/pexels-photo-10467813.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 1),
('Monstera Deliciosa', 'IND-002', 'Indoor Plants', 'Statement tropical plant with split leaves', 599, 509, 8, 'https://images.pexels.com/photos/5352687/pexels-photo-5352687.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 1),
('Fiddle Leaf Fig', 'IND-003', 'Indoor Plants', 'Designer favorite with large violin-shaped leaves', 799, NULL, 5, 'https://images.pexels.com/photos/22610783/pexels-photo-22610783.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 0),
('ZZ Plant', 'IND-004', 'Indoor Plants', 'Virtually indestructible glossy-leaf indoor plant', 349, 332, 12, 'https://images.pexels.com/photos/3126442/pexels-photo-3126442.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 0),
('Areca Palm', 'IND-005', 'Indoor Plants', 'Graceful tropical palm for indoor spaces', 449, 413, 10, 'https://images.pexels.com/photos/29414867/pexels-photo-29414867.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 0),
('Red Hibiscus', 'FLW-001', 'Flowering Plants', 'Vibrant red blooms attracting butterflies', 199, 179, 20, 'https://images.pexels.com/photos/8881571/pexels-photo-8881571.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 0),
('Pink Rose Bush', 'FLW-002', 'Flowering Plants', 'Fragrant pink roses for gardens', 399, 319, 7, 'https://images.pexels.com/photos/34472808/pexels-photo-34472808.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 0),
('Pink Orchid (Phalaenopsis)', 'FLW-003', 'Flowering Plants', 'Elegant long-lasting orchid blooms', 549, NULL, 6, 'https://images.pexels.com/photos/5030458/pexels-photo-5030458.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 0),
('Bougainvillea', 'FLW-004', 'Flowering Plants', 'Cascading vibrant papery flowers', 249, 212, 14, 'https://images.pexels.com/photos/33318694/pexels-photo-33318694.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 0),
('White Jasmine', 'FLW-005', 'Flowering Plants', 'Intensely fragrant evening-blooming flowers', 179, NULL, 18, 'https://images.pexels.com/photos/37745587/pexels-photo-37745587.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 0),
('Strawberry Plant', 'FRT-001', 'Fruit Plants', 'Sweet homegrown strawberries in first season', 149, 134, 25, 'https://images.pexels.com/photos/32845569/pexels-photo-32845569.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 1),
('Mango Sapling (Alphonso)', 'FRT-002', 'Fruit Plants', 'Grafted Alphonso mango sapling', 399, 379, 9, 'https://images.pexels.com/photos/19024855/pexels-photo-19024855.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 0),
('Pomegranate Sapling', 'FRT-003', 'Fruit Plants', 'Grafted pomegranate fruit sapling', 349, NULL, 11, 'https://images.pexels.com/photos/2294412/pexels-photo-2294412.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 0),
('Lemon Sapling', 'FRT-004', 'Fruit Plants', 'Grafted lemon sapling for home gardens', 299, NULL, 13, 'https://images.pexels.com/photos/7518588/pexels-photo-7518588.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 0),
('Papaya Sapling', 'FRT-005', 'Fruit Plants', 'Fast-growing papaya fruit sapling', 199, NULL, 0, 'https://images.pexels.com/photos/2294412/pexels-photo-2294412.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 0),
('Lavender Plant', 'OUT-001', 'Outdoor Plants', 'Fragrant purple-flowered outdoor plant', 229, NULL, 16, 'https://images.pexels.com/photos/128883/pexels-photo-128883.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 0),
('Orange Marigold', 'OUT-002', 'Outdoor Plants', 'Bright orange marigolds for gardens and pots', 99, NULL, 30, 'https://images.pexels.com/photos/39388169/pexels-photo-39388169.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 0),
('Bird Nest Fern', 'OUT-003', 'Outdoor Plants', 'Lush tropical fern for shaded outdoor spaces', 329, NULL, 8, 'https://images.pexels.com/photos/12305726/pexels-photo-12305726.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 0),
('Hebe Plant', 'OUT-004', 'Outdoor Plants', 'Compact flowering shrub with glossy leaves', 189, NULL, 12, 'https://images.pexels.com/photos/12381533/pexels-photo-12381533.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 0),
('Garden Shrub Mix', 'OUT-005', 'Outdoor Plants', 'Mixed flowering shrubs for garden borders', 159, NULL, 20, 'https://images.pexels.com/photos/19043952/pexels-photo-19043952.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 0),
('Aloe Vera', 'MED-001', 'Medicinal Plants', 'Soothing succulent with healing gel', 129, NULL, 22, 'https://images.pexels.com/photos/12448627/pexels-photo-12448627.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 0),
('Tulsi (Holy Basil)', 'MED-002', 'Medicinal Plants', 'Sacred medicinal herb for wellness', 89, NULL, 28, 'https://images.pexels.com/photos/32112349/pexels-photo-32112349.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 0),
('Lemongrass', 'MED-003', 'Medicinal Plants', 'Aromatic grass used in teas and cooking', 119, NULL, 17, 'https://images.pexels.com/photos/38004213/pexels-photo-38004213.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 0),
('Mint Plant', 'MED-004', 'Medicinal Plants', 'Refreshing fast-growing culinary herb', 79, NULL, 24, 'https://images.pexels.com/photos/9893128/pexels-photo-9898128.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 0);
