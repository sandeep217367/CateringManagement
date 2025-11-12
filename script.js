// Catering Management System JavaScript

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize Application
function initializeApp() {
    setupMobileMenu();
    setupSmoothScrolling();
    setupFormValidation();
    setupBookingSystem();
    setupAnimations();
    setupPriceCalculation();
    updateAdminNav();
    updateUserNav();
}

// Show/hide admin links depending on admin login state
function updateAdminNav() {
    const admin = JSON.parse(localStorage.getItem('currentAdmin') || 'null');
    // Elements marked with .nav-admin-login should show only when not logged in
    document.querySelectorAll('.nav-admin-login').forEach(el => {
        el.style.display = admin ? 'none' : '';
    });
    // Elements marked with .nav-admin should show only when logged in
    document.querySelectorAll('.nav-admin').forEach(el => {
        el.style.display = admin ? '' : 'none';
    });
}

// Show/hide user-specific links depending on user login state
function updateUserNav() {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    document.querySelectorAll('.nav-guest').forEach(el => {
        el.style.display = user ? 'none' : '';
    });
    document.querySelectorAll('.nav-user').forEach(el => {
        el.style.display = user ? '' : 'none';
    });

    // Wire logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e)=>{
            e.preventDefault();
            localStorage.removeItem('currentUser');
            updateUserNav();
            showAlert('Logged out', 'info');
            window.location.href = 'index.html';
        });
    }
}

// Mobile Menu Toggle
function setupMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close mobile menu when clicking on a link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', function() {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
}

// Smooth Scrolling for Navigation Links
function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Form Validation
function setupFormValidation() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            if (!validateForm(this)) {
                e.preventDefault();
            }
        });

        // Real-time validation
        const inputs = form.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                validateField(this);
            });
            
            input.addEventListener('input', function() {
                clearFieldError(this);
            });
        });
    });
}

// Validate Individual Form
function validateForm(form) {
    let isValid = true;
    const inputs = form.querySelectorAll('input[required], textarea[required], select[required]');
    
    inputs.forEach(input => {
        if (!validateField(input)) {
            isValid = false;
        }
    });
    
    return isValid;
}

// Validate Individual Field
function validateField(field) {
    const value = field.value.trim();
    const fieldName = field.name || field.id;
    let isValid = true;
    let errorMessage = '';

    // Clear previous errors
    clearFieldError(field);

    // Required field validation
    if (field.hasAttribute('required') && !value) {
        errorMessage = `${getFieldLabel(fieldName)} is required`;
        isValid = false;
    }
    // Email validation
    else if (field.type === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            errorMessage = 'Please enter a valid email address';
            isValid = false;
        }
    }
    // Phone validation
    else if (field.type === 'tel' && value) {
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        if (!phoneRegex.test(value.replace(/\s/g, ''))) {
            errorMessage = 'Please enter a valid phone number';
            isValid = false;
        }
    }
    // Password validation
    else if (field.type === 'password' && value) {
        if (value.length < 6) {
            errorMessage = 'Password must be at least 6 characters long';
            isValid = false;
        }
    }
    // Number validation
    else if (field.type === 'number' && value) {
        const num = parseFloat(value);
        if (isNaN(num) || num < 0) {
            errorMessage = 'Please enter a valid positive number';
            isValid = false;
        }
    }
    // Date validation
    else if (field.type === 'date' && value) {
        const selectedDate = new Date(value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (selectedDate < today) {
            errorMessage = 'Please select a future date';
            isValid = false;
        }
    }

    // Display error if validation failed
    if (!isValid) {
        showFieldError(field, errorMessage);
    }

    return isValid;
}

// Show Field Error
function showFieldError(field, message) {
    const formGroup = field.closest('.form-group');
    if (formGroup) {
        let errorElement = formGroup.querySelector('.error');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'error';
            formGroup.appendChild(errorElement);
        }
        errorElement.textContent = message;
        field.style.borderColor = '#e74c3c';
    }
}

// Clear Field Error
function clearFieldError(field) {
    const formGroup = field.closest('.form-group');
    if (formGroup) {
        const errorElement = formGroup.querySelector('.error');
        if (errorElement) {
            errorElement.remove();
        }
        field.style.borderColor = '#e1e8ed';
    }
}

// Get Field Label
function getFieldLabel(fieldName) {
    const labels = {
        'name': 'Name',
        'email': 'Email',
        'password': 'Password',
        'phone': 'Phone',
        'message': 'Message',
        'event_type': 'Event Type',
        'guests': 'Number of Guests',
        'event_date': 'Event Date',
        'event_time': 'Event Time',
        'venue': 'Venue',
        'username': 'Username'
    };
    return labels[fieldName] || fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
}

