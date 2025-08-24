document.addEventListener('DOMContentLoaded', () => {
    const API_URL = `${window.location.origin}/api`;

    // --- Mobile Navigation (MODIFIED FOR DYNAMICALLY LOADED HEADER) ---
    // We attach the listener to the body, which always exists.
    document.body.addEventListener('click', (event) => {
        // Use .closest() to see if the clicked element is the hamburger or is inside it.
        const hamburger = event.target.closest('#hamburger');

        // If the click was not on the hamburger, do nothing.
        if (!hamburger) return;

        // If it was the hamburger, find the nav menu and toggle the classes.
        const mainNav = document.querySelector('.main-nav');
        if (mainNav) {
            hamburger.classList.toggle('is-active');
            mainNav.classList.toggle('is-active');
        }
    });


    // --- Automatic Footer Year ---
    const yearSpan = document.getElementById('current-year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }

    // --- Global Cart Count Update (Runs on every page) ---
    const updateGlobalCartCount = () => {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const cartCountEl = document.getElementById('cart-count');
        if (cartCountEl) {
            cartCountEl.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
        }
    };
    updateGlobalCartCount();
    // Also update if another tab changes the cart
    window.addEventListener('storage', updateGlobalCartCount);


    // --- Form Submission Logic ---
    const handleFormSubmit = async (form, endpoint, statusEl) => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            statusEl.textContent = 'Sending...';
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());
            try {
                const response = await fetch(`${API_URL}/${endpoint}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data),
                });
                const result = await response.json();
                if (response.ok) {
                    statusEl.textContent = result.message;
                    form.reset();
                } else {
                    throw new Error(result.message || 'An error occurred.');
                }
            } catch (error) {
                statusEl.textContent = `Error: ${error.message}`;
            }
        });
    };

    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        const statusEl = document.getElementById('form-status');
        handleFormSubmit(contactForm, 'contact', statusEl);
    }

    const quoteForm = document.getElementById('quote-form');
    if (quoteForm) {
        const statusEl = document.getElementById('form-status');
        handleFormSubmit(quoteForm, 'quote', statusEl);
    }

    // --- Featured Products Logic ---
    const featuredProductGrid = document.getElementById('featured-product-grid');
    if (featuredProductGrid) {
        fetch(`${API_URL}/products`)
            .then(res => res.json())
            .then(products => {
                const featured = products.slice(0, 4);
                let content = '';
                featured.forEach(product => {
                    const formattedPrice = new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' }).format(product.price);
                    content += `
                        <div class="product-card">
                            <div class="product-card-image">
                                <img src="/${product.image}" alt="${product.name}">
                            </div>
                            <div class="product-card-content">
                                <h3>${product.name}</h3>
                                <p class="product-price">${formattedPrice}</p>
                                <a href="shop.html" class="btn btn-primary" style="width: 100%;">View Details</a>
                            </div>
                        </div>`;
                });
                featuredProductGrid.innerHTML = content || '<p>No products to display.</p>';
            })
            .catch(err => featuredProductGrid.innerHTML = '<p>Could not load products.</p>');
    }

    // --- Scroll-triggered Fade-in Animation ---
    const animatedSections = document.querySelectorAll('.section, .footer, .product-grid, .shop-controls, .hero-content');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
            }
        });
    }, {
        threshold: 0.1
    });

    animatedSections.forEach(section => {
        section.classList.add('fade-in-element');
        observer.observe(section);
    });
});