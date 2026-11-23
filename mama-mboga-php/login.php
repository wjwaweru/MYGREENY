<?php
/**
 * User Login Handler (Tier 2 Authentication & PHP Sessions)
 * Verifies user credentials submitted via HTTP POST against MySQL `users`
 * using password_verify() and regenerates the PHP session ID.
 */

declare(strict_types=1);

require_once __DIR__ . '/config/database.php';
$pageTitle = 'Customer Login';
require_once __DIR__ . '/includes/header.php';

if (isset($_SESSION['user_id'])) {
    header('Location: dashboard.php');
    exit;
}

$errors = [];
$email  = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $submittedToken = $_POST['csrf_token'] ?? '';
    if (!hash_equals($_SESSION['csrf_token'] ?? '', $submittedToken)) {
        $errors[] = 'Security token mismatch. Please refresh and try again.';
    }

    $email    = strtolower(trim($_POST['email'] ?? ''));
    $password = $_POST['password'] ?? '';

    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
        $errors[] = 'Both a valid email address and password are required.';
    }

    if (empty($errors)) {
        $userStmt = $pdo->prepare(
            'SELECT id, full_name, email, neighborhood, password_hash
             FROM users
             WHERE email = :email
             LIMIT 1'
        );
        $userStmt->execute([':email' => $email]);
        $userRecord = $userStmt->fetch();

        if ($userRecord && password_verify($password, $userRecord['password_hash'])) {
            session_regenerate_id(true);
            $_SESSION['user_id']           = (int) $userRecord['id'];
            $_SESSION['user_name']         = $userRecord['full_name'];
            $_SESSION['user_email']        = $userRecord['email'];
            $_SESSION['user_neighborhood'] = $userRecord['neighborhood'];

            header('Location: dashboard.php');
            exit;
        }

        $errors[] = 'Invalid email address or password.';
    }
}

$csrfToken = getCsrfToken();
?>

<section class="container auth-section">
  <div class="auth-card">
    <p class="eyebrow">PHP Session Authentication · HTTP POST</p>
    <h1 class="section-title">Sign In to Mama Mboga Digital</h1>
    <p class="section-subtitle">
      Enter your registered credentials to initiate an authenticated PHP session.
    </p>

    <?php if (!empty($errors)): ?>
      <div class="alert-error" role="alert">
        <ul>
          <?php foreach ($errors as $err): ?>
            <li><?= e($err) ?></li>
          <?php endforeach; ?>
        </ul>
      </div>
    <?php endif; ?>

    <form id="loginForm" method="POST" action="login.php" novalidate class="auth-form">
      <input type="hidden" name="csrf_token" value="<?= e($csrfToken) ?>">

      <div class="form-group">
        <label for="login_email">Email Address</label>
        <input type="email" id="login_email" name="email" value="<?= e($email) ?>" placeholder="amina@example.co.ke" required>
        <span class="field-error" id="error_login_email"></span>
      </div>

      <div class="form-group">
        <label for="login_password">Password</label>
        <input type="password" id="login_password" name="password" placeholder="••••••••" required>
        <span class="field-error" id="error_login_password"></span>
      </div>

      <button type="submit" class="btn-primary btn-full">Sign In</button>
    </form>

    <p class="auth-switch">
      New to Mama Mboga Digital? <a href="register.php">Create a customer account</a>
    </p>
  </div>
</section>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