// Booking System
function setupBookingSystem() {
    const bookingSteps = document.querySelectorAll('.booking-step');
    const nextButtons = document.querySelectorAll('.btn-next');
    const prevButtons = document.querySelectorAll('.btn-prev');
    
    if (bookingSteps.length === 0) return;

    let currentStep = 0;

    // Next Step
    nextButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            if (validateCurrentStep(currentStep)) {
                if (currentStep < bookingSteps.length - 1) {
                    currentStep++;
                    showStep(currentStep);
                }
            }
        });
    });

    // Previous Step
    prevButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            if (currentStep > 0) {
                currentStep--;
                showStep(currentStep);
            }
        });
    });

    // Show specific step
    function showStep(step) {
        bookingSteps.forEach((stepElement, index) => {
            stepElement.classList.toggle('active', index === step);
        });
        
        // Update progress indicator if exists
        updateProgressIndicator(step);
    }

    // Update Progress Indicator
    function updateProgressIndicator(step) {
        const progressBar = document.querySelector('.progress-bar');
        if (progressBar) {
            const progress = ((step + 1) / bookingSteps.length) * 100;
            progressBar.style.width = progress + '%';
        }
    }

    // Validate Current Step
    function validateCurrentStep(step) {
        const currentStepElement = bookingSteps[step];
        if (!currentStepElement) return true;

        const requiredFields = currentStepElement.querySelectorAll('input[required], select[required], textarea[required]');
        let isValid = true;

        requiredFields.forEach(field => {
            if (!validateField(field)) {
                isValid = false;
            }
        });

        return isValid;
    }

    // Initialize first step
    showStep(0);
}

// Price Calculation
function setupPriceCalculation() {
    const menuItems = document.querySelectorAll('.menu-item');
    
    menuItems.forEach(item => {
        // Click card to add one to quantity (do not toggle on/off)
        item.addEventListener('click', function(e) {
            // If click originated inside the quantity controls, ignore here
            if (e.target.closest('.quantity-selector')) return;
            const qtyInput = this.querySelector('.quantity-selector input');
            if (!qtyInput) return;
            const current = parseInt(qtyInput.value) || 0;
            const next = current + 1;
            qtyInput.value = next;
            // ensure selected visual state for quantity > 0
            if (next > 0) this.classList.add('selected');
            updatePriceCalculation();
        });

        // Quantity controls
        const quantityControls = item.querySelectorAll('.quantity-selector button');
        const quantityInput = item.querySelector('.quantity-selector input');
        
        if (quantityControls.length > 0 && quantityInput) {
            // Prevent clicks on quantity controls/input from toggling the parent item selection
            const stopProp = (e) => { e.stopPropagation && e.stopPropagation(); };

            // Increase quantity
            quantityControls[1]?.addEventListener('click', function(e) {
                stopProp(e);
                const currentValue = parseInt(quantityInput.value) || 0;
                const next = currentValue + 1;
                quantityInput.value = next;
                // auto-select if qty > 0
                if (next > 0 && !item.classList.contains('selected')) item.classList.add('selected');
                updatePriceCalculation();
            });

            // Decrease quantity
            quantityControls[0]?.addEventListener('click', function(e) {
                stopProp(e);
                const currentValue = parseInt(quantityInput.value) || 0;
                if (currentValue > 0) {
                    const next = currentValue - 1;
                    quantityInput.value = next;
                    // unselect if qty drops to 0
                    if (next === 0 && item.classList.contains('selected')) item.classList.remove('selected');
                    updatePriceCalculation();
                }
            });

            // Direct input change
            quantityInput.addEventListener('input', function(e) {
                stopProp(e);
                let v = parseInt(quantityInput.value) || 0;
                if (v < 0) v = 0;
                quantityInput.value = v;
                if (v > 0 && !item.classList.contains('selected')) item.classList.add('selected');
                if (v === 0 && item.classList.contains('selected')) item.classList.remove('selected');
                updatePriceCalculation();
            });

            // Prevent clicks/focus on the input from toggling the parent selection
            quantityInput.addEventListener('click', stopProp);
            quantityInput.addEventListener('mousedown', stopProp);
        }
    });
}

// Update Price Calculation
function updatePriceCalculation() {
    const selectedItems = document.querySelectorAll('.menu-item.selected');
    const priceSummary = document.querySelector('.price-summary');
    
    if (!priceSummary) return;

    let totalPrice = 0;
    const priceItems = [];

    selectedItems.forEach(item => {
        const name = item.querySelector('h4')?.textContent || '';
        const priceText = item.querySelector('.price')?.textContent || '₹0';
        const price = parseFloat(priceText.replace('₹', '').replace(',', '')) || 0;
        const quantityInput = item.querySelector('.quantity-selector input');
        const quantity = quantityInput ? parseInt(quantityInput.value) || 0 : 0;
        
        const itemTotal = price * quantity;
        totalPrice += itemTotal;
        
        if (quantity > 0) {
            priceItems.push({
                name: name,
                quantity: quantity,
                price: price,
                total: itemTotal
            });
        }
    });

    // Update price display
    updatePriceDisplay(priceItems, totalPrice);
}

