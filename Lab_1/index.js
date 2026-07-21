// ===========================
// ElectroShop — index.js
// Main page JavaScript
// ===========================

// Product Data Array
var products = [
  { id: 1, name: "Smartphone",         emoji: "📱", price: 40000, img: "https://media.wired.com/photos/69a09a819c841fa3ea520edd/4:3/w_4676,h_3507,c_limit/Google%20Pixel%2010a%20SOURCE%20Julian%20Chokkattu.jpg" },
  { id: 2, name: "Laptop",             emoji: "💻", price: 70000, img: "https://m.media-amazon.com/images/I/510uTHyDqGL._AC_UF1000,1000_QL80_.jpg" },
  { id: 3, name: "Wireless Headphones", emoji: "🎧", price: 5000, img: "https://sony.scene7.com/is/image/sonyglobalsolutions/WH1000XM6_Primary_image_Sand-pink?$primaryshotPreset$&fmt=png-alpha" },
  { id: 4, name: "Smartwatch",          emoji: "⌚", price: 10500, img: "https://gourban.in/cdn/shop/files/Pulse.jpg?v=1749553994&width=2048" },
  { id: 5, name: "Tablet",             emoji: "📟", price: 54000, img: "https://cdn.thewirecutter.com/wp-content/media/2025/04/BEST-TABLETS-2048px-3x2-1.jpg?auto=webp&quality=75&crop=4:3,smart&width=1024" },
  { id: 6, name: "Bluetooth Speaker",   emoji: "🔊", price:  19000, img: "https://media-ik.croma.com/Croma%20Assets/Entertainment/Speakers%20and%20Media%20Players/Images/251614_0_ghxuff.png" }
];

// Cart Array
var cart = [];

// DOM References
var loginOverlay = document.getElementById("login-overlay");
var mainContent  = document.getElementById("main-content");
var loginBtn     = document.getElementById("login-btn");
var cartBadge    = document.getElementById("cart-badge");
var cartDropdown = document.getElementById("cart-dropdown");
var cartList     = document.getElementById("cart-list");
var cartIcon     = document.getElementById("cart-icon");
var productGrid  = document.getElementById("product-grid");

// ========================================
// 1. LOGIN LOGIC
// ========================================

// Check if user already logged in (so returning from checkout skips login)
if (sessionStorage.getItem("loggedIn") === "true") {
  loginOverlay.classList.add("hidden");
  mainContent.classList.add("visible");
}

loginBtn.addEventListener("click", function () {
  var user = document.getElementById("username").value.trim();
  var pass = document.getElementById("password").value.trim();

  if (user === "" || pass === "") {
    alert("Please fill in all fields");
    return;
  }

  // Save login state so user doesn't see login again when returning
  sessionStorage.setItem("loggedIn", "true");

  loginOverlay.classList.add("hidden");
  setTimeout(function () {
    mainContent.classList.add("visible");
  }, 300);
});

// Press Enter on password field to submit
document.getElementById("password").addEventListener("keydown", function (e) {
  if (e.key === "Enter") loginBtn.click();
});

// ========================================
// 2. RENDER PRODUCT CARDS
// ========================================
function renderProducts() {
  for (var i = 0; i < products.length; i++) {
    var product = products[i];
    var card = document.createElement("div");
    card.className = "product-card";

    card.innerHTML =
      '<img src="' + product.img + '" alt="' + product.name + '" />' +
      '<div class="card-body">' +
        '<h3>' + product.emoji + ' ' + product.name + '</h3>' +
        '<p class="price">$' + product.price + '</p>' +
        '<div class="qty-controls">' +
          '<button class="qty-btn qty-minus" data-id="' + product.id + '">−</button>' +
          '<span class="qty-display" id="qty-' + product.id + '">0</span>' +
          '<button class="qty-btn qty-plus" data-id="' + product.id + '">+</button>' +
        '</div>' +
        '<div class="btn-row">' +
          '<button class="btn-cart" data-id="' + product.id + '">Add to Cart</button>' +
          '<button class="btn-buy" data-id="' + product.id + '">Buy Now</button>' +
        '</div>' +
      '</div>';

    productGrid.appendChild(card);
  }
}

renderProducts();

// ========================================
// 3. CART FUNCTIONALITY
// ========================================

