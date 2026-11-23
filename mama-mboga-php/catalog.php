<?php
/**
 * Dynamic Product Catalog Page (Tier 1 + Tier 3 MySQL SELECT)
 * Retrieves products dynamically from the MySQL `products` table with optional
 * category filtering via parameterized queries and interactive JS rollovers.
 */

declare(strict_types=1);

require_once __DIR__ . '/config/database.php';
$pageTitle = 'Product Catalog';
require_once __DIR__ . '/includes/header.php';

$allowedCategories = [
    'All',
    'Leafy Greens',
    'Fruits',
    'Root & Bulb',
    'Kitchen Staples',
    'Herbs & Spices',
];

$selectedCategory = trim($_GET['category'] ?? 'All');
if (!in_array($selectedCategory, $allowedCategories, true)) {
    $selectedCategory = 'All';
}

// Execute parameterized SELECT against MySQL `products` table
if ($selectedCategory === 'All') {
    $productStmt = $pdo->query(
        'SELECT id, sku, name, category, unit_label, price_kes, stock_qty,
                farm_origin, harvest_window, short_description, rollover_note, image_path
         FROM products
         ORDER BY id ASC'
    );
} else {
    $productStmt = $pdo->prepare(
        'SELECT id, sku, name, category, unit_label, price_kes, stock_qty,
                farm_origin, harvest_window, short_description, rollover_note, image_path
         FROM products
         WHERE category = :category
         ORDER BY id ASC'
    );
    $productStmt->execute([':category' => $selectedCategory]);
}

$catalogProducts = $productStmt->fetchAll();
?>

<section class="container section-block">
  <div class="catalog-head">
    <div>
      <p class="eyebrow">Live MySQL Catalog</p>
      <h1 class="section-title">Fresh Produce Market</h1>
      <p class="section-subtitle">
        Products below are retrieved dynamically from MySQL. Move your mouse over any product
        image to view its harvest origin and quality rollover.
      </p>
    </div>
    <p class="catalog-count"><?= count($catalogProducts) ?> items displayed</p>
  </div>

  <!-- Category Filter Tabs & Real-Time Search -->
  <div class="catalog-toolbar">
    <div class="filter-bar" role="navigation" aria-label="Filter produce by category">
      <?php foreach ($allowedCategories as $category): ?>
        <a
          href="catalog.php?category=<?= urlencode($category) ?>"
          class="filter-tab <?= $selectedCategory === $category ? 'active' : '' ?>"
        >
          <?= e($category) ?>
        </a>
      <?php endforeach; ?>
    </div>

    <input
      type="search"
      id="catalogSearchInput"
      class="catalog-search-input"
      placeholder="Search by produce name or category..."
      aria-label="Search produce by name or category"
    >
  </div>

  <?php if (empty($catalogProducts)): ?>
    <div class="empty-state">
      <p>No produce items found in this category.</p>
      <a href="catalog.php" class="btn-primary">Show All Produce</a>
    </div>
  <?php else: ?>
    <div class="product-grid" id="catalogProductGrid">
      <?php foreach ($catalogProducts as $product): ?>
        <article
          class="product-card"
          data-rollover-card
          data-name="<?= e(strtolower($product['name'])) ?>"
          data-category="<?= e(strtolower($product['category'])) ?>"
        >
          <div class="product-image-wrap">
            <img
              src="<?= e($product['image_path']) ?>"
              alt="<?= e($product['name']) ?>"
              class="product-img"
              data-primary-src="<?= e($product['image_path']) ?>"
            >
            <div class="rollover-overlay" aria-hidden="true">
              <p class="rollover-meta"><?= e($product['sku']) ?> · <?= e($product['farm_origin']) ?></p>
              <p class="rollover-note"><?= e($product['rollover_note']) ?></p>
              <p class="rollover-window"><?= e($product['harvest_window']) ?></p>
            </div>
          </div>
          <div class="product-body">
            <p class="product-meta"><?= e($product['category']) ?> · <?= e($product['unit_label']) ?></p>
            <h2 class="product-name"><?= e($product['name']) ?></h2>
            <p class="product-desc"><?= e($product['short_description']) ?></p>
            <div class="product-footer">
              <span class="product-price">KES <?= number_format((int) $product['price_kes']) ?></span>
              <span class="product-stock">In stock: <?= (int) $product['stock_qty'] ?></span>
            </div>
          </div>
        </article>
      <?php endforeach; ?>
    </div>
  <?php endif; ?>
</section>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
