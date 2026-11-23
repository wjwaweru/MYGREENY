<?php
/**
 * Shared Presentation Header & Session Navigation
 * Starts PHP session cleanly and renders responsive top navigation bar.
 */

if (session_status() === PHP_SESSION_NONE) {
    session_start([
        'cookie_httponly' => true,
        'cookie_samesite' => 'Lax',
    ]);
}

$currentPage = basename($_SERVER['PHP_SELF']);
$isLoggedIn  = isset($_SESSION['user_id']);
$userName    = $_SESSION['user_name'] ?? '';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= isset($pageTitle) ? e($pageTitle) . ' — ' : '' ?>Mama Mboga Digital</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="assets/css/styles.css">
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a href="index.php" class="brand-wordmark">Mama Mboga Digital</a>

      <nav class="main-nav" aria-label="Primary navigation">
        <a href="index.php" class="nav-link <?= $currentPage === 'index.php' ? 'active' : '' ?>">Home</a>
        <a href="catalog.php" class="nav-link <?= $currentPage === 'catalog.php' ? 'active' : '' ?>">Product Catalog</a>
        <?php if ($isLoggedIn): ?>
          <a href="dashboard.php" class="nav-link <?= $currentPage === 'dashboard.php' ? 'active' : '' ?>">My Account</a>
          <a href="logout.php" class="nav-cta">Sign Out (<?= e(explode(' ', $userName)[0]) ?>)</a>
        <?php else: ?>
          <a href="login.php" class="nav-link <?= $currentPage === 'login.php' ? 'active' : '' ?>">Login</a>
          <a href="register.php" class="nav-cta">Register</a>
        <?php endif; ?>
      </nav>
    </div>
  </header>
  <main class="site-main">
