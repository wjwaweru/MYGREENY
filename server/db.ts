/**
 * Data Access Layer (Tier 3 - Relational Database Integration)
 * Manages SQLite connection, normalized schema creation, and initial catalog seeding.
 */
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.resolve(process.cwd(), 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, 'mama_mboga.db');
const db = new Database(DB_PATH);

// Enable WAL mode and foreign key constraints for transactional integrity
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

/**
 * Initialize normalized relational tables:
 * 1. users       - Registered neighborhood shoppers and micro-B2B buyers
 * 2. products    - Fresh produce catalog with live inventory quantities
 * 3. orders      - Customer purchase headers with payment & delivery status
 * 4. order_items - Line items linking orders to products
 */
export function initializeDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      neighborhood TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      loyalty_points INTEGER NOT NULL DEFAULT 50,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sku TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      unit_label TEXT NOT NULL,
      price_kes INTEGER NOT NULL,
      stock_qty INTEGER NOT NULL,
      reorder_level INTEGER NOT NULL DEFAULT 15,
      farm_origin TEXT NOT NULL,
      harvest_window TEXT NOT NULL,
      short_description TEXT NOT NULL,
      rollover_note TEXT NOT NULL,
      image_url TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_code TEXT NOT NULL UNIQUE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      delivery_area TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      total_kes INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'Confirmed',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
      quantity INTEGER NOT NULL,
      unit_price_kes INTEGER NOT NULL
    );
  `);

  const productCountRow = db
    .prepare('SELECT COUNT(*) AS count FROM products')
    .get() as { count: number };

  if (productCountRow.count === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (
        sku, name, category, unit_label, price_kes, stock_qty, reorder_level,
        farm_origin, harvest_window, short_description, rollover_note, image_url
      ) VALUES (
        @sku, @name, @category, @unit_label, @price_kes, @stock_qty, @reorder_level,
        @farm_origin, @harvest_window, @short_description, @rollover_note, @image_url
      )
    `);

    const seedProducts = [
      {
        sku: 'MBG-GRN-01',
        name: 'Sukuma Wiki & Baby Spinach Bundle',
        category: 'Leafy Greens',
        unit_label: '500g twin bunch',
        price_kes: 80,
        stock_qty: 64,
        reorder_level: 18,
        farm_origin: 'Limuru Highland Cooperative',
        harvest_window: 'Picked 05:30 EAT today',
        short_description:
          'Crisp, pesticide-free collard greens and tender baby spinach tied in breathable natural twine.',
        rollover_note:
          'Cold-misted at Limuru collection hub and packed within 3 hours of harvest for crisp leaf snap.',
        image_url: '/src/assets/images/product_sukuma_spinach_1795274043636.jpg',
      },
      {
        sku: 'MBG-FRT-02',
        name: 'Murang’a Ripe Hass Avocados',
        category: 'Fruits',
        unit_label: '4-piece pack',
        price_kes: 220,
        stock_qty: 42,
        reorder_level: 12,
        farm_origin: 'Kandara Smallholder Growers',
        harvest_window: 'Tree-matured · Ready today',
        short_description:
          'Creamy, nutty export-grade Hass avocados checked for optimal dry-matter oil content.',
        rollover_note:
          'Zero bruising: hand-sorted into cushioned sisal-lined crates for ugali, toast, and salads.',
        image_url: '/src/assets/images/product_hass_avocados_1795274043484.jpg',
      },
      {
        sku: 'MBG-ROT-03',
        name: 'Kienyeji Red Onions & Garlic Duo',
        category: 'Root & Bulb',
        unit_label: '1 kg mesh bag',
        price_kes: 180,
        stock_qty: 58,
        reorder_level: 15,
        farm_origin: 'Kajiado Loitokitok Farms',
        harvest_window: 'Sun-cured · 14-day shelf life',
        short_description:
          'Pungent, deep-purple Kienyeji red onions paired with three firm aromatic local garlic bulbs.',
        rollover_note:
          'Naturally sun-cured on raised racks for concentrated sweetness and crisp papery skins.',
        image_url: '/src/assets/images/product_red_onions_garlic_1795274043253.jpg',
      },
      {
        sku: 'MBG-STP-04',
        name: 'Mwea Vine-Ripened Roma Tomatoes',
        category: 'Kitchen Staples',
        unit_label: '1 kg punnet',
        price_kes: 150,
        stock_qty: 75,
        reorder_level: 20,
        farm_origin: 'Kirinyaga Mwea Irrigation',
        harvest_window: 'Picked 06:00 EAT today',
        short_description:
          'Meaty, low-seed Roma plum tomatoes balanced in natural acidity for rich stews and fresh kachumbari.',
        rollover_note:
          'Digital scale verified to 1.02 kg net weight—eliminating traditional roadside guesswork.',
        image_url: '/src/assets/images/product_roma_tomatoes_1795274043316.jpg',
      },
      {
        sku: 'MBG-FRT-05',
        name: 'Makueni Apple Mango & Passion Box',
        category: 'Fruits',
        unit_label: '1.5 kg mixed box',
        price_kes: 320,
        stock_qty: 28,
        reorder_level: 10,
        farm_origin: 'Makueni & Thika Orchards',
        harvest_window: 'Peak seasonal sweetness',
        short_description:
          'Three fibreless blushing apple mangoes paired with six fragrant purple passion fruits.',
        rollover_note:
          'Harvested at full sugar Brix level; ideal for fresh morning juice blends or family fruit bowls.',
        image_url: '/src/assets/images/product_mango_passion_box_1795274043648.jpg',
      },
      {
        sku: 'MBG-HRB-06',
        name: 'Dhania, Ginger & Green Chili Kit',
        category: 'Herbs & Spices',
        unit_label: '350g kitchen pack',
        price_kes: 110,
        stock_qty: 49,
        reorder_level: 15,
        farm_origin: 'Kiambu Peri-Urban Gardens',
        harvest_window: 'Washed & trimmed this morning',
        short_description:
          'Fragrant coriander bunches, plump golden ginger rhizomes, and crisp green chilies.',
        rollover_note:
          'Triple-rinsed in potable water and wrapped in compostable kraft paper to lock in essential oils.',
        image_url: '/src/assets/images/product_dhania_ginger_kit_1795274043338.jpg',
      },
    ];

    const seedMany = db.transaction((items: typeof seedProducts) => {
      for (const item of items) {
        insertProduct.run(item);
      }
    });

    seedMany(seedProducts);
  }
}

export default db;
