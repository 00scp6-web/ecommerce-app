const API_BASE = 'http://localhost:5000/api';

// 🔍 ADD THIS (search storage)
let allProducts = [];

// ========== UTILITIES ==========
function showAlert(message, type = 'success') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.innerText = message;

    const container = document.querySelector('.container') || document.body;
    container.insertBefore(alertDiv, container.firstChild);

    setTimeout(() => alertDiv.remove(), 3500);
}

// ========== STATE MANAGEMENT ==========
const AuthState = {
    getUser: () => JSON.parse(localStorage.getItem('user')),
    setUser: (user) => localStorage.setItem('user', JSON.stringify(user)),
    logout: () => {
        localStorage.removeItem('user');
        window.location.href = 'index.html';
    },
    isLoggedIn: () => !!localStorage.getItem('user'),
    isAdmin: () => {
        const u = JSON.parse(localStorage.getItem('user'));
        return u && u.role === 'admin';
    }
};

const CartState = {
    getCart: () => JSON.parse(localStorage.getItem('cart')) || [],
    saveCart: (cart) => localStorage.setItem('cart', JSON.stringify(cart)),
    add: (product) => {
        const cart = CartState.getCart();
        const existing = cart.find(i => i.id === product.id);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        CartState.saveCart(cart);
        showAlert('Added to cart!');
        updateNavCartCount();
    },
    remove: (id) => {
        let cart = CartState.getCart().filter(item => item.id !== id);
        CartState.saveCart(cart);
        if (window.location.pathname.includes('cart.html')) renderCart();
        updateNavCartCount();
    },
    updateQuantity: (id, q) => {
        const cart = CartState.getCart();
        const item = cart.find(i => i.id === id);
        if (item) {
            item.quantity = Math.max(1, parseInt(q));
            CartState.saveCart(cart);
            if (window.location.pathname.includes('cart.html')) renderCart();
        }
    },
    clear: () => {
        localStorage.removeItem('cart');
        updateNavCartCount();
    }
};

// ========== UI/NAVBAR RENDER ==========
function setupNavbar() {
    const navLinks = document.getElementById('nav-links');
    if (!navLinks) return;

    let html = `<a href="index.html">Products</a>`;
    html += `<a href="cart.html">Cart (<span id="cart-count">0</span>)</a>`;

    if (AuthState.isLoggedIn()) {
        html += `<a href="orders.html">Orders</a>`;
        if (AuthState.isAdmin()) html += `<a href="admin.html">Admin</a>`;
        html += `<a href="#" id="logout-btn">Logout</a>`;
    } else {
        html += `<a href="login.html">Login</a>`;
    }

    navLinks.innerHTML = html;
    updateNavCartCount();

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            AuthState.logout();
        });
    }
}

function updateNavCartCount() {
    const el = document.getElementById('cart-count');
    if (el) {
        const cart = CartState.getCart();
        el.innerText = cart.reduce((sum, item) => sum + item.quantity, 0);
    }
}

// ========== PAGE CONTROLLERS ==========
document.addEventListener('DOMContentLoaded', () => {
    setupNavbar();
    const path = window.location.pathname;

    if (path.endsWith('index.html') || path === '/' || path === '') {
        loadProducts();
    } else if (path.endsWith('login.html')) {
        setupAuthForms();
    } else if (path.endsWith('cart.html')) {
        renderCart();
    } else if (path.endsWith('orders.html')) {
        loadOrders();
    } else if (path.endsWith('admin.html')) {
        if (!AuthState.isAdmin()) return window.location.href = 'index.html';
        loadAdminPanel();
    } else if (path.endsWith('product.html')) {
        loadSingleProduct();
    }

    // 🔍 SEARCH LISTENER
    const search = document.getElementById('search');
    if (search) {
        search.addEventListener('input', function () {
            const value = this.value.toLowerCase();
            const filtered = allProducts.filter(p =>
                p.name.toLowerCase().includes(value)
            );
            renderProducts(filtered);
        });
    }
});

// --> Home Router
async function loadProducts() {
    const grid = document.getElementById('products-grid');
    if (!grid) return;
    try {
        const res = await fetch(`${API_BASE}/products`);
        allProducts = await res.json();   // 🔍 STORE DATA
        renderProducts(allProducts);      // 🔍 USE RENDER
    } catch {
        grid.innerHTML = '<p class="alert alert-error">Failed to communicate with DB.</p>';
    }
}

// 🔍 NEW FUNCTION (RENDER)
function renderProducts(products) {
    const grid = document.getElementById('products-grid');
    grid.innerHTML = products.map(p => `
        <div class="product-card">
            <img src="${p.image_url || 'https://via.placeholder.com/280x200'}" class="product-image" onerror="this.src='https://via.placeholder.com/280x200'">
            <div class="product-details">
                <h3 class="product-title">${p.name}</h3>
                <div class="product-price">$${p.price}</div>
                <p class="product-desc">${p.description.substring(0, 80)}...</p>
                <button class="btn btn-block" onclick='CartState.add(${JSON.stringify(p).replace(/'/g, "&#39;")})'>Add to Cart</button>
                <a href="product.html?id=${p.id}" style="text-align:center; display:block; margin-top:10px; font-weight:600; color:var(--primary); text-decoration:none;">View Details</a>
            </div>
        </div>
    `).join('');
}