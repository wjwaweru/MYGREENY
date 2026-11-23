<?php
/**
 * User Registration Handler (Tier 2 Logic + Tier 3 MySQL INSERT)
 *
 * - Client-side validation runs in assets/js/validation.js (blocks blank forms).
 * - Server transmits data strictly via HTTP POST with CSRF token verification.
 * - Passwords are hashed using PHP password_hash() before MySQL INSERT.
 * - Initializes authenticated PHP $_SESSION upon successful registration.
 */

declare(strict_types=1);

require_once __DIR__ . '/config/database.php';
$pageTitle = 'Register Account';
require_once __DIR__ . '/includes/header.php';

$errors = [];
$fullName     = '';
$email        = '';
$phone        = '';
$neighborhood = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $submittedToken = $_POST['csrf_token'] ?? '';
    if (!hash_equals($_SESSION['csrf_token'] ?? '', $submittedToken)) {
        $errors[] = 'Security token mismatch. Please refresh and try again.';
    }

    $fullName     = trim($_POST['full_name'] ?? '');
    $email        = strtolower(trim($_POST['email'] ?? ''));
    $phone        = preg_replace('/\s+/', '', $_POST['phone'] ?? '');
    $neighborhood = trim($_POST['neighborhood'] ?? '');
    $password     = $_POST['password'] ?? '';
    $confirmPass  = $_POST['confirm_password'] ?? '';

    // Server-side validation mirrors client-side JS rules
    if (strlen($fullName) < 2) {
        $errors[] = 'Full name must be at least 2 characters.';
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Please enter a valid email address.';
    }
    if (!preg_match('/^(?:\+?254|0)(?:7|1)\d{8}$/', $phone)) {
        $errors[] = 'Please enter a valid Kenyan mobile number (e.g. 0712345678).';
    }
    if (strlen($neighborhood) < 2) {
        $errors[] = 'Please enter your delivery neighborhood or estate.';
    }
    if (strlen($password) < 8) {
        $errors[] = 'Password must be at least 8 characters long.';
    }
    if ($password !== $confirmPass) {
        $errors[] = 'Password confirmation does not match.';
    }

    if (empty($errors)) {
        // Check whether email is already registered
        $checkStmt = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
        $checkStmt->execute([':email' => $email]);

        if ($checkStmt->fetch()) {
            $errors[] = 'An account with this email address already exists.';
        } else {
            // Hash password using bcrypt/Argon2 and INSERT into MySQL `users` table
            $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

            $insertStmt = $pdo->prepare(
                'INSERT INTO users (full_name, email, phone, neighborhood, password_hash)
                 VALUES (:full_name, :email, :phone, :neighborhood, :password_hash)'
            );
            $insertStmt->execute([
                ':full_name'     => $fullName,
                ':email'         => $email,
                ':phone'         => $phone,
                ':neighborhood'  => $neighborhood,
                ':password_hash' => $hashedPassword,
            ]);

            // Start authenticated PHP session safely
            session_regenerate_id(true);
            $_SESSION['user_id']           = (int) $pdo->lastInsertId();
            $_SESSION['user_name']         = $fullName;
            $_SESSION['user_email']        = $email;
            $_SESSION['user_neighborhood'] = $neighborhood;

            header('Location: dashboard.php?registered=1');
            exit;
        }
    }
}

$csrfToken = getCsrfToken();
?>

<section class="container auth-section">
  <div class="auth-card">
    <p class="eyebrow">Customer Registration · HTTP POST</p>
    <h1 class="section-title">Create Your Mama Mboga Account</h1>
    <p class="section-subtitle">
      All fields are validated in JavaScript before submission and inserted securely into the
      MySQL <code>users</code> table using prepared statements.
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

    <form id="registerForm" method="POST" action="register.php" novalidate class="auth-form">
      <input type="hidden" name="csrf_token" value="<?= e($csrfToken) ?>">

      <div class="form-group">
        <label for="full_name">Full Name</label>
        <input type="text" id="full_name" name="full_name" value="<?= e($fullName) ?>" placeholder="e.g. Amina Wanjiku" required>
        <span class="field-error" id="error_full_name"></span>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="email">Email Address</label>
          <input type="email" id="email" name="email" value="<?= e($email) ?>" placeholder="amina@example.co.ke" required>
          <span class="field-error" id="error_email"></span>
        </div>

        <div class="form-group">
          <label for="phone">Mobile Number</label>
          <input type="tel" id="phone" name="phone" value="<?= e($phone) ?>" placeholder="0712345678" required>
          <span class="field-error" id="error_phone"></span>
        </div>
      </div>

      <div class="form-group">
        <label for="neighborhood">Delivery Estate / Neighborhood</label>
        <input type="text" id="neighborhood" name="neighborhood" value="<?= e($neighborhood) ?>" placeholder="Kilimani, Argwings Kodhek Rd" required>
        <span class="field-error" id="error_neighborhood"></span>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="password">Password (min 8 chars)</label>
          <input type="password" id="password" name="password" placeholder="••••••••" required>
          <span class="field-error" id="error_password"></span>
        </div>

        <div class="form-group">
          <label for="confirm_password">Confirm Password</label>
          <input type="password" id="confirm_password" name="confirm_password" placeholder="••••••••" required>
          <span class="field-error" id="error_confirm_password"></span>
        </div>
      </div>

      <button type="submit" class="btn-primary btn-full">Register Account</button>
    </form>

    <p class="auth-switch">
      Already registered? <a href="login.php">Sign in to your session</a>
    </p>
  </div>
</section>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
