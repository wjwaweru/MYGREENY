-- ============================================================================
-- Mama Mboga Digital - MySQL Database Schema & Seed Data
-- Course: CIT 3301 (Deliverable A: Database Integration)
-- Engine: MySQL 8.0+ / MariaDB 10.4+ (XAMPP / WAMP / LAMP compatible)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS mama_mboga_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE mama_mboga_db;

-- ----------------------------------------------------------------------------
-- Table 1: users
-- Stores registered neighborhood shoppers with securely hashed passwords.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    neighborhood VARCHAR(120) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table 2: products
-- Stores fresh farm produce catalog items displayed dynamically on catalog.php.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    sku VARCHAR(32) NOT NULL UNIQUE,
    name VARCHAR(140) NOT NULL,
    category VARCHAR(60) NOT NULL,
    unit_label VARCHAR(60) NOT NULL,
    price_kes INT UNSIGNED NOT NULL,
    stock_qty INT UNSIGNED NOT NULL DEFAULT 0,
    farm_origin VARCHAR(140) NOT NULL,
    harvest_window VARCHAR(100) NOT NULL,
    short_description TEXT NOT NULL,
    rollover_note TEXT NOT NULL,
    image_path VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Seed Initial Produce Catalog (6 Signature Neighborhood Items)
-- ----------------------------------------------------------------------------
INSERT INTO products (
    sku, name, category, unit_label, price_kes, stock_qty,
    farm_origin, harvest_window, short_description, rollover_note, image_path
) VALUES
(
    'MBG-GRN-01',
    'Sukuma Wiki & Baby Spinach Bundle',
    'Leafy Greens',
    '500g twin bunch',
    80,
    64,
    'Limuru Highland Cooperative',
    'Picked 05:30 EAT today',
    'Crisp, pesticide-free collard greens and tender baby spinach tied in breathable natural twine.',
    'Cold-misted at Limuru collection hub and packed within 3 hours of harvest for crisp leaf snap.',
    'assets/images/product_sukuma_spinach_1795274043636.jpg'
),
(
    'MBG-FRT-02',
    'Murang’a Ripe Hass Avocados',
    'Fruits',
    '4-piece pack',
    220,
    42,
    'Kandara Smallholder Growers',
    'Tree-matured · Ready today',
    'Creamy, nutty export-grade Hass avocados checked for optimal dry-matter oil content.',
    'Zero bruising: hand-sorted into cushioned sisal-lined crates for ugali, toast, and salads.',
    'assets/images/product_hass_avocados_1795274043484.jpg'
),
(
    'MBG-ROT-03',
    'Kienyeji Red Onions & Garlic Duo',
    'Root & Bulb',
    '1 kg mesh bag',
    180,
    58,
    'Kajiado Loitokitok Farms',
    'Sun-cured · 14-day shelf life',
    'Pungent, deep-purple Kienyeji red onions paired with three firm aromatic local garlic bulbs.',
    'Naturally sun-cured on raised racks for concentrated sweetness and crisp papery skins.',
    'assets/images/product_red_onions_garlic_1795274043253.jpg'
),
(
    'MBG-STP-04',
    'Mwea Vine-Ripened Roma Tomatoes',
    'Kitchen Staples',
    '1 kg punnet',
    150,
    75,
    'Kirinyaga Mwea Irrigation',
    'Picked 06:00 EAT today',
    'Meaty, low-seed Roma plum tomatoes balanced in natural acidity for rich stews and fresh kachumbari.',
    'Digital scale verified to 1.02 kg net weight—eliminating traditional roadside guesswork.',
    'assets/images/product_roma_tomatoes_1795274043316.jpg'
),
(
    'MBG-FRT-05',
    'Makueni Apple Mango & Passion Box',
    'Fruits',
    '1.5 kg mixed box',
    320,
    28,
    'Makueni & Thika Orchards',
    'Peak seasonal sweetness',
    'Three fibreless blushing apple mangoes paired with six fragrant purple passion fruits.',
    'Harvested at full sugar Brix level; ideal for fresh morning juice blends or family fruit bowls.',
    'assets/images/product_mango_passion_box_1795274043648.jpg'
),
(
    'MBG-HRB-06',
    'Dhania, Ginger & Green Chili Kit',
    'Herbs & Spices',
    '350g kitchen pack',
    110,
    49,
    'Kiambu Peri-Urban Gardens',
    'Washed & trimmed this morning',
    'Fragrant coriander bunches, plump golden ginger rhizomes, and crisp green chilies.',
    'Triple-rinsed in potable water and wrapped in compostable kraft paper to lock in essential oils.',
    'assets/images/product_dhania_ginger_kit_1795274043338.jpg'
)
ON DUPLICATE KEY UPDATE
    stock_qty = VALUES(stock_qty),
    price_kes = VALUES(price_kes);
