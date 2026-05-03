// Data
const products = [
    { id: 1, name: 'Pineapple Cake', normalPrice: 1, premiumPrice: 350, image: 'https://images.unsplash.com/photo-1558301211-0d8c8ddee6ec?w=500&q=80', category: 'cakes' },
    { id: 2, name: 'Mango Cake', normalPrice: 300, premiumPrice: 350, image: 'https://images.unsplash.com/photo-1622896784083-cc051313dbab?w=500&q=80', category: 'cakes' },
    { id: 3, name: 'Strawberry Cake', normalPrice: 300, premiumPrice: 350, image: 'https://images.unsplash.com/photo-1614145121029-83a9f7b68bf4?w=500&q=80', category: 'cakes' },
    { id: 4, name: 'Butterscotch Cake', normalPrice: 300, premiumPrice: 350, image: 'https://images.unsplash.com/photo-1542826438-bd32f43d626f?w=500&q=80', category: 'cakes' },
    { id: 5, name: 'Chocolate Cake', normalPrice: 300, premiumPrice: 350, image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&q=80', category: 'cakes' },
    { id: 6, name: 'Dark Chocolate Cake', normalPrice: 300, premiumPrice: 350, image: 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?w=500&q=80', category: 'cakes' },
    { id: 7, name: 'Blueberry Cake', normalPrice: 450, premiumPrice: 500, image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=500&q=80', category: 'premium' },
    { id: 8, name: 'Red Velvet Cake', normalPrice: 450, premiumPrice: 500, image: 'https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?w=500&q=80', category: 'premium' },
    { id: 9, name: 'Rasmalai Cake', normalPrice: 450, premiumPrice: 500, image: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&q=80', category: 'premium' },
    { id: 10, name: 'Truffle Cake', normalPrice: 500, premiumPrice: 500, image: 'https://images.unsplash.com/photo-1599785209707-a456fc1337bb?w=500&q=80', category: 'premium' }
];

const freeItems = ['Free Cupcake', 'Free Brownie', 'Free Muffin', 'Free Donut', 'Free Pastry'];

// State
let cart = JSON.parse(localStorage.getItem('cakeCafeCart')) || [];
let wishlist = JSON.parse(localStorage.getItem('cakeCafeWishlist')) || [];
let myOrders = JSON.parse(localStorage.getItem('cakeCafeOrders')) || [];
let userDetails = JSON.parse(localStorage.getItem('cakeCafeUser')) || { name: '', phone: '', address: '' };
let currentPage = 1;
const itemsPerPage = 8;
let filteredProducts = [...products];

// DOM Elements
const productGrid = document.getElementById('product-grid');
const pageNumbers = document.getElementById('page-numbers');
const prevBtn = document.getElementById('prev-page');
const nextBtn = document.getElementById('next-page');
const searchInput = document.getElementById('search-input');

const cartBtn = document.getElementById('cart-btn');
const closeCartBtn = document.getElementById('close-cart-btn');
const cartSidebar = document.getElementById('cart-sidebar');
const cartItemsContainer = document.getElementById('cart-items');
const cartBadge = document.getElementById('cart-badge');
const cartTotalEl = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout-btn');
const paymentMethodRadios = document.querySelectorAll('input[name="payment-method"]');
const upiDetails = document.getElementById('upi-details');
const upiPayNowBtn = document.getElementById('upi-pay-now-btn');

const userNameInput = document.getElementById('user-name');
const userPhoneInput = document.getElementById('user-phone');
const userAddressInput = document.getElementById('user-address');
const useLocationBtn = document.getElementById('use-location-btn');

const wishlistBtn = document.getElementById('wishlist-btn');
const closeWishlistBtn = document.getElementById('close-wishlist-btn');
const wishlistSidebar = document.getElementById('wishlist-sidebar');
const wishlistItemsContainer = document.getElementById('wishlist-items');
const wishlistBadge = document.getElementById('wishlist-badge');

const ordersBtn = document.getElementById('orders-btn');
const mobileOrdersBtn = document.getElementById('mobile-orders-btn');
const closeOrdersBtn = document.getElementById('close-orders-btn');
const ordersSidebar = document.getElementById('orders-sidebar');
const ordersList = document.getElementById('orders-list');

const sidebarOverlay = document.getElementById('sidebar-overlay');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const closeMenuBtn = document.getElementById('close-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const navbar = document.getElementById('navbar');
const toastContainer = document.getElementById('toast-container');

// Custom Cake Modal Elements
const customCakeModal = document.getElementById('custom-cake-modal');
const closeCustomModalBtn = document.getElementById('close-custom-modal');
const customCakeForm = document.getElementById('custom-cake-form');
const customCakeTriggers = document.querySelectorAll('.custom-cake-trigger');

const editAddressModal = document.getElementById('edit-address-modal');
const closeEditAddressBtn = document.getElementById('close-edit-address-btn');
const editAddressForm = document.getElementById('edit-address-form');
const editUserNameInput = document.getElementById('edit-user-name');
const editUserPhoneInput = document.getElementById('edit-user-phone');
const editUserAddressInput = document.getElementById('edit-user-address');
const editUseLocationBtn = document.getElementById('edit-use-location-btn');

let orderTimerInterval;

// Initialize
function init() {
    products.forEach(p => { p.freeItem = freeItems[Math.floor(Math.random() * freeItems.length)]; });

    // Auto-fill delivery details
    if (userNameInput) userNameInput.value = userDetails.name || '';
    if (userPhoneInput) userPhoneInput.value = userDetails.phone || '';
    if (userAddressInput) userAddressInput.value = userDetails.address || '';

    renderProducts();
    updateBadges();
    setupEventListeners();
    setupScrollReveal();
    renderCart();
    renderWishlist();

    orderTimerInterval = setInterval(updateTimers, 1000);
}

// Render Products
function renderProducts() {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const currentItems = filteredProducts.slice(start, end);

    productGrid.innerHTML = '';

    if (currentItems.length === 0) {
        productGrid.innerHTML = `<div class="col-span-full text-center py-10 text-xl text-secondary">No cakes found matching your search.</div>`;
    }

    currentItems.forEach((product, index) => {
        const isWishlisted = wishlist.some(item => item.id === product.id);
        const hasPremium = product.normalPrice !== product.premiumPrice;

        const card = document.createElement('div');
        card.className = `bg-card rounded-3xl overflow-hidden card-glow hover-lift flex flex-col reveal active shadow-sm border border-secondary/10`;
        card.style.transitionDelay = `${index * 0.1}s`;

        card.innerHTML = `
            <div class="relative h-64 overflow-hidden group">
                <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110">
                <div class="absolute top-4 left-4 bg-accent text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1">
                    <i class="ph-fill ph-gift"></i> ${product.freeItem}
                </div>
                <button onclick="toggleWishlist(${product.id})" class="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-highlight hover:text-primary transition-colors z-10 text-secondary">
                    <i class="ph-fill ph-heart text-xl ${isWishlisted ? 'text-red-500' : ''}"></i>
                </button>
            </div>
            <div class="p-6 flex flex-col flex-1">
                <h3 class="text-xl font-bold mb-2 font-serif text-primary">${product.name}</h3>
                
                ${hasPremium ? `
                <div class="flex items-center gap-2 mb-4">
                    <button class="price-toggle-btn active px-4 py-1.5 text-sm font-semibold rounded-full border-2 border-white shadow-lg bg-accent text-white transition-all duration-300 ease-in-out hover:bg-accentHover" data-id="${product.id}" data-type="normal">Normal</button>
                    <button class="price-toggle-btn px-4 py-1.5 text-sm font-semibold rounded-full border-2 border-transparent bg-[#F1ECE7] text-[#2C2C2C] transition-all duration-300 ease-in-out hover:bg-accentHover hover:text-white" data-id="${product.id}" data-type="premium">Premium</button>
                </div>
                ` : `<div class="h-[40px] mb-4 flex items-center"><span class="px-4 py-1.5 text-sm font-semibold rounded-full bg-[#F1ECE7] text-[#2C2C2C] border-2 border-transparent">Premium Only</span></div>`}
                
                <div class="mt-auto flex items-center justify-between">
                    <span class="text-2xl font-bold text-primary" id="price-display-${product.id}">₹${product.normalPrice}</span>
                    <button onclick="addToCart(${product.id})" class="w-12 h-12 bg-accent text-white rounded-full flex items-center justify-center hover:bg-accentHover transition-colors shadow-md hover-lift">
                        <i class="ph ph-plus text-xl font-bold"></i>
                    </button>
                </div>
            </div>
        `;
        productGrid.appendChild(card);
    });

    setupPriceToggles();
    renderPagination();
}

function setupPriceToggles() {
    document.querySelectorAll('.price-toggle-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = parseInt(e.target.dataset.id);
            const type = e.target.dataset.type;
            const product = products.find(p => p.id === productId);

            const container = e.target.parentElement;
            container.querySelectorAll('button').forEach(b => {
                b.classList.remove('bg-accent', 'text-white', 'border-white', 'shadow-lg', 'active');
                b.classList.add('bg-[#F1ECE7]', 'text-[#2C2C2C]', 'border-transparent');
            });
            e.target.classList.add('bg-accent', 'text-white', 'border-white', 'shadow-lg', 'active');
            e.target.classList.remove('bg-[#F1ECE7]', 'text-[#2C2C2C]', 'border-transparent');

            const priceDisplay = document.getElementById(`price-display-${productId}`);
            priceDisplay.textContent = `₹${type === 'normal' ? product.normalPrice : product.premiumPrice}`;
        });
    });
}

function renderPagination() {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    pageNumbers.innerHTML = '';

    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement('button');
        btn.className = `w-10 h-10 rounded-full flex items-center justify-center transition-colors ${i === currentPage ? 'bg-primary text-bg' : 'glass hover:bg-white/50 text-primary'}`;
        btn.textContent = i;
        btn.addEventListener('click', () => {
            currentPage = i;
            renderProducts();
            document.getElementById('cakes').scrollIntoView({ behavior: 'smooth' });
        });
        pageNumbers.appendChild(btn);
    }

    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages || totalPages === 0;
}

// Cart Logic
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    let selectedPrice = product.normalPrice;
    let selectedType = 'Normal';

    if (product.normalPrice !== product.premiumPrice) {
        const activeToggle = document.querySelector(`.price-toggle-btn.active[data-id="${productId}"]`);
        if (activeToggle && activeToggle.dataset.type === 'premium') {
            selectedPrice = product.premiumPrice;
            selectedType = 'Premium';
        }
    } else {
        selectedType = 'Premium';
    }

    const cartItemIndex = cart.findIndex(item => item.id === productId && item.type === selectedType);

    if (cartItemIndex > -1) {
        cart[cartItemIndex].quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: selectedPrice,
            image: product.image,
            type: selectedType,
            quantity: 1,
            freeItem: product.freeItem
        });
    }

    saveCart();
    renderCart();
    updateBadges();
    showToast(`Added ${product.name} to cart!`);
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    renderCart();
    updateBadges();
}