// Update Price Display
function updatePriceDisplay(items, total) {
    const priceItemsContainer = document.querySelector('.price-items');
    const totalElement = document.querySelector('.price-total');
    
    if (priceItemsContainer) {
        priceItemsContainer.innerHTML = '';
        
        items.forEach(item => {
            const priceItemElement = document.createElement('div');
            priceItemElement.className = 'price-item';
            priceItemElement.innerHTML = `
                <span>${item.name} (${item.quantity}x)</span>
                <span>₹${item.total.toFixed(2)}</span>
            `;
            priceItemsContainer.appendChild(priceItemElement);
        });
    }

    if (totalElement) {
        totalElement.innerHTML = `
            <span>Total</span>
            <span>₹${total.toFixed(2)}</span>
        `;
    }

    // Update hidden total input for form submission
    const totalInput = document.querySelector('input[name="total_cost"]');
    if (totalInput) {
        totalInput.value = total.toFixed(2);
    }
}

// Animations
function setupAnimations() {
    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, observerOptions);

    // Observe elements for animation
    const animateElements = document.querySelectorAll('.service-card, .category, .feature, .menu-item');
    animateElements.forEach(element => {
        observer.observe(element);
    });
}

// Utility Functions
function showAlert(message, type = 'info') {
    const alertContainer = document.querySelector('.alert-container') || createAlertContainer();
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    alertContainer.appendChild(alert);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        alert.remove();
    }, 5000);
    
    // Add click to dismiss
    alert.addEventListener('click', () => {
        alert.remove();
    });
}

function createAlertContainer() {
    const container = document.createElement('div');
    container.className = 'alert-container';
    container.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        max-width: 400px;
    `;
    document.body.appendChild(container);
    return container;
}

// Loading States
function showLoading(element) {
    const spinner = document.createElement('div');
    spinner.className = 'spinner';
    spinner.id = 'loading-spinner';
    element.appendChild(spinner);
    element.style.opacity = '0.6';
    element.style.pointerEvents = 'none';
}

function hideLoading(element) {
    const spinner = element.querySelector('#loading-spinner');
    if (spinner) {
        spinner.remove();
    }
    element.style.opacity = '1';
    element.style.pointerEvents = 'auto';
}

// AJAX Helper Functions
function makeRequest(url, method = 'GET', data = null) {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open(method, url, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        
        xhr.onreadystatechange = function() {
            if (xhr.readyState === 4) {
                if (xhr.status === 200) {
                    try {
                        const response = JSON.parse(xhr.responseText);
                        resolve(response);
                    } catch (e) {
                        resolve(xhr.responseText);
                    }
                } else {
                    reject(new Error(`Request failed with status ${xhr.status}`));
                }
            }
        };
        
        xhr.onerror = function() {
            reject(new Error('Network error'));
        };
        
        if (data) {
            xhr.send(JSON.stringify(data));
        } else {
            xhr.send();
        }
    });
}

// Form Submission with AJAX
function submitFormWithAjax(form, successCallback = null, errorCallback = null) {
    const formData = new FormData(form);
    const submitButton = form.querySelector('button[type="submit"]');
    
    if (submitButton) {
        showLoading(submitButton);
        submitButton.disabled = true;
    }
    
    fetch(form.action || window.location.href, {
        method: form.method || 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (submitButton) {
            hideLoading(submitButton);
            submitButton.disabled = false;
        }
        
        if (data.success) {
            showAlert(data.message || 'Operation completed successfully!', 'success');
            if (successCallback) successCallback(data);
        } else {
            showAlert(data.message || 'An error occurred. Please try again.', 'error');
            if (errorCallback) errorCallback(data);
        }
    })
    .catch(error => {
        if (submitButton) {
            hideLoading(submitButton);
            submitButton.disabled = false;
        }
        
        console.error('Error:', error);
        showAlert('Network error. Please check your connection and try again.', 'error');
        if (errorCallback) errorCallback(error);
    });
}

// Date and Time Utilities
function formatDate(date) {
    return new Date(date).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function formatTime(time) {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
}

function isDateInPast(date) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(date) < today;
}

// Export functions for global use
window.CateringApp = {
    showAlert,
    showLoading,
    hideLoading,
    makeRequest,
    submitFormWithAjax,
    formatDate,
    formatTime,
    isDateInPast,
    validateForm,
    validateField
};

