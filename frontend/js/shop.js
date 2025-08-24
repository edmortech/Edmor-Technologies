document.addEventListener('DOMContentLoaded', () => {
    // --- Configuration & State ---
    const API_URL = `${window.location.origin}/api`;
    let allProducts = [];
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const SHIPPING_FEE = 200;

    // --- Helper Functions ---
    const formatKES = (amount) => {
        return new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' }).format(amount);
    };

    const updateCartCount = () => {
        const cartCountEl = document.getElementById('cart-count');
        if (cartCountEl) {
            cartCountEl.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
        }
    };
    
    const saveCart = () => {
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
    };

    // --- Rendering Functions ---
    const renderCartPage = () => {
        const cartPageContainer = document.getElementById('cart-page-container');
        if (!cartPageContainer) return;

        if (cart.length === 0) {
            cartPageContainer.innerHTML = '<div class="empty-cart-message">Your shopping cart is empty. <a href="shop.html">Return to Shop</a></div>';
            return;
        }

        let subtotal = 0;
        const cartItemsHTML = cart.map(item => {
            subtotal += item.price * item.quantity;
            return `<tr><td><div class="product-cell"><img src="/${item.image}" alt="${item.name}"><div class="product-cell-info"><h4>${item.name}</h4><p>${item.category}</p></div></div></td><td><div class="quantity-input"><button class="btn-qty-minus" data-id="${item.id}">-</button><input type="number" class="quantity-manual-input" value="${item.quantity}" min="1" data-id="${item.id}" aria-label="Item quantity"><button class="btn-qty-plus" data-id="${item.id}">+</button></div></td><td>${formatKES(item.price * item.quantity)}</td><td class="action-cell"><button class="btn-remove" data-id="${item.id}" title="Remove item"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg></button></td></tr>`;
        }).join('');

        const total = subtotal;
        cartPageContainer.innerHTML = `<div class="cart-grid"><div class="card"><table class="cart-items-table"><thead><tr><th>Product</th><th>Quantity</th><th>Total</th><th></th></tr></thead><tbody>${cartItemsHTML}</tbody></table></div><div class="card order-summary"><h3>Order Summary</h3><div class="summary-row"><span>Subtotal</span><span>${formatKES(subtotal)}</span></div><div class="summary-row"><span>Shipping</span><span>Calculated at checkout</span></div><div class="summary-row summary-total"><span>Total</span><span>${formatKES(total)}</span></div><a href="checkout.html" class="btn btn-primary btn-full">Proceed to Checkout</a></div></div>`;
    };

    const renderCheckoutPage = () => {
        const checkoutSummaryContainer = document.getElementById('checkout-summary-container');
        const paymentAmountEl = document.getElementById('payment-amount');
        if (!checkoutSummaryContainer) return;
        const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const total = subtotal + SHIPPING_FEE;
        if (paymentAmountEl) paymentAmountEl.textContent = formatKES(total);
        checkoutSummaryContainer.innerHTML = `<div class="card order-summary"><h3>Your Order</h3>${cart.map(item => `<div class="summary-row"><span>${item.name} (x${item.quantity})</span><span>${formatKES(item.price * item.quantity)}</span></div>`).join('')}<hr style="margin: 1rem 0; border: none; border-top: 1px solid var(--border-color);"><div class="summary-row"><span>Subtotal</span><span>${formatKES(subtotal)}</span></div><div class="summary-row"><span>Shipping Fee</span><span>${formatKES(SHIPPING_FEE)}</span></div><div class="summary-row summary-total"><span>Total</span><span>${formatKES(total)}</span></div></div>`;
    };
    
    function renderProducts(products, containerId) {
        const productGrid = document.getElementById(containerId);
        if (!productGrid) return;
        if (products.length === 0) {
            productGrid.innerHTML = '<p class="text-center">No products found.</p>';
            return;
        }
        productGrid.innerHTML = products.map(product => {
            const description = product.description ? `<p>${product.description.substring(0, 50)}...</p>` : '';
            const mainImage = product.image || (Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : 'path/to/placeholder.jpg');

            let buttonsHTML = '';
            if (containerId === 'featured-product-grid') {
                buttonsHTML = `<a class="btn btn-secondary" href="shop.html">View Details</a>`;
            } else {
                buttonsHTML = `
                    <button class="btn btn-primary add-to-cart-btn" data-id="${product.id}">Add to Cart</button>
                    <button class="btn btn-secondary btn-quick-view" data-id="${product.id}">Quick View</button>
                `;
            }

            return `
            <div class="product-card">
                <div class="product-card-image">
                    <img src="/${mainImage}" alt="${product.name}">
                </div>
                <div class="product-card-content">
                    <h3>${product.name}</h3>
                    <p class="product-price">${formatKES(product.price)}</p>
                    ${description}
                    ${buttonsHTML}
                </div>
            </div>`;
        }).join('');
    }

    const changeQuantity = (productId, change) => {
        const item = cart.find(i => i.id == productId);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) cart = cart.filter(i => i.id != productId);
            saveCart();
            renderCartPage();
        }
    };

    // --- Global Event Listeners ---
    document.body.addEventListener('click', e => {
        const targetButton = e.target.closest('button');
        if (!targetButton) return;
        
        if (targetButton.classList.contains('add-to-cart-btn')) {
            const productId = targetButton.dataset.id;
            const productToAdd = allProducts.find(p => p.id == productId);
            if (!productToAdd) return;

            let quantityToAdd = 1;
            const modal = targetButton.closest('.product-quick-view-modal');

            if (modal) {
                const quantityInput = modal.querySelector('#modal-quantity');
                quantityToAdd = parseInt(quantityInput.value, 10) || 1;
            }

            const existingItem = cart.find(item => item.id == productId);
            if (existingItem) {
                existingItem.quantity += quantityToAdd;
            } else {
                cart.push({ ...productToAdd, quantity: quantityToAdd });
            }
            saveCart();

            if (modal) {
                modal.classList.remove('is-visible');
            }
        }

        if (targetButton.classList.contains('btn-qty-plus')) changeQuantity(targetButton.dataset.id, 1);
        if (targetButton.classList.contains('btn-qty-minus')) changeQuantity(targetButton.dataset.id, -1);
        if (targetButton.classList.contains('btn-remove')) {
            cart = cart.filter(item => item.id != targetButton.dataset.id);
            saveCart();
            renderCartPage();
        }
    });
    
    document.body.addEventListener('change', e => {
        if (e.target.classList.contains('quantity-manual-input')) {
            const productId = e.target.dataset.id;
            let newQuantity = parseInt(e.target.value, 10);
            if (isNaN(newQuantity) || newQuantity < 1) {
                cart = cart.filter(i => i.id != productId);
            } else {
                const item = cart.find(i => i.id == productId);
                if (item) item.quantity = newQuantity;
            }
            saveCart();
            renderCartPage();
        }
    });

    // --- Page-Specific Initializations ---
    const shopProductGrid = document.getElementById('shop-product-grid');
    if (shopProductGrid) {
        const searchInput = document.getElementById('search-input');
        const categoryFilter = document.getElementById('category-filter');
        const applyFilters = () => {
            const searchTerm = searchInput.value.toLowerCase();
            const category = categoryFilter.value;
            const filteredProducts = allProducts.filter(product => (category === 'all' || product.category === category) && (product.name.toLowerCase().includes(searchTerm) || (product.description && product.description.toLowerCase().includes(searchTerm))));
            renderProducts(filteredProducts, 'shop-product-grid');
        };
        fetch(`${API_URL}/products`).then(res => res.json()).then(products => {
            allProducts = products;
            const categories = ['all', ...new Set(products.map(p => p.category))];
            if(categoryFilter) categoryFilter.innerHTML = categories.map(c => `<option value="${c}">${c === 'all' ? 'All Categories' : c}</option>`).join('');
            applyFilters();
            if(searchInput) searchInput.addEventListener('input', applyFilters);
            if(categoryFilter) categoryFilter.addEventListener('change', applyFilters);
        }).catch(err => { if(document.getElementById('shop-product-grid')) document.getElementById('shop-product-grid').innerHTML = '<p class="text-center">Error: Could not load products.</p>'; });
    }
    
    if (document.getElementById('featured-product-grid')) {
        fetch(`${API_URL}/products`).then(res => res.json()).then(products => {
            allProducts = allProducts.length ? allProducts : products;
            renderProducts(products.slice(0, 4), 'featured-product-grid');
        }).catch(err => document.getElementById('featured-product-grid').innerHTML = '<p>Could not load products.</p>');
    }
    
    if (document.getElementById('cart-page-container')) renderCartPage();
    
    if (document.getElementById('checkout-page-container')) {
        if (cart.length === 0) {
            window.location.href = 'cart.html';
        } else {
            renderCheckoutPage();
            // Checkout form logic remains here...
        }
    }

    // --- Quick View Modal Logic ---
    const modal = document.getElementById('quick-view-modal');
    if (modal) {
        const modalCloseBtn = document.getElementById('modal-close-btn');
        const modalOverlay = modal.querySelector('.modal-overlay');
        const modalImage = document.getElementById('modal-main-image');
        const modalThumbnailsContainer = document.getElementById('modal-thumbnails');
        const modalTitle = document.getElementById('modal-product-title');
        const modalPrice = document.getElementById('modal-product-price');
        const modalDescription = document.getElementById('modal-product-description');
        const modalAddToCartBtn = modal.querySelector('.btn-primary');
        const modalQuantityInput = document.getElementById('modal-quantity');

        const openModal = (product) => {
            modalTitle.textContent = product.name;
            modalPrice.textContent = formatKES(product.price);
            modalDescription.textContent = product.description;
            modalAddToCartBtn.dataset.id = product.id;
            modalQuantityInput.value = 1;

            const images = Array.isArray(product.images) && product.images.length > 0 ? product.images : [product.image];
            modalThumbnailsContainer.innerHTML = '';
            modalImage.src = `/${images[0]}`;

            if (images.length > 1) {
                modalThumbnailsContainer.style.display = 'grid';
                images.forEach((imgSrc, index) => {
                    const thumb = document.createElement('img');
                    thumb.src = `/${imgSrc}`;
                    thumb.alt = `${product.name} thumbnail ${index + 1}`;
                    thumb.classList.add('thumbnail-img');
                    if (index === 0) thumb.classList.add('active');

                    thumb.addEventListener('click', () => {
                        modalImage.src = `/${imgSrc}`;
                        modalThumbnailsContainer.querySelectorAll('.thumbnail-img').forEach(t => t.classList.remove('active'));
                        thumb.classList.add('active');
                    });
                    modalThumbnailsContainer.appendChild(thumb);
                });
            } else {
                modalThumbnailsContainer.style.display = 'none';
            }
            
            modal.classList.add('is-visible');
        };

        const closeModal = () => modal.classList.remove('is-visible');
        
        if (shopProductGrid) {
            shopProductGrid.addEventListener('click', (e) => {
                const quickViewBtn = e.target.closest('.btn-quick-view');
                if (quickViewBtn) {
                    const productId = quickViewBtn.dataset.id;
                    const product = allProducts.find(p => p.id == productId);
                    if (product) openModal(product);
                }
            });
        }
        
        modalCloseBtn.addEventListener('click', closeModal);
        modalOverlay.addEventListener('click', closeModal);
    }
    
    updateCartCount();
});