function updateQuantity(index, delta) {
    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
        removeFromCart(index);
    } else {
        saveCart();
        renderCart();
    }
}

function renderCart() {
    cartItemsContainer.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `<div class="text-center text-secondary mt-10">Your cart is empty</div>`;
        cartTotalEl.textContent = '₹0';
        checkoutBtn.disabled = true;
        checkoutBtn.classList.add('opacity-50', 'cursor-not-allowed');
        return;
    }

    checkoutBtn.disabled = false;
    checkoutBtn.classList.remove('opacity-50', 'cursor-not-allowed');

    cart.forEach((item, index) => {
        total += item.price * item.quantity;

        const div = document.createElement('div');
        div.className = 'flex gap-4 p-3 bg-white/40 rounded-2xl items-center text-primary';
        div.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="w-20 h-20 object-cover rounded-xl">
            <div class="flex-1">
                <h4 class="font-bold text-sm leading-tight">${item.name}</h4>
                <div class="text-xs text-secondary mb-1">${item.type} | +${item.freeItem}</div>
                <div class="font-bold">₹${item.price}</div>
            </div>
            <div class="flex flex-col items-center gap-2">
                <button onclick="removeFromCart(${index})" class="text-red-500 hover:bg-red-100 p-1 rounded-full transition-colors"><i class="ph ph-trash"></i></button>
                <div class="flex items-center gap-2 bg-white/60 rounded-full px-2 py-1">
                    <button onclick="updateQuantity(${index}, -1)" class="w-6 h-6 flex items-center justify-center hover:bg-white rounded-full">-</button>
                    <span class="text-sm font-bold w-4 text-center">${item.quantity}</span>
                    <button onclick="updateQuantity(${index}, 1)" class="w-6 h-6 flex items-center justify-center hover:bg-white rounded-full">+</button>
                </div>
            </div>
        `;
        cartItemsContainer.appendChild(div);
    });

    cartTotalEl.textContent = `₹${total}`;
}

// Wishlist Logic
function toggleWishlist(productId) {
    const index = wishlist.findIndex(item => item.id === productId);
    const product = products.find(p => p.id === productId);

    if (index > -1) {
        wishlist.splice(index, 1);
        showToast(`Removed ${product.name} from wishlist`);
    } else {
        wishlist.push(product);
        showToast(`Added ${product.name} to wishlist`);
    }

    saveWishlist();
    renderProducts();
    renderWishlist();
    updateBadges();
}

function renderWishlist() {
    wishlistItemsContainer.innerHTML = '';

    if (wishlist.length === 0) {
        wishlistItemsContainer.innerHTML = `<div class="text-center text-secondary mt-10 col-span-2 sm:col-span-1">Your wishlist is empty</div>`;
        return;
    }

    wishlist.forEach(item => {
        const div = document.createElement('div');
        div.className = 'bg-white/40 rounded-2xl overflow-hidden group text-primary';
        div.innerHTML = `
            <div class="relative h-32">
                <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover">
                <button onclick="toggleWishlist(${item.id})" class="absolute top-2 right-2 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center text-red-500 hover:bg-white">
                    <i class="ph-fill ph-heart"></i>
                </button>
            </div>
            <div class="p-3">
                <h4 class="font-bold text-sm mb-2 truncate">${item.name}</h4>
                <button onclick="addToCart(${item.id})" class="w-full py-1.5 text-xs bg-primary text-bg rounded-lg hover:bg-opacity-90">Add to Cart</button>
            </div>
        `;
        wishlistItemsContainer.appendChild(div);
    });
}

// Helpers
function saveCart() { localStorage.setItem('cakeCafeCart', JSON.stringify(cart)); }
function saveWishlist() { localStorage.setItem('cakeCafeWishlist', JSON.stringify(wishlist)); }

function updateBadges() {
    const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (totalCartItems > 0) {
        cartBadge.textContent = totalCartItems;
        cartBadge.classList.remove('opacity-0');
    } else {
        cartBadge.classList.add('opacity-0');
    }

    if (wishlist.length > 0) {
        wishlistBadge.textContent = wishlist.length;
        wishlistBadge.classList.remove('opacity-0');
    } else {
        wishlistBadge.classList.add('opacity-0');
    }
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'glass-dark text-white px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 transform translate-y-10 opacity-0 transition-all duration-300 z-50';
    toast.innerHTML = `<i class="ph-fill ph-check-circle text-accent text-xl"></i> ${message}`;
    toastContainer.appendChild(toast);
    setTimeout(() => { toast.classList.remove('translate-y-10', 'opacity-0'); }, 10);
    setTimeout(() => {
        toast.classList.add('translate-y-10', 'opacity-0');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Sidebar Controls
function openSidebar(element) {
    sidebarOverlay.classList.remove('hidden');
    setTimeout(() => {
        sidebarOverlay.classList.remove('opacity-0');
        element.classList.remove('translate-x-full', '-translate-x-full');
    }, 10);
    document.body.style.overflow = 'hidden';
}

function closeSidebars() {
    sidebarOverlay.classList.add('opacity-0');
    cartSidebar.classList.add('translate-x-full');
    wishlistSidebar.classList.add('-translate-x-full');
    ordersSidebar.classList.add('translate-x-full');
    setTimeout(() => {
        sidebarOverlay.classList.add('hidden');
        document.body.style.overflow = '';
    }, 300);
}

// Modal Controls
function openCustomModal() {
    customCakeModal.classList.remove('pointer-events-none');
    setTimeout(() => {
        customCakeModal.classList.remove('opacity-0');
        document.getElementById('custom-cake-content').classList.remove('scale-95');
    }, 10);
    document.body.style.overflow = 'hidden';
}

function closeCustomModal() {
    customCakeModal.classList.add('opacity-0');
    document.getElementById('custom-cake-content').classList.add('scale-95');
    setTimeout(() => {
        customCakeModal.classList.add('pointer-events-none');
        document.body.style.overflow = '';
    }, 300);
}

// Geolocation
function autoDetectLocation(addressInputElem) {
    if ("geolocation" in navigator) {
        addressInputElem.placeholder = "Detecting location...";
        navigator.geolocation.getCurrentPosition(async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            try {
                const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
                const data = await response.json();
                if (data && data.display_name) {
                    addressInputElem.value = data.display_name;
                    showToast("Location detected successfully!");
                } else {
                    addressInputElem.placeholder = "Enter full delivery address (Required)";
                    showToast("Could not resolve address. Please enter manually.");
                }
            } catch (err) {
                addressInputElem.placeholder = "Enter full delivery address (Required)";
                showToast("Network error. Please enter manually.");
            }
        }, (error) => {
            addressInputElem.placeholder = "Enter full delivery address (Required)";
            showToast("Location permission denied or unavailable.");
        });
    } else {
        showToast("Geolocation is not supported by your browser");
    }
}

// WhatsApp Checkout
function handleCheckout() {
    if (cart.length === 0) return;

    const name = userNameInput.value.trim();
    const phone = userPhoneInput.value.trim();
    const address = userAddressInput.value.trim();

    if (!name || !phone || !address) {
        showToast("Please complete your delivery details before placing order");
        return;
    }

    userDetails = { name, phone, address };
    localStorage.setItem('cakeCafeUser', JSON.stringify(userDetails));

    const selectedRadio = document.querySelector('input[name="payment-method"]:checked');
    if (!selectedRadio) {
        showToast("Please select a payment method.");
        return;
    }
    const paymentMethod = selectedRadio.value;

    let message = '';
    let total = 0;

    if (paymentMethod === 'cod') {
        message = `Hello, I want to place an order:\n\nName: ${userDetails.name}\nPhone: ${userDetails.phone}\nAddress: ${userDetails.address}\n\nOrder:\n\n`;
    } else {
        message = `Hello, I want to place an order:\n\nName: ${userDetails.name}\nPhone: ${userDetails.phone}\nAddress: ${userDetails.address}\n\nOrder:\n\n`;
    }

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        message += `* ${item.name} (${item.type}) x${item.quantity}\n  Total: ₹${itemTotal}\n`;
        if (item.freeItem) message += `  Gift: ${item.freeItem}\n`;
        message += `\n`;
    });

    message += `Total: ₹${total}\n`;

    if (paymentMethod === 'cod') {
        message += `Payment Mode: Cash on Delivery`;
    } else {
        message += `Payment Mode: UPI\nI have completed the payment. I will send screenshot.`;
    }

    // Save Active Order for tracking
    const newOrder = {
        id: Date.now().toString(),
        time: Date.now(),
        total: total,
        paymentMode: paymentMethod,
        items: [...cart],
        userDetails: { ...userDetails }
    };

    myOrders.push(newOrder);
    localStorage.setItem('cakeCafeOrders', JSON.stringify(myOrders));

    // Clear cart
    cart = [];
    saveCart();
    renderCart();
    updateBadges();
    closeSidebars();

    // Auto-open orders
    openSidebar(ordersSidebar);
    renderOrders();

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/919473322025?text=${encodedMessage}`;
    window.location.href = whatsappUrl;
}

// Custom Cake WhatsApp Submission
function handleCustomCakeSubmit(e) {
    e.preventDefault();
    const base = document.getElementById('custom-base').value;
    const size = document.getElementById('custom-size').value;
    const cream = document.getElementById('custom-cream').value;
    const messageOnCake = document.getElementById('custom-message').value;
    const instructions = document.getElementById('custom-instructions').value;
    const deliveryDate = document.getElementById('custom-date').value;

    const message = `Hello, I want a custom cake:
Base: ${base}
Size: ${size}
Cream: ${cream}
Message: ${messageOnCake || 'None'}
Instructions: ${instructions || 'None'}
Delivery Date: ${deliveryDate}`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/919473322025?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
    closeCustomModal();
    customCakeForm.reset();
}

// Order Tracking Logic
function renderOrders() {
    if (!ordersList) return;
    ordersList.innerHTML = '';

    if (myOrders.length === 0) {
        ordersList.innerHTML = `<div class="text-center text-secondary mt-10">You have no orders</div>`;
        return;
    }

    const sortedOrders = [...myOrders].sort((a, b) => b.time - a.time);

    sortedOrders.forEach(order => {
        const totalDurationSecs = 12 * 60;
        const elapsedSecs = Math.floor((Date.now() - order.time) / 1000);
        const remainingSecs = Math.max(0, totalDurationSecs - elapsedSecs);
        const displayMins = Math.floor(remainingSecs / 60).toString().padStart(2, '0');
        const displaySecsStr = (remainingSecs % 60).toString().padStart(2, '0');
        const progressPercent = Math.min((elapsedSecs / totalDurationSecs) * 100, 100);

        let statusTitle = "Preparing your cake";
        let statusIcon = "🍰";
        let canCancel = true;

        if (remainingSecs <= 0) {
            statusTitle = "Order Locked";
            statusIcon = "🔒";
            canCancel = false;
        } else if (remainingSecs < 9 * 60) {
            statusTitle = "Almost Ready";
            statusIcon = "🎂";
        }

        let itemsHtml = order.items.map(i => `<div class="text-xs text-secondary truncate">• ${i.name} (${i.type}) x${i.quantity}</div>`).join('');

        const card = document.createElement('div');
        card.className = "bg-white p-4 rounded-2xl border border-secondary/20 shadow-sm flex flex-col gap-3 relative";
        card.innerHTML = `
            <div class="flex justify-between items-start border-b border-secondary/10 pb-2 mb-1">
                <div class="flex items-center gap-2">
                    <div class="w-8 h-8 rounded-full bg-highlight flex items-center justify-center text-lg shadow-inner">${statusIcon}</div>
                    <div>
                        <h4 class="font-bold text-primary text-sm">${statusTitle}</h4>
                        <p class="text-[10px] text-secondary">${new Date(order.time).toLocaleString()}</p>
                    </div>
                </div>
                ${remainingSecs > 0 ? `<div class="order-timer-display px-2 py-1 bg-accent/10 text-accent text-xs font-bold rounded-lg" data-order-id="${order.id}">${displayMins}:${displaySecsStr}</div>` : `<div class="px-2 py-1 bg-gray-100 text-secondary text-xs font-bold rounded-lg">Locked</div>`}
            </div>
            
            ${remainingSecs > 0 ? `
            <div class="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                <div class="order-progress-bar bg-accent h-full transition-all duration-1000 ease-linear" data-order-id="${order.id}" style="width: ${progressPercent}%"></div>
            </div>` : ''}
            
            <div class="flex flex-col gap-1">
                <p class="text-xs font-bold text-primary">Items:</p>
                ${itemsHtml}
            </div>
            
            <div class="bg-gray-50 p-2 rounded-lg border border-secondary/10 mt-1">
                <p class="text-[10px] font-bold text-primary">Delivering to:</p>
                <p class="text-xs text-secondary line-clamp-2">${order.userDetails.name}, ${order.userDetails.address}</p>
            </div>
            
            <div class="flex justify-between items-center mt-2">
                <span class="font-bold text-primary">₹${order.total}</span>
                ${canCancel ? `<button onclick="cancelOrder('${order.id}')" class="text-xs font-bold text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg border border-red-200 transition-colors">Cancel Order</button>` : ''}
            </div>
        `;
        ordersList.appendChild(card);
    });
}

function updateTimers() {
    if (myOrders.length === 0) return;

    let needsRender = false;
    const totalDurationSecs = 12 * 60;

    myOrders.forEach(order => {
        const elapsedSecs = Math.floor((Date.now() - order.time) / 1000);
        const remainingSecs = Math.max(0, totalDurationSecs - elapsedSecs);

        if (remainingSecs === 0 && order._lastRemaining > 0) needsRender = true;
        if (remainingSecs === 9 * 60 && order._lastRemaining > 9 * 60) needsRender = true;

        order._lastRemaining = remainingSecs;

        if (remainingSecs > 0) {
            const displayMins = Math.floor(remainingSecs / 60).toString().padStart(2, '0');
            const displaySecsStr = (remainingSecs % 60).toString().padStart(2, '0');
            const progressPercent = Math.min((elapsedSecs / totalDurationSecs) * 100, 100);

            const timerEl = document.querySelector(`.order-timer-display[data-order-id="${order.id}"]`);
            if (timerEl) timerEl.textContent = `${displayMins}:${displaySecsStr}`;

            const progressEl = document.querySelector(`.order-progress-bar[data-order-id="${order.id}"]`);
            if (progressEl) progressEl.style.width = `${progressPercent}%`;
        }
    });

    if (needsRender) renderOrders();
}

function cancelOrder(orderId) {
    const orderIndex = myOrders.findIndex(o => o.id === orderId);
    if (orderIndex === -1) return;

    const order = myOrders[orderIndex];
    const elapsedSecs = Math.floor((Date.now() - order.time) / 1000);
    const totalDurationSecs = 12 * 60;
    const remainingSecs = totalDurationSecs - elapsedSecs;

    if (remainingSecs > 0) {
        let message = `Hello, I want to cancel my order:\n\n`;
        if (order.items) {
            order.items.forEach(item => {
                message += `* ${item.name} (${item.type}) x${item.quantity}\n`;
            });
        }
        message += `\nTotal: ₹${order.total}`;

        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/919473322025?text=${encodedMessage}`;

        myOrders.splice(orderIndex, 1);
        localStorage.setItem('cakeCafeOrders', JSON.stringify(myOrders));
        renderOrders();

        window.open(whatsappUrl, '_blank');
        showToast("Order cancelled successfully");
    } else {
        showToast("Order is locked and cannot be cancelled.");
        renderOrders();
    }
}

// Scroll Reveal
function setupScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    const revealOptions = { threshold: 0.15, rootMargin: "0px 0px -50px 0px" };
    const revealOnScroll = new IntersectionObserver(function (entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('active');
            observer.unobserve(entry.target);
        });
    }, revealOptions);

    reveals.forEach(reveal => {
        if (!reveal.classList.contains('active')) { revealOnScroll.observe(reveal); }
    });
}

// Navbar Scroll
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.querySelector('.glass').classList.replace('bg-white/20', 'bg-white/80');
        navbar.querySelector('.glass').classList.add('shadow-lg');
    } else {
        navbar.querySelector('.glass').classList.replace('bg-white/80', 'bg-white/20');
        navbar.querySelector('.glass').classList.remove('shadow-lg');
    }
});

// Event Listeners Setup
function setupEventListeners() {
    cartBtn.addEventListener('click', () => openSidebar(cartSidebar));
    closeCartBtn.addEventListener('click', closeSidebars);

    wishlistBtn.addEventListener('click', () => openSidebar(wishlistSidebar));
    closeWishlistBtn.addEventListener('click', closeSidebars);

    sidebarOverlay.addEventListener('click', closeSidebars);
    checkoutBtn.addEventListener('click', handleCheckout);

    // Payment Toggles
    paymentMethodRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === 'upi') {
                upiDetails.classList.remove('hidden');
                checkoutBtn.innerHTML = `I Have Paid <i class="ph-fill ph-check-circle text-xl"></i>`;
                checkoutBtn.className = "w-full py-3 bg-white border-2 border-accent text-accent rounded-xl font-bold hover:bg-accent/10 transition-colors shadow-sm flex items-center justify-center gap-2 mt-2";
            } else {
                upiDetails.classList.add('hidden');
                checkoutBtn.innerHTML = `Place Order (COD) <i class="ph-fill ph-whatsapp text-xl"></i>`;
                checkoutBtn.className = "w-full py-3 bg-primary text-bg rounded-xl font-semibold hover:bg-opacity-90 transition-all hover-lift flex items-center justify-center gap-2";
            }
        });
    });

    if (upiPayNowBtn) {
        upiPayNowBtn.addEventListener('click', (e) => {
            e.preventDefault();
            let total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            if (total === 0) return;
            const upiLink = `upi://pay?pa=9060062424-1@okbizaxis&pn=Cake%20Cafe&am=${total}&cu=INR`;

            const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
            if (isMobile) {
                window.location.href = upiLink;
            } else {
                alert("Please open on mobile or scan QR to pay via UPI.");
            }
        });
    }

    // Sidebar toggles
    if (ordersBtn) ordersBtn.addEventListener('click', () => { openSidebar(ordersSidebar); renderOrders(); });
    if (mobileOrdersBtn) mobileOrdersBtn.addEventListener('click', () => {
        mobileMenu.classList.add('translate-x-full');
        document.body.style.overflow = '';
        openSidebar(ordersSidebar);
        renderOrders();
    });
    if (closeOrdersBtn) closeOrdersBtn.addEventListener('click', closeSidebars);

    // Edit Address Modal
    if (closeEditAddressBtn) {
        closeEditAddressBtn.addEventListener('click', () => {
            editAddressModal.classList.add('opacity-0');
            document.getElementById('edit-address-content').classList.add('scale-95');
            setTimeout(() => {
                editAddressModal.classList.add('pointer-events-none');
            }, 300);
        });
    }

    if (editAddressForm) {
        editAddressForm.addEventListener('submit', (e) => {
            e.preventDefault();
            userDetails.name = editUserNameInput.value.trim();
            userDetails.phone = editUserPhoneInput.value.trim();
            userDetails.address = editUserAddressInput.value.trim();

            localStorage.setItem('cakeCafeUser', JSON.stringify(userDetails));

            if (myOrders.length > 0) {
                // Find latest order and update it (for legacy edit address modal, though we mostly use orders list now)
                myOrders[myOrders.length - 1].userDetails = { ...userDetails };
                localStorage.setItem('cakeCafeOrders', JSON.stringify(myOrders));
                renderOrders();
            }

            if (userNameInput) userNameInput.value = userDetails.name;
            if (userPhoneInput) userPhoneInput.value = userDetails.phone;
            if (userAddressInput) userAddressInput.value = userDetails.address;

            showToast("Delivery details updated successfully");
            closeEditAddressBtn.click();
        });
    }

    if (useLocationBtn) useLocationBtn.addEventListener('click', () => autoDetectLocation(userAddressInput));
    if (editUseLocationBtn) editUseLocationBtn.addEventListener('click', () => autoDetectLocation(editUserAddressInput));

    // Custom Cake
    customCakeTriggers.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            mobileMenu.classList.add('translate-x-full');
            document.body.style.overflow = '';
            openCustomModal();
        });
    });
    closeCustomModalBtn.addEventListener('click', closeCustomModal);
    customCakeModal.addEventListener('click', (e) => {
        if (e.target === customCakeModal) closeCustomModal();
    });
    customCakeForm.addEventListener('submit', handleCustomCakeSubmit);

    // Search
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        filteredProducts = products.filter(p => p.name.toLowerCase().includes(query));
        currentPage = 1;
        renderProducts();
    });

    // Mobile Menu
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.remove('translate-x-full');
        document.body.style.overflow = 'hidden';
    });

    closeMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.add('translate-x-full');
        document.body.style.overflow = '';
    });

    document.querySelectorAll('.mobile-link').forEach(link => {
        if (!link.classList.contains('custom-cake-trigger')) {
            link.addEventListener('click', () => {
                mobileMenu.classList.add('translate-x-full');
                document.body.style.overflow = '';
            });
        }
    });

    // Pagination Controls
    prevBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderProducts();
            document.getElementById('cakes').scrollIntoView({ behavior: 'smooth' });
        }
    });

    nextBtn.addEventListener('click', () => {
        const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
        if (currentPage < totalPages) {
            currentPage++;
            renderProducts();
            document.getElementById('cakes').scrollIntoView({ behavior: 'smooth' });
        }
    });
}

// Boot
document.addEventListener('DOMContentLoaded', init);
