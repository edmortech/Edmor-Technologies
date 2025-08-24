document.addEventListener('DOMContentLoaded', () => {
    // --- Configuration & State ---
    const API_URL = 'http://192.168.0.106:3000/api';
    let allProducts = [];
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const SHIPPING_FEE = 500;

    // --- Helper Functions ---

    /**
     * Formats a number into Kenyan Shillings currency format.
     * @param {number} amount The amount to format.
     * @returns {string} The formatted currency string.
     */
    const formatKES = (amount) => {
        return new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' }).format(amount);
    };

    /**
     * Updates the cart count display in the header.
     */
    const updateCartCount = () => {
        const cartCountEl = document.getElementById('cart-count');
        if (cartCountEl) {
            cartCountEl.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
        }
    };
    
    /**
     * Saves the current cart state to localStorage and updates the header count.
     */
    const saveCart = () => {
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
    };

    // --- Rendering Functions ---

    /**
     * Renders the entire shopping cart page content.
     */
    const renderCartPage = () => {
        const cartPageContainer = document.getElementById('cart-page-container');
        if (!cartPageContainer) return;

        // Display message if cart is empty
        if (cart.length === 0) {
            cartPageContainer.innerHTML = '<div class="empty-cart-message">Your shopping cart is empty. <a href="shop.html">Return to Shop</a></div>';
            return;
        }

        let subtotal = 0;
        const cartItemsHTML = cart.map(item => {
            subtotal += item.price * item.quantity;
            return `
                <tr>
                    <td>
                        <div class="product-cell">
                            <img src="/${item.image}" alt="${item.name}">
                            <div class="product-cell-info">
                                <h4>${item.name}</h4>
                                <p>${item.category}</p>
                            </div>
                        </div>
                    </td>
                    <td>
                        <div class="quantity-input">
                            <button class="btn-qty-minus" data-id="${item.id}">-</button>
                            <input type="number" class="quantity-manual-input" value="${item.quantity}" min="1" data-id="${item.id}" aria-label="Item quantity">
                            <button class="btn-qty-plus" data-id="${item.id}">+</button>
                        </div>
                    </td>
                    <td>${formatKES(item.price * item.quantity)}</td>
                    <td class="action-cell">
                        <button class="btn-remove" data-id="${item.id}" title="Remove item">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');

        const total = subtotal; // Total is subtotal for now
        cartPageContainer.innerHTML = `
            <div class="cart-grid">
                <div class="card">
                    <table class="cart-items-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Total</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            ${cartItemsHTML}
                        </tbody>
                    </table>
                </div>
                <div class="card order-summary">
                    <h3>Order Summary</h3>
                    <div class="summary-row">
                        <span>Subtotal</span>
                        <span>${formatKES(subtotal)}</span>
                    </div>
                    <div class="summary-row">
                        <span>Shipping</span>
                        <span>Calculated at checkout</span>
                    </div>
                    <div class="summary-row summary-total">
                        <span>Total</span>
                        <span>${formatKES(total)}</span>
                    </div>
                    <a href="checkout.html" class="btn btn-primary btn-full">Proceed to Checkout</a>
                </div>
            </div>
        `;
    };

    /**
     * Renders the order summary on the checkout page.
     */
    const renderCheckoutPage = () => {
        const checkoutSummaryContainer = document.getElementById('checkout-summary-container');
        const paymentAmountEl = document.getElementById('payment-amount');
        if (!checkoutSummaryContainer || !paymentAmountEl) return;

        const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const total = subtotal + SHIPPING_FEE;

        paymentAmountEl.textContent = formatKES(total);

        checkoutSummaryContainer.innerHTML = `
            <div class="card order-summary">
                <h3>Your Order</h3>
                ${cart.map(item => `
                    <div class="summary-row">
                        <span>${item.name} (x${item.quantity})</span>
                        <span>${formatKES(item.price * item.quantity)}</span>
                    </div>
                `).join('')}
                <hr style="margin: 1rem 0; border: none; border-top: 1px solid var(--border-color);">
                <div class="summary-row">
                    <span>Subtotal</span>
                    <span>${formatKES(subtotal)}</span>
                </div>
                <div class="summary-row">
                    <span>Shipping Fee</span>
                    <span>${formatKES(SHIPPING_FEE)}</span>
                </div>
                <div class="summary-row summary-total">
                    <span>Total</span>
                    <span>${formatKES(total)}</span>
                </div>
            </div>`;
    };

    /**
     * Renders a list of products into the specified product grid.
     * @param {Array} products The products to render.
     */
    function renderProducts(products) {
        const productGrid = document.getElementById('shop-product-grid');
        if (!productGrid) return;

        if (products.length === 0) {
            productGrid.innerHTML = '<p class="text-center">No products found matching your criteria.</p>';
            return;
        }

        productGrid.innerHTML = products.map(product => `
            <div class="product-card">
                <div class="product-card-image">
                    <img src="/${product.image}" alt="${product.name}">
                </div>
                <div class="product-card-content">
                    <h3>${product.name}</h3>
                    <p class="product-price">${formatKES(product.price)}</p>
                    <p>${product.description}</p>
                    <button class="btn btn-primary add-to-cart-btn" data-id="${product.id}">Add to Cart</button>
                </div>
            </div>`).join('');
    }

    // --- Cart Interaction Logic ---

    /**
     * Changes the quantity of an item in the cart using the +/- buttons.
     * @param {string} productId The ID of the product to update.
     * @param {number} change The amount to change by (+1 or -1).
     */
    const changeQuantity = (productId, change) => {
        const item = cart.find(i => i.id === productId);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                cart = cart.filter(i => i.id !== productId);
            }
            saveCart();
            renderCartPage();
        }
    };

    // --- Global Event Listeners (Delegated) ---

    // Handles clicks on all interactive buttons
    document.body.addEventListener('click', e => {
        const targetButton = e.target.closest('button');
        if (!targetButton) return;

        // Add to Cart button
        if (targetButton.classList.contains('add-to-cart-btn')) {
            const productId = targetButton.dataset.id;
            const productToAdd = allProducts.find(p => p.id === productId);
            if (!productToAdd) return;
            
            const existingItem = cart.find(item => item.id === productId);
            if (existingItem) {
                existingItem.quantity++;
            } else {
                cart.push({ ...productToAdd, quantity: 1 });
            }
            saveCart();
        }

        // Quantity Plus button
        if (targetButton.classList.contains('btn-qty-plus')) {
            changeQuantity(targetButton.dataset.id, 1);
        }

        // Quantity Minus button
        if (targetButton.classList.contains('btn-qty-minus')) {
            changeQuantity(targetButton.dataset.id, -1);
        }

        // Remove from Cart button
        if (targetButton.classList.contains('btn-remove')) {
            cart = cart.filter(item => item.id !== targetButton.dataset.id);
            saveCart();
            renderCartPage();
        }
    });
    
    // Handles manual changes to the quantity input field in the cart
    document.body.addEventListener('change', e => {
        if (e.target.classList.contains('quantity-manual-input')) {
            const productId = e.target.dataset.id;
            let newQuantity = parseInt(e.target.value, 10);

            // If input is invalid (not a number, or less than 1), remove the item.
            // Otherwise, update the quantity.
            if (isNaN(newQuantity) || newQuantity < 1) {
                cart = cart.filter(i => i.id !== productId);
            } else {
                const item = cart.find(i => i.id === productId);
                if (item) {
                    item.quantity = newQuantity;
                }
            }
            saveCart();
            renderCartPage(); // Re-render to update totals and UI.
        }
    });


    // --- Page-Specific Initialization ---

    // Logic for the main Shop page
    if (document.getElementById('shop-product-grid')) {
        const searchInput = document.getElementById('search-input');
        const categoryFilter = document.getElementById('category-filter');

        const applyFilters = () => {
            const searchTerm = searchInput.value.toLowerCase();
            const category = categoryFilter.value;

            const filteredProducts = allProducts.filter(product => {
                const matchesCategory = category === 'all' || product.category === category;
                const matchesSearch = product.name.toLowerCase().includes(searchTerm) || product.description.toLowerCase().includes(searchTerm);
                return matchesCategory && matchesSearch;
            });

            renderProducts(filteredProducts);
        };

        fetch(`${API_URL}/products`)
            .then(res => res.json())
            .then(products => {
                allProducts = products;
                const categories = ['all', ...new Set(products.map(p => p.category))];
                categoryFilter.innerHTML = categories.map(c => `<option value="${c}">${c === 'all' ? 'All Categories' : c}</option>`).join('');
                
                applyFilters(); // Initial render
                searchInput.addEventListener('input', applyFilters);
                categoryFilter.addEventListener('change', applyFilters);
            })
            .catch(err => {
                document.getElementById('shop-product-grid').innerHTML = '<p class="text-center">Error: Could not load products.</p>';
            });
    }
    
    // Logic for the Cart page
    if (document.getElementById('cart-page-container')) {
        renderCartPage();
    }
    
    // Logic for the Checkout page
    if (document.getElementById('checkout-page-container')) {
        if (cart.length === 0) {
            window.location.href = 'cart.html'; // Redirect if cart is empty
        } else {
            renderCheckoutPage();

            // Setup M-Pesa account number suggestion
            const firstNameInput = document.getElementById('firstName');
            const accountSuggestionEl = document.getElementById('mpesa-account-suggestion');
            
            if (firstNameInput && accountSuggestionEl) {
                firstNameInput.addEventListener('input', () => {
                    const firstName = firstNameInput.value.trim().replace(/\s+/g, '');
                    const firstProduct = cart.length > 0 ? cart[0].name.replace(/\s+/g, '').substring(0, 10) : 'Order';
                    
                    if (firstName) {
                        accountSuggestionEl.textContent = `${firstProduct}-${firstName}`;
                        accountSuggestionEl.style.color = 'var(--dark-color)';
                        accountSuggestionEl.style.fontStyle = 'normal';
                    } else {
                        accountSuggestionEl.textContent = 'Enter your first name to see suggestion';
                        accountSuggestionEl.style.color = 'var(--secondary-color)';
                        accountSuggestionEl.style.fontStyle = 'italic';
                    }
                });
            }

            // Checkout form submission
            const checkoutForm = document.getElementById('checkout-form');
            if (checkoutForm) {
                checkoutForm.addEventListener('submit', e => {
                    e.preventDefault();
                    // In a real app, this would send the order to the server.
                    // Here, we just clear the cart and show confirmation.
                    cart = [];
                    saveCart();
                    document.querySelector('.checkout-grid').style.display = 'none';
                    document.querySelector('.checkout-actions').style.display = 'none';
                    document.getElementById('order-confirmation').style.display = 'block';
                });
            }
        }
    }

    // Initial cart count update on page load (for pages including this script)
    updateCartCount();
});