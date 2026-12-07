/**
 * Presentation & Business Logic Server (Tier 1 & Tier 2 - N-Tier Architecture)
 * Handles REST API endpoints, scrypt password hashing, HMAC session tokens,
 * parameterized SQL queries, and Vite / static asset serving on port 3000.
 */
import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import db, { initializeDatabase } from './server/db';

dotenv.config();
initializeDatabase();

const app = express();
const PORT = 3000;
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

app.use(express.json({ limit: '1mb' }));

interface SessionPayload {
  uid: number;
  email: string;
  role: string;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  userSession?: SessionPayload;
}

/**
 * Hash a plaintext password using scrypt with a unique random 16-byte salt.
 */
function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

/**
 * Constant-time password verification using crypto.timingSafeEqual.
 */
function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuffer = Buffer.from(storedHash, 'hex');
  if (derived.length !== storedBuffer.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, storedBuffer);
}

/**
 * Sign an authenticated session token using HMAC-SHA256.
 */
function signSessionToken(payload: Omit<SessionPayload, 'exp'>): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Date.now() + 24 * 60 * 60 * 1000,
  };
  const encodedPayload = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

/**
 * Verify an incoming Bearer session token.
 */
function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }
  const [encodedPayload, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as SessionPayload;
    if (!parsed.uid || !parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Middleware extracting optional or required Bearer session authentication.
 */
function attachOptionalSession(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const session = verifySessionToken(token);
    if (session) {
      req.userSession = session;
    }
  }
  next();
}

function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in first.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const session = verifySessionToken(token);
  if (!session) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.userSession = session;
  next();
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const KENYA_PHONE_REGEX = /^(?:\+?254|0)(?:7|1)\d{8}$/;

/**
 * GET /api/products
 * Dynamically SELECTs produce items from SQLite with optional category and search filters.
 */
app.get('/api/products', (req: Request, res: Response) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const search = typeof req.query.q === 'string' ? req.query.q.trim() : '';

    let sql = 'SELECT * FROM products WHERE 1=1';
    const params: string[] = [];

    if (category && category !== 'All') {
      sql += ' AND category = ?';
      params.push(category);
    }

    if (search) {
      sql += ' AND (name LIKE ? OR short_description LIKE ? OR farm_origin LIKE ?)';
      const likeTerm = `%${search}%`;
      params.push(likeTerm, likeTerm, likeTerm);
    }

    sql += ' ORDER BY id ASC';
    const products = db.prepare(sql).all(...params);
    res.json({ products });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to retrieve products from database.' });
  }
});

/**
 * POST /api/auth/register
 * Validates input, hashes password via scrypt, and INSERTs a new user into the database.
 */
