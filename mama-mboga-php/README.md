# Mama Mboga Digital — PHP & MySQL N-Tier Web Prototype (CIT 3301)

## Architecture Overview
- **Tier 1 (Presentation)**: `index.php`, `catalog.php`, `register.php`, `login.php`, `dashboard.php`, `assets/css/styles.css`, and `assets/js/validation.js`
- **Tier 2 (Business Logic & Sessions)**: Secure PHP `POST` form handlers, CSRF token verification, `password_hash()` / `password_verify()`, and `$_SESSION` management
- **Tier 3 (Data Integration)**: `config/database.php` (PDO MySQL connection) and `database/mama_mboga.sql` (`users` and `products` tables)

## Quick Local Setup (XAMPP / WAMP / MAMP)
1. Copy this `mama-mboga-php` folder into your web server root (e.g. `C:\xampp\htdocs\mama-mboga-php`).
2. Start **Apache** and **MySQL** in the XAMPP Control Panel.
3. Open `http://localhost/phpmyadmin`, click **Import**, and upload `database/mama_mboga.sql`.
4. Open `http://localhost/mama-mboga-php/` in your browser.
5. Test registering a new user on `register.php` (validates empty fields in JavaScript, transmits via `POST`, hashes password in PHP, and runs `INSERT INTO users`) and verify the dynamic product catalog on `catalog.php` (`SELECT * FROM products`).
