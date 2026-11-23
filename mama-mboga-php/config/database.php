<?php
/**
 * Database Configuration & PDO Connection Layer (Tier 3 - Data Access)
 *
 * Connects securely to MySQL using PHP Data Objects (PDO) with prepared
 * statement emulation disabled to prevent SQL Injection vulnerabilities.
 */

declare(strict_types=1);

// Read credentials from environment variables with standard local XAMPP fallbacks
$dbHost    = getenv('DB_HOST') ?: '127.0.0.1';
$dbName    = getenv('DB_NAME') ?: 'mama_mboga_db';
$dbUser    = getenv('DB_USER') ?: 'root';
$dbPass    = getenv('DB_PASS') ?: '';
$dbCharset = 'utf8mb4';

$dsn = "mysql:host={$dbHost};dbname={$dbName};charset={$dbCharset}";

$pdoOptions = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $dbUser, $dbPass, $pdoOptions);
} catch (PDOException $exception) {
    // Log detailed error internally and show a clean, non-sensitive message to users
    error_log('MySQL Connection Failed: ' . $exception->getMessage());
    http_response_code(500);
    exit('Database connection unavailable. Please verify MySQL is running and mama_mboga_db is imported.');
}

/**
 * Helper to escape HTML output safely against Cross-Site Scripting (XSS).
 */
function e(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/**
 * Generate or retrieve a per-session CSRF token for POST forms.
 */
function getCsrfToken(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}
