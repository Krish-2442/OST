// ===========================
// ElectroShop — checkout.js
// Checkout page JavaScript
// ===========================

// GST Rate (18%)
var GST_RATE = 0.18;

// Read cart from localStorage
var cartData = localStorage.getItem("electroshop_cart");
var cart = cartData ? JSON.parse(cartData) : [];

// DOM References
var billBody    = document.getElementById("bill-body");
var billSummary = document.getElementById("bill-summary");
var billTable   = document.getElementById("bill-table");

if (cart.length === 0) {
  // Cart is empty — show message
  billTable.style.display = "none";
  billSummary.innerHTML = '<p class="empty-cart-msg">Your cart is empty. Go back and add some items!</p>';
} else {
  // Build table rows for each cart item
  var subtotal = 0;

  for (var i = 0; i < cart.length; i++) {
    var item = cart[i];
    var itemTotal = item.price * item.qty;
    subtotal += itemTotal;

    var row = document.createElement("tr");
    row.innerHTML =
      '<td>' + (i + 1) + '</td>' +
      '<td>' + item.name + '</td>' +
      '<td>$' + item.price + '</td>' +
      '<td>' + item.qty + '</td>' +
      '<td>$' + itemTotal + '</td>';
    billBody.appendChild(row);
  }

  // Calculate GST and Grand Total
  var gstAmount  = subtotal * GST_RATE;
  var grandTotal = subtotal + gstAmount;

  // Build summary box
  billSummary.innerHTML =
    '<div class="bill-row">' +
      '<span>Subtotal</span>' +
      '<span>$' + subtotal.toFixed(2) + '</span>' +
    '</div>' +
    '<div class="bill-row">' +
      '<span>GST (18%)</span>' +
      '<span>$' + gstAmount.toFixed(2) + '</span>' +
    '</div>' +
    '<div class="bill-row total">' +
      '<span>Grand Total</span>' +
      '<span>$' + grandTotal.toFixed(2) + '</span>' +
    '</div>';
}
