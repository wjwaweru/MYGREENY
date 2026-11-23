/**
 * Mama Mboga Digital - Client-Side JavaScript Interactions & Validation
 *
 * 1. Product Image Rollovers: Activates provenance/freshness rollover states
 *    on mouse hover, keyboard focus, or touch tap.
 * 2. Client-Side Form Validation: Prevents blank or malformed registration
 *    and login submissions before sending POST requests to PHP.
 */

document.addEventListener('DOMContentLoaded', () => {
  initProductRollovers();
  initCatalogSearch();
  initRegisterValidation();
  initLoginValidation();
});

/**
 * Real-Time Catalog Search by Produce Name or Category
 */
function initCatalogSearch() {
  const searchInput = document.getElementById('catalogSearchInput');
  const productGrid = document.getElementById('catalogProductGrid');
  if (!searchInput || !productGrid) return;

  const cards = Array.from(productGrid.querySelectorAll('.product-card'));
  searchInput.addEventListener('input', () => {
    const query = searchInput.value.trim().toLowerCase();
    cards.forEach((card) => {
      const name = card.getAttribute('data-name') || '';
      const category = card.getAttribute('data-category') || '';
      const matches = !query || name.includes(query) || category.includes(query);
      card.style.display = matches ? '' : 'none';
    });
  });
}

/**
 * Interactive Product Image Rollovers
 */
function initProductRollovers() {
  const cards = document.querySelectorAll('[data-rollover-card]');

  cards.forEach((card) => {
    card.addEventListener('mouseenter', () => {
      card.classList.add('is-rolled-over');
    });

    card.addEventListener('mouseleave', () => {
      card.classList.remove('is-rolled-over');
    });

    card.addEventListener('focusin', () => {
      card.classList.add('is-rolled-over');
    });

    card.addEventListener('focusout', () => {
      card.classList.remove('is-rolled-over');
    });

    // Support tap toggle on touch devices
    card.addEventListener('click', () => {
      card.classList.toggle('is-rolled-over');
    });
  });
}

function setFieldError(inputEl, errorEl, message) {
  if (!inputEl || !errorEl) return;
  errorEl.textContent = message;
  if (message) {
    inputEl.classList.add('input-invalid');
  } else {
    inputEl.classList.remove('input-invalid');
  }
}

/**
 * Client-Side Registration Form Validation
 * Blocks blank submissions, invalid email/phone, and short/mismatched passwords.
 */
function initRegisterValidation() {
  const registerForm = document.getElementById('registerForm');
  if (!registerForm) return;

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const kenyaPhonePattern = /^(?:\+?254|0)(?:7|1)\d{8}$/;

  registerForm.addEventListener('submit', (event) => {
    let isValid = true;

    const fullNameInput     = document.getElementById('full_name');
    const emailInput        = document.getElementById('email');
    const phoneInput        = document.getElementById('phone');
    const neighborhoodInput = document.getElementById('neighborhood');
    const passwordInput     = document.getElementById('password');
    const confirmInput      = document.getElementById('confirm_password');

    const fullName     = fullNameInput.value.trim();
    const email        = emailInput.value.trim();
    const phone        = phoneInput.value.replace(/\s+/g, '');
    const neighborhood = neighborhoodInput.value.trim();
    const password     = passwordInput.value;
    const confirmPass  = confirmInput.value;

    if (fullName.length < 2) {
      setFieldError(fullNameInput, document.getElementById('error_full_name'), 'Full name cannot be blank.');
      isValid = false;
    } else {
      setFieldError(fullNameInput, document.getElementById('error_full_name'), '');
    }

    if (!emailPattern.test(email)) {
      setFieldError(emailInput, document.getElementById('error_email'), 'Enter a valid email address.');
      isValid = false;
    } else {
      setFieldError(emailInput, document.getElementById('error_email'), '');
    }

    if (!kenyaPhonePattern.test(phone)) {
      setFieldError(phoneInput, document.getElementById('error_phone'), 'Enter a valid Kenyan phone (e.g. 0712345678).');
      isValid = false;
    } else {
      setFieldError(phoneInput, document.getElementById('error_phone'), '');
    }

    if (neighborhood.length < 2) {
      setFieldError(neighborhoodInput, document.getElementById('error_neighborhood'), 'Delivery estate cannot be blank.');
      isValid = false;
    } else {
      setFieldError(neighborhoodInput, document.getElementById('error_neighborhood'), '');
    }

    if (password.length < 8) {
      setFieldError(passwordInput, document.getElementById('error_password'), 'Password must be at least 8 characters.');
      isValid = false;
    } else {
      setFieldError(passwordInput, document.getElementById('error_password'), '');
    }

    if (confirmPass !== password || confirmPass === '') {
      setFieldError(confirmInput, document.getElementById('error_confirm_password'), 'Passwords must match.');
      isValid = false;
    } else {
      setFieldError(confirmInput, document.getElementById('error_confirm_password'), '');
    }

    if (!isValid) {
      event.preventDefault();
    }
  });
}

/**
 * Client-Side Login Form Validation
 */
function initLoginValidation() {
  const loginForm = document.getElementById('loginForm');
  if (!loginForm) return;

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  loginForm.addEventListener('submit', (event) => {
    let isValid = true;
    const emailInput    = document.getElementById('login_email');
    const passwordInput = document.getElementById('login_password');

    if (!emailPattern.test(emailInput.value.trim())) {
      setFieldError(emailInput, document.getElementById('error_login_email'), 'Enter a valid email address.');
      isValid = false;
    } else {
      setFieldError(emailInput, document.getElementById('error_login_email'), '');
    }

    if (passwordInput.value.trim() === '') {
      setFieldError(passwordInput, document.getElementById('error_login_password'), 'Password cannot be blank.');
      isValid = false;
    } else {
      setFieldError(passwordInput, document.getElementById('error_login_password'), '');
    }

    if (!isValid) {
      event.preventDefault();
    }
  });
}