// Event Delegation on product grid
productGrid.addEventListener("click", function (e) {
  var target = e.target;
  var id = Number(target.getAttribute("data-id"));

  // + button increases quantity display
  if (target.classList.contains("qty-plus")) {
    var qtyEl = document.getElementById("qty-" + id);
    qtyEl.textContent = Number(qtyEl.textContent) + 1;
  }

  // − button decreases quantity display (minimum 0)
  if (target.classList.contains("qty-minus")) {
    var qtyEl = document.getElementById("qty-" + id);
    var current = Number(qtyEl.textContent);
    if (current > 0) {
      qtyEl.textContent = current - 1;
    }
  }

  // Add to Cart button
  if (target.classList.contains("btn-cart")) {
    var qtyEl = document.getElementById("qty-" + id);
    var qty = Number(qtyEl.textContent);

    if (qty === 0) {
      alert("Please select quantity using + button first!");
      return;
    }

    addToCart(id, qty);
    qtyEl.textContent = "0";
    alert("Added to cart!");
  }

  // Buy Now — add to cart then redirect to checkout
  if (target.classList.contains("btn-buy")) {
    var qtyEl = document.getElementById("qty-" + id);
    var qty = Number(qtyEl.textContent);
    if (qty === 0) qty = 1;

    addToCart(id, qty);
    qtyEl.textContent = "0";
    saveCart();
    window.location.href = "checkout.html";
  }
});

// Add item to cart array
function addToCart(productId, qty) {
  var existing = null;
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].id === productId) {
      existing = cart[i];
      break;
    }
  }

  if (existing) {
    existing.qty += qty;
  } else {
    var product = null;
    for (var i = 0; i < products.length; i++) {
      if (products[i].id === productId) {
        product = products[i];
        break;
      }
    }
    cart.push({ id: product.id, name: product.name, price: product.price, qty: qty });
  }

  saveCart();
  updateCartUI();
}

// Remove item from cart by product id
function removeFromCart(productId) {
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].id === productId) {
      cart[i].qty -= 1;
      // If quantity reaches 0, remove item from array
      if (cart[i].qty <= 0) {
        cart.splice(i, 1);
      }
      break;
    }
  }
  saveCart();
  updateCartUI();
}

// Save cart to localStorage
function saveCart() {
  localStorage.setItem("electroshop_cart", JSON.stringify(cart));
}

// Load cart from localStorage and sync card quantity displays
function loadCart() {
  var saved = localStorage.getItem("electroshop_cart");
  if (saved) {
    cart = JSON.parse(saved);
    updateCartUI();
    // Sync the quantity displays on product cards with cart data
    syncCardDisplays();
  }
}

// Sync product card qty displays with current cart contents
function syncCardDisplays() {
  for (var i = 0; i < products.length; i++) {
    var qtyEl = document.getElementById("qty-" + products[i].id);
    if (qtyEl) {
      // Find this product in cart
      var cartQty = 0;
      for (var j = 0; j < cart.length; j++) {
        if (cart[j].id === products[i].id) {
          cartQty = cart[j].qty;
          break;
        }
      }
      qtyEl.textContent = cartQty;
    }
  }
}

// Update cart badge and dropdown list
function updateCartUI() {
  var totalItems = 0;
  for (var i = 0; i < cart.length; i++) {
    totalItems += cart[i].qty;
  }
  cartBadge.textContent = totalItems;

  if (cart.length === 0) {
    cartList.innerHTML = '<li class="cart-empty">Cart is empty</li>';
    return;
  }

  cartList.innerHTML = "";
  for (var i = 0; i < cart.length; i++) {
    var item = cart[i];
    var li = document.createElement("li");
    li.innerHTML = '<span>' + item.name + ' x ' + item.qty + '</span><span>$' + (item.price * item.qty) + '</span>';
    cartList.appendChild(li);
  }
}

// Toggle cart dropdown
cartIcon.addEventListener("click", function (e) {
  e.stopPropagation();
  cartDropdown.classList.toggle("open");
});

// Close dropdown when clicking anywhere else
document.addEventListener("click", function () {
  cartDropdown.classList.remove("open");
});

// Smooth scroll for navigation links
var navLinks = document.querySelectorAll(".nav-links a");
for (var i = 0; i < navLinks.length; i++) {
  navLinks[i].addEventListener("click", function (e) {
    e.preventDefault();
    var targetId = this.getAttribute("href").substring(1);
    var targetEl = document.getElementById(targetId);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: "smooth" });
    }

    // Update active link
    for (var j = 0; j < navLinks.length; j++) {
      navLinks[j].classList.remove("active");
    }
    this.classList.add("active");
  });
}

// Load cart on page load
loadCart();
