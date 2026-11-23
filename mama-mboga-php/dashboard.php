<?php
/**
 * Protected Customer Account Dashboard (Requires Active PHP Session)
 * Redirects unauthenticated visitors to login.php and selects current user row from MySQL.
 */

declare(strict_types=1);

require_once __DIR__ . '/config/database.php';
$pageTitle = 'My Account';
require_once __DIR__ . '/includes/header.php';

if (!isset($_SESSION['user_id'])) {
    header('Location: login.php');
    exit;
}

// Fetch live customer record from MySQL `users` table (excluding password_hash)
$profileStmt = $pdo->prepare(
    'SELECT id, full_name, email, phone, neighborhood, created_at
     FROM users
     WHERE id = :id
     LIMIT 1'
);
$profileStmt->execute([':id' => (int) $_SESSION['user_id']]);
$customer = $profileStmt->fetch();

if (!$customer) {
    header('Location: logout.php');
    exit;
}

$justRegistered = isset($_GET['registered']);
?>

<section class="container section-block">
  <?php if ($justRegistered): ?>
    <div class="alert-success" role="status">
      Registration complete! Your profile was inserted into the MySQL <code>users</code> table
      and your PHP session is now active.
    </div>
  <?php endif; ?>

  <div class="dashboard-card">
    <p class="eyebrow">Authenticated PHP Session Active</p>
    <h1 class="section-title">Welcome, <?= e($customer['full_name']) ?></h1>

    <dl class="profile-list">
      <div>
        <dt>Database User ID</dt>
        <dd>#<?= (int) $customer['id'] ?></dd>
      </div>
      <div>
        <dt>Email Address</dt>
        <dd><?= e($customer['email']) ?></dd>
      </div>
      <div>
        <dt>Mobile Number</dt>
        <dd><?= e($customer['phone']) ?></dd>
      </div>
      <div>
        <dt>Delivery Estate</dt>
        <dd><?= e($customer['neighborhood']) ?></dd>
      </div>
      <div>
        <dt>Registered On</dt>
        <dd><?= e($customer['created_at']) ?></dd>
      </div>
    </dl>

    <div class="hero-actions">
      <a href="catalog.php" class="btn-primary">Browse Fresh Produce</a>
      <a href="logout.php" class="btn-secondary">End PHP Session</a>
    </div>
  </div>
</section>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