app.post('/api/auth/register', (req: Request, res: Response) => {
  try {
    const fullName = typeof req.body.full_name === 'string' ? req.body.full_name.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const phone = typeof req.body.phone === 'string' ? req.body.phone.replace(/\s+/g, '') : '';
    const neighborhood =
      typeof req.body.neighborhood === 'string' ? req.body.neighborhood.trim() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Full name must be at least 2 characters.' });
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!KENYA_PHONE_REGEX.test(phone)) {
      res
        .status(400)
        .json({ error: 'Enter a valid Kenyan phone number (e.g. 0712345678 or +254712345678).' });
      return;
    }
    if (neighborhood.length < 2) {
      res.status(400).json({ error: 'Please specify your delivery estate or neighborhood.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      res.status(409).json({ error: 'An account with this email address already exists.' });
      return;
    }

    const { salt, hash } = hashPassword(password);

    const insertStmt = db.prepare(`
      INSERT INTO users (full_name, email, phone, neighborhood, password_hash, salt, role, loyalty_points)
      VALUES (?, ?, ?, ?, ?, ?, 'customer', 50)
    `);
    const result = insertStmt.run(fullName, email, phone, neighborhood, hash, salt);

    const newUser = db
      .prepare(
        'SELECT id, full_name, email, phone, neighborhood, role, loyalty_points, created_at FROM users WHERE id = ?'
      )
      .get(result.lastInsertRowid) as {
      id: number;
      full_name: string;
      email: string;
      phone: string;
      neighborhood: string;
      role: string;
      loyalty_points: number;
      created_at: string;
    };

    const token = signSessionToken({
      uid: newUser.id,
      email: newUser.email,
      role: newUser.role,
    });

    res.status(201).json({
      message: 'Account registered and inserted into database.',
      token,
      user: newUser,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Unable to complete registration.' });
  }
});

/**
 * POST /api/auth/login
 * Authenticates existing user using POST credentials and scrypt verification.
 */
app.post('/api/auth/login', (req: Request, res: Response) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!EMAIL_REGEX.test(email) || !password) {
      res.status(400).json({ error: 'Email and password are both required.' });
      return;
    }

    const userRow = db
      .prepare(
        'SELECT id, full_name, email, phone, neighborhood, password_hash, salt, role, loyalty_points, created_at FROM users WHERE email = ?'
      )
      .get(email) as
      | {
          id: number;
          full_name: string;
          email: string;
          phone: string;
          neighborhood: string;
          password_hash: string;
          salt: string;
          role: string;
          loyalty_points: number;
          created_at: string;
        }
      | undefined;

    if (!userRow || !verifyPassword(password, userRow.salt, userRow.password_hash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signSessionToken({
      uid: userRow.id,
      email: userRow.email,
      role: userRow.role,
    });

    res.json({
      token,
      user: {
        id: userRow.id,
        full_name: userRow.full_name,
        email: userRow.email,
        phone: userRow.phone,
        neighborhood: userRow.neighborhood,
        role: userRow.role,
        loyalty_points: userRow.loyalty_points,
        created_at: userRow.created_at,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Unable to authenticate user.' });
  }
});

/**
 * GET /api/auth/me
 * Returns authenticated user's profile and their order history.
 */
app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const uid = req.userSession!.uid;
    const user = db
      .prepare(
        'SELECT id, full_name, email, phone, neighborhood, role, loyalty_points, created_at FROM users WHERE id = ?'
      )
      .get(uid);

    if (!user) {
      res.status(404).json({ error: 'User account no longer exists.' });
      return;
    }

    const orders = db
      .prepare(
        `SELECT id, order_code, customer_name, customer_phone, delivery_area,
                payment_method, total_kes, status, created_at
         FROM orders WHERE user_id = ? ORDER BY id DESC`
      )
      .all(uid) as Array<{
      id: number;
      order_code: string;
      customer_name: string;
      customer_phone: string;
      delivery_area: string;
      payment_method: string;
      total_kes: number;
      status: string;
      created_at: string;
    }>;

    const itemStmt = db.prepare(`
      SELECT oi.quantity, oi.unit_price_kes, p.name AS product_name, p.unit_label
      FROM order_items oi
      JOIN products p ON p.id = oi.product_id
      WHERE oi.order_id = ?
    `);

    const ordersWithItems = orders.map((order) => ({
      ...order,
      items: itemStmt.all(order.id),
    }));

    res.json({ user, orders: ordersWithItems });
  } catch (error) {
    console.error('Session profile error:', error);
    res.status(500).json({ error: 'Failed to load account profile.' });
  }
});

/**
 * POST /api/orders
 * Atomically records a small-scale neighborhood produce order, decrements inventory,
 * and awards Mboga loyalty points.
 */
app.post('/api/orders', attachOptionalSession, (req: AuthenticatedRequest, res: Response) => {
  try {
    const customerName =
      typeof req.body.customer_name === 'string' ? req.body.customer_name.trim() : '';
    const customerPhone =
      typeof req.body.customer_phone === 'string'
        ? req.body.customer_phone.replace(/\s+/g, '')
        : '';
    const deliveryArea =
      typeof req.body.delivery_area === 'string' ? req.body.delivery_area.trim() : '';
    const paymentMethod =
      req.body.payment_method === 'Cash on Delivery'
        ? 'Cash on Delivery'
        : 'M-Pesa on Delivery';
    const items = Array.isArray(req.body.items) ? req.body.items : [];

    if (customerName.length < 2) {
      res.status(400).json({ error: 'Recipient name is required.' });
      return;
    }
    if (!KENYA_PHONE_REGEX.test(customerPhone)) {
      res
        .status(400)
        .json({ error: 'Enter a valid Kenyan mobile number for delivery coordination.' });
      return;
    }
    if (deliveryArea.length < 2) {
      res.status(400).json({ error: 'Delivery estate or street landmark is required.' });
      return;
    }
    if (items.length === 0) {
      res.status(400).json({ error: 'Your basket is empty.' });
      return;
    }

    const userId = req.userSession ? req.userSession.uid : null;

    const placeOrderTx = db.transaction(() => {
      let subtotalKes = 0;
      const verifiedItems: Array<{
        productId: number;
        name: string;
        unitLabel: string;
        quantity: number;
        unitPriceKes: number;
      }> = [];

      const selectProduct = db.prepare(
        'SELECT id, name, unit_label, price_kes, stock_qty FROM products WHERE id = ?'
      );
      const updateStock = db.prepare(
        'UPDATE products SET stock_qty = stock_qty - ? WHERE id = ? AND stock_qty >= ?'
      );

      for (const rawItem of items) {
        const productId = Number(rawItem?.product_id);
        const quantity = Math.floor(Number(rawItem?.quantity));
        if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1) {
          throw new Error('INVALID_ITEM');
        }
        const product = selectProduct.get(productId) as
          | { id: number; name: string; unit_label: string; price_kes: number; stock_qty: number }
          | undefined;
        if (!product) {
          throw new Error('PRODUCT_NOT_FOUND');
        }
        const stockUpdate = updateStock.run(quantity, product.id, quantity);
        if (stockUpdate.changes === 0) {
          throw new Error(`INSUFFICIENT_STOCK:${product.name}`);
        }
        subtotalKes += product.price_kes * quantity;
        verifiedItems.push({
          productId: product.id,
          name: product.name,
          unitLabel: product.unit_label,
          quantity,
          unitPriceKes: product.price_kes,
        });
      }

      const taxKes = Math.round(subtotalKes * 0.16);
      const deliveryFee = subtotalKes >= 1000 ? 0 : 120;
      const totalKes = subtotalKes + taxKes + deliveryFee;
      const orderCode = `MBG-${crypto.randomInt(1000, 9999)}`;

      const orderRes = db
        .prepare(
          `INSERT INTO orders (order_code, user_id, customer_name, customer_phone, delivery_area, payment_method, total_kes, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          orderCode,
          userId,
          customerName,
          customerPhone,
          deliveryArea,
          paymentMethod,
          totalKes,
          'Order Placed'
        );

      const orderId = Number(orderRes.lastInsertRowid);
      const insertOrderItem = db.prepare(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price_kes) VALUES (?, ?, ?, ?)'
      );
      for (const item of verifiedItems) {
        insertOrderItem.run(orderId, item.productId, item.quantity, item.unitPriceKes);
      }

      if (userId) {
        const earnedPoints = Math.max(10, Math.floor(totalKes / 25));
        db.prepare('UPDATE users SET loyalty_points = loyalty_points + ? WHERE id = ?').run(
          earnedPoints,
          userId
        );
      }

      return {
        id: orderId,
        order_code: orderCode,
        subtotal_kes: subtotalKes,
        tax_kes: taxKes,
        delivery_fee_kes: deliveryFee,
        total_kes: totalKes,
        payment_method: paymentMethod,
        delivery_area: deliveryArea,
        status: 'Order Placed',
        items: verifiedItems,
      };
    });

    const confirmation = placeOrderTx();
    res.status(201).json({ order: confirmation });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'ORDER_FAILED';
    if (message.startsWith('INSUFFICIENT_STOCK:')) {
      const productName = message.split(':')[1] || 'item';
      res.status(409).json({ error: `Not enough remaining stock for ${productName}.` });
      return;
    }
    if (message === 'INVALID_ITEM' || message === 'PRODUCT_NOT_FOUND') {
      res.status(400).json({ error: 'One or more items in your basket are invalid.' });
      return;
    }
    console.error('Order creation error:', error);
    res.status(500).json({ error: 'Unable to submit order right now.' });
  }
});

/**
 * GET /api/ntier/inspect
 * Live read-only SQL database inspector for CIT 3301 classroom demonstration.
 * Explicitly omits password_hash and salt columns from users projection.
 */
app.get('/api/ntier/inspect', (_req: Request, res: Response) => {
  try {
    const users = db
      .prepare(
        'SELECT id, full_name, email, phone, neighborhood, loyalty_points, created_at FROM users ORDER BY id DESC LIMIT 25'
      )
      .all();

    const products = db
      .prepare(
        'SELECT id, sku, name, category, price_kes, stock_qty, reorder_level, farm_origin FROM products ORDER BY id ASC'
      )
      .all();

    const orders = db
      .prepare(
        'SELECT id, order_code, customer_name, delivery_area, payment_method, total_kes, status, created_at FROM orders ORDER BY id DESC LIMIT 15'
      )
      .all();

    const counts = {
      users: (db.prepare('SELECT COUNT(*) AS c FROM users').get() as { c: number }).c,
      products: (db.prepare('SELECT COUNT(*) AS c FROM products').get() as { c: number }).c,
      orders: (db.prepare('SELECT COUNT(*) AS c FROM orders').get() as { c: number }).c,
    };

    res.json({ counts, users, products, orders });
  } catch (error) {
    console.error('Database inspect error:', error);
    res.status(500).json({ error: 'Failed to inspect database tables.' });
  }
});

const PHP_SOURCE_ALLOWLIST = [
  { path: 'database/mama_mboga.sql', tier: 'Tier 3 · MySQL Database Schema & Seed' },
  { path: 'config/database.php', tier: 'Tier 3 · PDO MySQL Connection & Security Helpers' },
  { path: 'index.php', tier: 'Tier 1 · Responsive Home Page (Dynamic Featured SELECT)' },
  { path: 'catalog.php', tier: 'Tier 1/3 · Dynamic Product Catalog & Category Filter' },
  { path: 'register.php', tier: 'Tier 2/3 · Secure POST Registration & MySQL INSERT' },
  { path: 'login.php', tier: 'Tier 2 · Secure POST Login & PHP Sessions' },
  { path: 'logout.php', tier: 'Tier 2 · PHP Session Destruction' },
  { path: 'dashboard.php', tier: 'Tier 2 · Protected Session Dashboard' },
  { path: 'includes/header.php', tier: 'Tier 1 · Shared Session-Aware Navigation Header' },
  { path: 'includes/footer.php', tier: 'Tier 1 · Shared Footer & Script Loader' },
  { path: 'assets/js/validation.js', tier: 'Tier 1 · JS Image Rollovers & Form Validation' },
  { path: 'assets/css/styles.css', tier: 'Tier 1 · Responsive CSS Grid Stylesheet' },
  { path: 'README.md', tier: 'XAMPP / LAMP Setup Guide' },
];

/**
 * GET /api/php-files
 * Reads the real XAMPP-ready PHP/MySQL/HTML/CSS/JS source files from /mama-mboga-php/.
 */
app.get('/api/php-files', (_req: Request, res: Response) => {
  try {
    const baseDir = path.resolve(process.cwd(), 'mama-mboga-php');
    const files = PHP_SOURCE_ALLOWLIST.map((entry) => {
      const resolvedPath = path.resolve(baseDir, entry.path);
      if (!resolvedPath.startsWith(baseDir + path.sep) || !fs.existsSync(resolvedPath)) {
        return null;
      }
      return {
        path: entry.path,
        tier: entry.tier,
        content: fs.readFileSync(resolvedPath, 'utf8'),
      };
    }).filter((item): item is { path: string; tier: string; content: string } => item !== null);

    res.json({ files });
  } catch (error) {
    console.error('Error reading PHP source files:', error);
    res.status(500).json({ error: 'Unable to load PHP/MySQL source files.' });
  }
});

/**
 * GET /api/php-bundle.zip
 * Serves the complete packaged PHP + MySQL + HTML/CSS/JS project archive.
 */
app.get('/api/php-bundle.zip', (_req: Request, res: Response) => {
  const zipPath = path.resolve(process.cwd(), 'data', 'mama-mboga-php-mysql.zip');
  if (!fs.existsSync(zipPath)) {
    res.status(404).json({ error: 'PHP/MySQL archive is not available.' });
    return;
  }
  res.download(zipPath, 'mama-mboga-php-mysql.zip');
});

async function startServer(): Promise<void> {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mama Mboga Digital N-Tier Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
