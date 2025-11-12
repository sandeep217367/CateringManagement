// app.js - Simulate backend using localStorage for static site

const App = {
    init() {
        this.loadSampleMenu();
        this.setupForms();
        this.setupAdminLogin();
        this.renderMenu();
        this.renderBookings();
    },

    // Sample menu data
    loadSampleMenu() {
        if (!localStorage.getItem('menu')) {
            const sample = [
                { id: 1, category: 'Vegetarian', item_name: 'Paneer Butter Masala', price: 450, description: 'Creamy tomato and paneer curry', is_available: true },
                { id: 2, category: 'Non-Vegetarian', item_name: 'Chicken Biryani', price: 350, description: 'Spiced rice with tender chicken', is_available: true },
                { id: 3, category: 'Dessert', item_name: 'Gulab Jamun', price: 80, description: 'Sweet milk dumplings', is_available: true },
                { id: 4, category: 'Seafood', item_name: 'Fish Curry', price: 400, description: 'Tangy coastal curry', is_available: true },
                { id: 5, category: 'Beverage', item_name: 'Mango Lassi', price: 120, description: 'Sweet mango yogurt drink', is_available: true }
            ];
            localStorage.setItem('menu', JSON.stringify(sample));
        }
    },

    // Normalize category strings to canonical names
    normalizeCategory(c) {
        if (!c) return 'Uncategorized';
        const s = c.toString().toLowerCase().trim();
        if (['veg','vegetarian'].some(x => s === x || s.includes(x))) return 'Vegetarian';
        if (['non-veg','non veg','non-vegetarian','non vegetarian','nonvegetarian'].some(x => s === x || s.includes(x))) return 'Non-Vegetarian';
        if (s.includes('dessert')) return 'Dessert';
        if (s.includes('beverage') || s.includes('drink')) return 'Beverage';
        if (s.includes('seafood')) return 'Seafood';
        return c.toString();
    },

    updateBookingSummary() {
        // Update event details in summary
        const eventType = document.getElementById('event_type');
        const guests = document.getElementById('guests');
        const eventDate = document.getElementById('event_date');
        const eventTime = document.getElementById('event_time');
        const venue = document.getElementById('venue');

        if (eventType) document.getElementById('summary_event_type').textContent = eventType.options[eventType.selectedIndex]?.text || '-';
        if (guests) document.getElementById('summary_guests').textContent = guests.value || '-';
        if (venue) document.getElementById('summary_venue').textContent = venue.value || '-';

        // Format date and time
        let dateTimeStr = '-';
        if (eventDate?.value && eventTime?.value) {
            const date = new Date(eventDate.value + 'T' + eventTime.value);
            dateTimeStr = date.toLocaleString('en-IN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        }
        document.getElementById('summary_datetime').textContent = dateTimeStr;

        // Update selected items
        const summaryItems = document.getElementById('summary_items');
        if (!summaryItems) return;

        summaryItems.innerHTML = '';
        let total = 0;

        const selectedItems = document.querySelectorAll('.menu-item.selected');
        selectedItems.forEach(item => {
            const name = item.querySelector('h4').textContent;
            const priceText = item.querySelector('.price').textContent;
            const price = parseFloat(priceText.replace('₹', '').replace(',', '')) || 0;
            const qty = parseInt(item.querySelector('.quantity-selector input').value) || 0;
            
            if (qty > 0) {
                const itemTotal = price * qty;
                total += itemTotal;

                const div = document.createElement('div');
                div.className = 'item';
                div.innerHTML = `
                    <span><span class="qty">${qty}x</span> ${name}</span>
                    <span class="price">₹${itemTotal.toFixed(2)}</span>
                `;
                summaryItems.appendChild(div);
            }
        });

        // Update total
        document.getElementById('summary_total').textContent = `₹${total.toFixed(2)}`;
        document.querySelector('input[name="total_cost"]').value = total;
    },

    setupForms() {
        // Wire up form fields to update summary
        document.querySelectorAll('#bookingForm input, #bookingForm select').forEach(el => {
            el.addEventListener('change', () => this.updateBookingSummary());
        });

        // Setup mutation observer for menu selections
        const menuGrid = document.getElementById('menuGrid');
        if (menuGrid) {
            const observer = new MutationObserver(() => this.updateBookingSummary());
            observer.observe(menuGrid, {
                subtree: true,
                attributes: true,
                attributeFilter: ['class', 'value']
            });
        }

        // Contact form
        const contactForm = document.getElementById('contactForm');
        if (contactForm) {
            contactForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const data = Object.fromEntries(new FormData(contactForm));
                const inquiries = JSON.parse(localStorage.getItem('inquiries') || '[]');
                inquiries.push({ ...data, id: Date.now() });
                localStorage.setItem('inquiries', JSON.stringify(inquiries));
                showAlert('Inquiry submitted. We will contact you shortly!', 'success');
                contactForm.reset();
            });
        }

        // Register form
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const data = Object.fromEntries(new FormData(registerForm));
                if (data.password !== data.confirm_password) {
                    showAlert('Passwords do not match', 'error');
                    return;
                }
                const users = JSON.parse(localStorage.getItem('users') || '[]');
                if (users.find(u => u.email === data.email)) {
                    showAlert('Email already registered', 'error');
                    return;
                }
                users.push({ id: Date.now(), name: data.name, email: data.email, phone: data.phone, password: data.password });
                localStorage.setItem('users', JSON.stringify(users));
                showAlert('Registration successful! You can now login.', 'success');
                registerForm.reset();
                setTimeout(() => window.location.href = 'login.html', 800);
            });
        }

        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const data = Object.fromEntries(new FormData(loginForm));
                const users = JSON.parse(localStorage.getItem('users') || '[]');
                const user = users.find(u => u.email === data.email && u.password === data.password);
                if (!user) {
                    showAlert('Invalid credentials', 'error');
                    return;
                }
                if (user.blocked) {
                    showAlert('Your account has been blocked. Contact admin.', 'error');
                    return;
                }
                localStorage.setItem('currentUser', JSON.stringify({ id: user.id, name: user.name, email: user.email }));
                showAlert('Login successful', 'success');
                // Respect ?next= redirect parameter if present
                const params = new URLSearchParams(window.location.search);
                const next = params.get('next');
                setTimeout(() => window.location.href = (next ? next : 'index.html'), 600);
            });
        }

        // Booking form
        const bookingForm = document.getElementById('bookingForm');
        if (bookingForm) {
            bookingForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const data = Object.fromEntries(new FormData(bookingForm));
                const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
                if (!currentUser) {
                    showAlert('Please login to make a booking', 'error');
                    setTimeout(() => window.location.href = 'login.html', 600);
                    return;
                }

                const selectedItems = Array.from(document.querySelectorAll('.menu-item.selected')).map(item => {
                    const id = parseInt(item.dataset.id);
                    const qty = parseInt(item.querySelector('.quantity-selector input').value) || 1;
                    return { id, qty };
                });

                if (selectedItems.length === 0) {
                    showAlert('Please select at least one menu item', 'error');
                    return;
                }

                const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
                const booking = {
                    id: Date.now(),
                    user_id: currentUser.id,
                    user_name: currentUser.name,
                    event_type: data.event_type,
                    guests: data.guests,
                    event_date: data.event_date,
                    event_time: data.event_time,
                    venue: data.venue,
                    items: selectedItems,
                    total_cost: parseFloat(data.total_cost) || 0,
                    status: 'Pending',
                    created_at: new Date().toISOString()
                };
                bookings.push(booking);
                localStorage.setItem('bookings', JSON.stringify(bookings));
                showAlert('Booking created successfully', 'success');
                window.location.href = 'view_booking.html';
            });
        }
    },

    // Simple auth helpers
    isLoggedIn() {
        return !!localStorage.getItem('currentUser');
    },

    getCurrentUser() {
        return JSON.parse(localStorage.getItem('currentUser') || 'null');
    },

    // Admin simple login (credentials stored client-side for demo)
    setupAdminLogin() {
        const adminForm = document.getElementById('adminLoginForm');
        if (!adminForm) return;
        adminForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(adminForm));
            // Default demo admin
            const adminUser = { username: 'admin', password: 'admin123', name: 'Administrator' };
            if (data.username === adminUser.username && data.password === adminUser.password) {
                localStorage.setItem('currentAdmin', JSON.stringify({ username: adminUser.username, name: adminUser.name }));
                showAlert('Admin login successful', 'success');
                setTimeout(() => window.location.href = 'admin_dashboard.html', 500);
            } else {
                showAlert('Invalid admin credentials', 'error');
            }
        });
    },

    renderMenu() {
        const menu = JSON.parse(localStorage.getItem('menu') || '[]');
        const menuGrid = document.getElementById('menuGrid');
        if (!menuGrid) return;
        menuGrid.innerHTML = '';
        menu.forEach(m => {
            const div = document.createElement('div');
            div.className = 'menu-item';
            div.dataset.id = m.id;
            // expose category for filtering (normalize a few common values)
            div.dataset.category = (m.category || '').toString();
            div.innerHTML = `
                <h4>${m.item_name}</h4>
                <div class="price">₹${m.price}</div>
                <div class="description">${m.description}</div>
                <div class="quantity-selector"><button type="button">-</button><input type="number" value="0" min="0"><button type="button">+</button></div>
            `;
            menuGrid.appendChild(div);
        });

        // Re-init price calculation handlers
        setupPriceCalculation();
    },

    // Setup category nav on booking page to filter menu items
    setupMenuCategories() {
        const nav = document.getElementById('menuCategoryNav');
        if (!nav) return;
        nav.addEventListener('click', (e) => {
            const btn = e.target.closest('.cat-btn');
            if (!btn) return;
            nav.querySelectorAll('.cat-btn').forEach(b=>b.classList.remove('active'));
            btn.classList.add('active');
            const cat = btn.dataset.cat;
            this.filterMenuByCategory(cat);
        });
    },

    filterMenuByCategory(cat) {
        const grid = document.getElementById('menuGrid');
        if (!grid) return;
        const items = Array.from(grid.querySelectorAll('.menu-item'));
        items.forEach(it => {
            const itemCat = (it.dataset.category || '').toLowerCase();
            if (!cat || cat === 'all') {
                it.style.display = '';
            } else {
                const wanted = cat.toString().toLowerCase();
                // Some categories may be shortened or synonyms, so match substrings
                if (itemCat.includes(wanted.toLowerCase()) || wanted.includes(itemCat)) {
                    it.style.display = '';
                } else {
                    it.style.display = 'none';
                }
            }
        });
    },

    // Admin: setup manage menu form
    setupAdminMenu() {
        const menuForm = document.getElementById('menuForm');
        if (!menuForm) return;
        menuForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(menuForm));
            const menu = JSON.parse(localStorage.getItem('menu') || '[]');
            const nextId = this._nextMenuId(menu);
            // normalize category to canonical names using shared helper

            const item = {
                id: nextId,
                item_name: data.item_name,
                category: this.normalizeCategory(data.category),
                price: parseFloat(data.price) || 0,
                description: data.description || '',
                is_available: !!data.is_available
            };
            menu.push(item);
            localStorage.setItem('menu', JSON.stringify(menu));
            showAlert('Menu item added', 'success');
            menuForm.reset();
            // Re-render admin list and public menu
            this.renderAdminMenu();
            this.renderMenu();
            // Show the "All" view so the admin sees the newly added item immediately,
            // and then scroll to the new item
            try {
                this.filterAdminMenuByCategory('all');
                // small timeout to allow render then scroll
                setTimeout(()=>{
                    this.scrollToMenuItem(item.id);
                }, 120);
            } catch(e){ console.warn('post-add actions failed', e); }
        });
    },

    renderAdminMenu() {
        const container = document.getElementById('menuAdminList');
        if (!container) return;
        const menu = JSON.parse(localStorage.getItem('menu') || '[]');
        container.innerHTML = '';
        if (menu.length === 0) {
            container.innerHTML = '<div class="alert alert-info">No menu items.</div>';
            return;
        }
    // Ensure categories are canonical and group items by category
    menu.forEach(m => { m.category = this.normalizeCategory(m.category); });
    // Persist normalized categories so other pages/readers see canonical names
    try { localStorage.setItem('menu', JSON.stringify(menu)); } catch (e) { console.warn('failed to persist normalized menu', e); }
        const categories = {};
        menu.forEach(m => {
            const key = (m.category || 'Uncategorized').toString();
            if (!categories[key]) categories[key] = [];
            categories[key].push(m);
        });

        // Rebuild the admin category nav so newly added categories appear
        try {
            const nav = document.getElementById('adminMenuCategoryNav');
                if (nav) {
                // Preserve original spacing by recreating buttons
                nav.innerHTML = '';
                const allBtn = document.createElement('button');
                allBtn.className = 'cat-btn active';
                allBtn.dataset.cat = 'all';
                allBtn.textContent = 'All';
                allBtn.style.padding = '8px 12px';
                allBtn.style.borderRadius = '8px';
                allBtn.style.border = '1px solid #eee';
                allBtn.style.background = '#ef4444';
                allBtn.style.color = '#fff';
                allBtn.type = 'button';
                nav.appendChild(allBtn);

                Object.keys(categories).forEach(cat => {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'cat-btn';
                    btn.dataset.cat = cat;
                    btn.textContent = cat;
                    btn.style.padding = '8px 12px';
                    btn.style.borderRadius = '8px';
                    btn.style.border = '1px solid transparent';
                    nav.appendChild(btn);
                });
            }
        } catch (e) { console.warn('failed to rebuild admin category nav', e); }

        // Helper to create a category section (header + cards + table)
        Object.keys(categories).forEach(cat => {
            const section = document.createElement('section');
            section.className = 'admin-menu-section';
            section.dataset.category = cat;
            section.style.marginBottom = '18px';
            section.innerHTML = `<h3 style="margin:0 0 8px;color:#dc2626">${cat}</h3>`;

            // Cards grid for this category
            const cardGrid = document.createElement('div');
            cardGrid.className = 'menu-cards';
            categories[cat].forEach(m => {
                const card = document.createElement('div');
                card.className = 'menu-card';
                card.dataset.id = m.id;
                card.dataset.category = m.category || '';
                card.innerHTML = `
                    <h4>${m.item_name} <small style="float:right;color:#0ea5a4">₹${m.price}</small></h4>
                    <div class="meta">${m.category} • ${m.is_available ? 'Available' : 'Unavailable'}</div>
                    <div class="desc">${(m.description||'').slice(0,200)}</div>
                    <div class="card-actions">
                        <button class="btn btn-sm btn-secondary edit-item" data-id="${m.id}">Edit</button>
                        <button class="btn btn-sm btn-danger delete-item" data-id="${m.id}">Delete</button>
                    </div>
                `;
                cardGrid.appendChild(card);
            });

            // Table for this category (compact)
            const table = document.createElement('table');
            table.className = 'table';
            table.style.marginTop = '12px';
            table.innerHTML = '<thead><tr><th>ID</th><th>Name</th><th>Price</th><th>Available</th><th>Actions</th></tr></thead><tbody></tbody>';
            const tbody = table.querySelector('tbody');
            categories[cat].forEach(m => {
                const tr = document.createElement('tr');
                tr.dataset.id = m.id;
                tr.dataset.category = m.category || '';
                tr.innerHTML = `
                    <td>${m.id}</td>
                    <td>${m.item_name}</td>
                    <td>₹${m.price}</td>
                    <td>${m.is_available ? 'Yes' : 'No'}</td>
                    <td>
                        <button class="btn btn-sm btn-secondary edit-item" data-id="${m.id}">Edit</button>
                        <button class="btn btn-sm btn-danger delete-item" data-id="${m.id}">Delete</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });

            section.appendChild(cardGrid);
            section.appendChild(table);
            container.appendChild(section);
        });

        // Wire delete actions
        container.querySelectorAll('.delete-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.dataset.id);
                const menu = JSON.parse(localStorage.getItem('menu') || '[]');
                const idx = menu.findIndex(it => it.id === id);
                if (idx !== -1) {
                    menu.splice(idx,1);
                    localStorage.setItem('menu', JSON.stringify(menu));
                    showAlert('Menu item deleted', 'success');
                    this.renderAdminMenu();
                    this.renderMenu();
                    // Re-wire category click handlers (safe to call repeatedly)
                    try { this.setupAdminMenuCategories && this.setupAdminMenuCategories(); } catch (e) { /* ignore */ }
                }
            });
        });

        // Wire edit actions (reuse existing flow)
        container.querySelectorAll('.edit-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.dataset.id);
                const menu = JSON.parse(localStorage.getItem('menu') || '[]');
                const item = menu.find(it => it.id === id);
                if (!item) return;
                const menuForm = document.getElementById('menuForm');
                menuForm.item_name.value = item.item_name;
                menuForm.category.value = item.category;
                menuForm.price.value = item.price;
                menuForm.description.value = item.description;
                menuForm.is_available.checked = !!item.is_available;
                const handler = (ev) => {
                    ev.preventDefault();
                    const data = Object.fromEntries(new FormData(menuForm));
                    item.item_name = data.item_name;
                    item.category = this.normalizeCategory(data.category);
                    item.price = parseFloat(data.price) || 0;
                    item.description = data.description || '';
                    item.is_available = !!data.is_available;
                    localStorage.setItem('menu', JSON.stringify(menu));
                    showAlert('Menu item updated', 'success');
                    menuForm.reset();
                    this.renderAdminMenu();
                    this.renderMenu();
                    // ensure all view shows updated item
                    try { this.filterAdminMenuByCategory('all'); } catch(e){}
                };
                menuForm.addEventListener('submit', handler, { once: true });
            });
        });
    },

    // Admin: setup category filter for the manage menu page
    setupAdminMenuCategories() {
        const nav = document.getElementById('adminMenuCategoryNav');
        if (!nav) return;
        nav.addEventListener('click', (e) => {
            const btn = e.target.closest('.cat-btn');
            if (!btn) return;
            nav.querySelectorAll('.cat-btn').forEach(b=>b.classList.remove('active'));
            btn.classList.add('active');
            const cat = btn.dataset.cat;
            this.filterAdminMenuByCategory(cat);
        });
    },

    filterAdminMenuByCategory(cat) {
        const container = document.getElementById('menuAdminList');
        if (!container) return;
        const rows = Array.from(container.querySelectorAll('table tbody tr'));
        const cards = Array.from(container.querySelectorAll('.menu-card'));
        const sections = Array.from(container.querySelectorAll('.admin-menu-section'));
        const wanted = (cat || 'all').toString().toLowerCase();
        // Show/hide entire sections for clearer grouping
        sections.forEach(sec => {
            const sc = (sec.dataset.category || '').toString().toLowerCase();
            if (wanted === 'all' || sc.includes(wanted) || wanted.includes(sc)) {
                sec.style.display = '';
            } else {
                sec.style.display = 'none';
            }
        });

        // Also toggle individual rows/cards for finer control (keeps previous behavior)
        rows.forEach(r=>{
            const rcat = (r.dataset.category||'').toLowerCase();
            if (wanted === 'all' || rcat.includes(wanted) || wanted.includes(rcat)) r.style.display = '';
            else r.style.display = 'none';
        });
        cards.forEach(c=>{
            const ccat = (c.dataset.category||'').toLowerCase();
            if (wanted === 'all' || ccat.includes(wanted) || wanted.includes(ccat)) c.style.display = '';
            else c.style.display = 'none';
        });

        // If a specific category was chosen, scroll to that section
        if (wanted !== 'all') {
            const match = sections.find(s => (s.dataset.category||'').toString().toLowerCase().includes(wanted) || wanted.includes((s.dataset.category||'').toString().toLowerCase()));
            if (match) match.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
            // scroll to top of admin list when showing all
            container.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    },

    // Scroll to a menu row in admin list and briefly highlight it
    scrollToMenuItem(id) {
        try {
            const container = document.getElementById('menuAdminList');
            if (!container) return;
            // find the row with matching data-id
            const row = container.querySelector(`tr[data-id="${id}"]`);
            if (!row) return;
            row.scrollIntoView({ behavior: 'smooth', block: 'center' });
            row.classList.add('highlight');
            setTimeout(() => row.classList.remove('highlight'), 1800);
        } catch (e) { console.warn('scrollToMenuItem error', e); }
    },

    _nextMenuId(menuArray) {
        if (!menuArray || menuArray.length === 0) return 1;
        return Math.max(...menuArray.map(m => m.id)) + 1;
    },

    // Admin: user management helpers
    toggleBlockUser(userId) {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const idx = users.findIndex(u=>u.id===userId);
        if (idx===-1) return false;
        users[idx].blocked = !users[idx].blocked;
        localStorage.setItem('users', JSON.stringify(users));
        showAlert(`User ${users[idx].blocked ? 'blocked' : 'unblocked'}`, 'success');
        return users[idx].blocked;
    },

    deleteUser(userId) {
        let users = JSON.parse(localStorage.getItem('users') || '[]');
        const idx = users.findIndex(u=>u.id===userId);
        if (idx===-1) return false;
        const removed = users.splice(idx,1);
        localStorage.setItem('users', JSON.stringify(users));
        // For safety, anonymize their bookings (do not delete) so history remains
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        bookings.forEach(b => { if (b.user_id === userId) { b.user_name = 'Deleted User'; } });
        localStorage.setItem('bookings', JSON.stringify(bookings));
        showAlert('User deleted', 'success');
        return true;
    },

    renderBookings() {
        const bookingsList = document.getElementById('bookingsList');
        if (!bookingsList) return;
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
        if (!currentUser) {
            bookingsList.innerHTML = '<div class="alert alert-info">Please <a href="login.html">login</a> to view your bookings.</div>';
            return;
        }

        const userBookings = bookings.filter(b => b.user_id === currentUser.id);
        if (userBookings.length === 0) {
            bookingsList.innerHTML = '<div class="alert alert-info">You have no bookings yet.</div>';
            return;
        }

        const table = document.createElement('table');
        table.className = 'table';
        table.innerHTML = `
            <thead><tr><th>ID</th><th>Event</th><th>Date</th><th>Guests</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
            <tbody></tbody>
        `;

        const tbody = table.querySelector('tbody');
        userBookings.forEach(b => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${b.id}</td>
                <td>${b.event_type}</td>
                <td>${b.event_date} ${b.event_time}</td>
                <td>${b.guests}</td>
                <td>₹${parseFloat(b.total_cost).toFixed(2)}</td>
                <td><span class="status-badge status-${b.status.toLowerCase()}">${b.status}</span></td>
                <td><button class="btn btn-secondary view-booking" data-id="${b.id}">View</button> <button class="btn btn-danger cancel-booking" data-id="${b.id}">Cancel</button></td>
            `;
            tbody.appendChild(tr);
        });

        bookingsList.innerHTML = '';
        bookingsList.appendChild(table);

        // View and cancel actions
        bookingsList.querySelectorAll('.view-booking').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.dataset.id);
                localStorage.setItem('viewBookingId', id);
                window.location.href = 'booking_details.html';
            });
        });

        bookingsList.querySelectorAll('.cancel-booking').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.dataset.id);
                const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
                const idx = bookings.findIndex(b => b.id === id);
                if (idx !== -1) {
                    bookings[idx].status = 'Cancelled';
                    localStorage.setItem('bookings', JSON.stringify(bookings));
                    showAlert('Booking cancelled', 'success');
                    App.renderBookings();
                }
            });
        });
    }
};

// Init when DOM ready
document.addEventListener('DOMContentLoaded', () => App.init());
// Also initialize booking page category nav if present
document.addEventListener('DOMContentLoaded', () => { try{ App.setupMenuCategories && App.setupMenuCategories(); }catch(e){} });
document.addEventListener('DOMContentLoaded', () => { try{ App.setupAdminMenuCategories && App.setupAdminMenuCategories(); }catch(e){} });
