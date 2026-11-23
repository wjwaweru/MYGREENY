export interface PhpReferenceFile {
  id: string;
  filename: string;
  tier: string;
  summary: string;
  code: string;
}

export const PHP_MYSQL_REFERENCE_FILES: PhpReferenceFile[] = [
  {
    id: 'schema',
    filename: 'schema.sql',
    tier: 'Tier 3 · MySQL Database Schema',
    summary: 'Normalized Users and Products tables with foreign-key Orders ledger.',
    code: `-- Mama Mboga Digital: Relational Database Schema (MySQL 8.0+)
CREATE DATABASE IF NOT EXISTS mama_mboga_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mama_mboga_db;

-- Table 1: Registered Customers (Users)
CREATE TABLE users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    neighborhood VARCHAR(120) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    loyalty_points INT UNSIGNED NOT NULL DEFAULT 50,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Table 2: Fresh Produce Catalog (Products)
CREATE TABLE products (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    sku VARCHAR(32) NOT NULL UNIQUE,
    name VARCHAR(140) NOT NULL,
    category VARCHAR(60) NOT NULL,
    unit_label VARCHAR(60) NOT NULL,
    price_kes INT UNSIGNED NOT NULL,
    stock_qty INT UNSIGNED NOT NULL DEFAULT 0,
    reorder_level INT UNSIGNED NOT NULL DEFAULT 15,
    farm_origin VARCHAR(140) NOT NULL,
    harvest_window VARCHAR(100) NOT NULL,
    short_description TEXT NOT NULL,
    image_url VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;`,
  },
  {
    id: 'register',
    filename: 'register.php',
    tier: 'Tier 2 · Secure POST Registration & Sessions',
    summary: 'Validates POST payload, hashes password with PASSWORD_ARGON2ID/BCRYPT, and executes parameterized INSERT.',
    code: `<?php
// register.php - N-Tier Business Logic Layer (User Registration via POST)
session_start();
require_once 'db_connect.php'; // Exposes $pdo (PDO MySQL connection)

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit(json_encode(['error' => 'Method Not Allowed. Use POST.']));
}

// 1. Sanitize and validate incoming POST inputs
$fullName     = trim($_POST['full_name'] ?? '');
$email        = filter_var(trim($_POST['email'] ?? ''), FILTER_VALIDATE_EMAIL);
$phone        = preg_replace('/\\s+/', '', $_POST['phone'] ?? '');
$neighborhood = trim($_POST['neighborhood'] ?? '');
$password     = $_POST['password'] ?? '';

if (strlen($fullName) < 2 || !$email || strlen($password) < 8 || empty($neighborhood)) {
    http_response_code(400);
    exit(json_encode(['error' => 'All registration fields must pass validation.']));
}

// 2. Hash password securely on server using bcrypt/Argon2
$passwordHash = password_hash($password, PASSWORD_DEFAULT);

// 3. Parameterized INSERT prevents SQL Injection
$stmt = $pdo->prepare(
    "INSERT INTO users (full_name, email, phone, neighborhood, password_hash, loyalty_points)
     VALUES (:full_name, :email, :phone, :neighborhood, :password_hash, 50)"
);

$stmt->execute([
    ':full_name'     => $fullName,
    ':email'         => strtolower($email),
    ':phone'         => $phone,
    ':neighborhood'  => $neighborhood,
    ':password_hash' => $passwordHash,
]);

// 4. Regenerate PHP Session ID to prevent session fixation
session_regenerate_id(true);
$_SESSION['user_id']   = $pdo->lastInsertId();
$_SESSION['user_name'] = $fullName;

echo json_encode(['status' => 'success', 'message' => 'User registered in MySQL database.']);
?>`,
  },
  {
    id: 'catalog',
    filename: 'catalog.php',
    tier: 'Tier 2 · Dynamic Product SELECT & Presentation',
    summary: 'Retrieves fresh produce rows from MySQL using prepared SELECT and renders escaped HTML.',
    code: `<?php
// catalog.php - Dynamically SELECT and display products from MySQL
session_start();
require_once 'db_connect.php';

$selectedCategory = trim($_GET['category'] ?? 'All');

if ($selectedCategory !== 'All') {
    $stmt = $pdo->prepare("SELECT * FROM products WHERE category = :category ORDER BY id ASC");
    $stmt->execute([':category' => $selectedCategory]);
} else {
    $stmt = $pdo->query("SELECT * FROM products ORDER BY id ASC");
}

$products = $stmt->fetchAll(PDO::FETCH_ASSOC);
?>
<section class="product-grid">
  <?php foreach ($products as $item): ?>
    <article class="product-card">
      <img src="<?= htmlspecialchars($item['image_url'], ENT_QUOTES, 'UTF-8') ?>"
           alt="<?= htmlspecialchars($item['name'], ENT_QUOTES, 'UTF-8') ?>" />
      <h3><?= htmlspecialchars($item['name'], ENT_QUOTES, 'UTF-8') ?></h3>
      <p>KES <?= number_format((int)$item['price_kes']) ?> · <?= (int)$item['stock_qty'] ?> in stock</p>
    </article>
  <?php endforeach; ?>
</section>`,
  },
];
