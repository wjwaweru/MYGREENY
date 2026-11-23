<?php
/**
 * Home Page (Tier 1 Presentation + Dynamic Featured SELECT)
 * Connects to MySQL to display 3 featured farm produce bundles alongside
 * neighborhood value propositions.
 */

declare(strict_types=1);

require_once __DIR__ . '/config/database.php';
$pageTitle = 'Home';
require_once __DIR__ . '/includes/header.php';

// Dynamically retrieve 3 featured products from MySQL
$featuredStmt = $pdo->query(
    'SELECT id, sku, name, category, unit_label, price_kes, stock_qty,
            farm_origin, harvest_window, short_description, rollover_note, image_path
     FROM products
     ORDER BY id ASC
     LIMIT 3'
);
$featuredProducts = $featuredStmt->fetchAll();
?>

<section class="container hero-section">
  <div class="hero-grid">
    <div class="hero-copy">
      <p class="eyebrow">Kilimani &amp; Kileleshwa · Fresh Daily Harvest</p>
      <h1 class="hero-title">Your neighborhood mama mboga, weighed and delivered digitally.</h1>
      <p class="hero-subtitle">
        Mama Amina’s Soko connects Limuru, Mwea, and Murang’a smallholder harvests directly
        to your kitchen counter—backed by transparent digital scales, secure PHP sessions,
        and live MySQL inventory tracking.
      </p>
      <div class="hero-actions">
        <a href="catalog.php" class="btn-primary">Browse Produce Catalog</a>
        <?php if (!isset($_SESSION['user_id'])): ?>
          <a href="register.php" class="btn-secondary">Create Customer Account</a>
        <?php else: ?>
          <a href="dashboard.php" class="btn-secondary">Open My Account</a>
        <?php endif; ?>
      </div>
    </div>

    <div class="hero-media">
      <img
        src="assets/images/hero_mama_mboga_market_1795274043699.jpg"
        alt="Mama Amina's Soko fresh produce stall in morning sunlight"
      >
      <div class="hero-caption">Morning Dispatch · Limuru Greens &amp; Mwea Tomatoes</div>
    </div>
  </div>
</section>

<section class="container section-block">
  <div class="section-header">
    <div>
      <p class="eyebrow">Featured Harvest</p>
      <h2 class="section-title">Fresh from Partner Farms</h2>
      <p class="section-subtitle">Hover over any produce image to trigger the JavaScript provenance rollover.</p>
    </div>
    <a href="catalog.php" class="text-link">View All Produce →</a>
  </div>

  <div class="product-grid">
    <?php foreach ($featuredProducts as $product): ?>
      <article class="product-card" data-rollover-card>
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
          <h3 class="product-name"><?= e($product['name']) ?></h3>
          <p class="product-desc"><?= e($product['short_description']) ?></p>
          <div class="product-footer">
            <span class="product-price">KES <?= number_format((int) $product['price_kes']) ?></span>
            <span class="product-stock">In stock: <?= (int) $product['stock_qty'] ?></span>
          </div>
        </div>
      </article>
    <?php endforeach; ?>
  </div>
</section>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
