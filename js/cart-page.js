// Draws the cart page from the saved cart (see js/cart.js) and handles
// quantity changes, removing (with undo) and checkout.
(function () {
  var list = document.getElementById("cart-list");
  var empty = document.getElementById("cart-empty");
  var head = document.querySelector(".cart-items__head");
  var countLabel = document.getElementById("cart-count");
  var subtotalEl = document.getElementById("cart-subtotal");
  var totalEl = document.getElementById("cart-total");
  var checkoutBtn = document.getElementById("checkout-btn");
  var cartBody = document.querySelector(".cart__body");
  var orderPlaced = document.getElementById("order-placed");
  var toast = document.getElementById("undo-toast");
  var toastText = document.getElementById("undo-text");
  var undoBtn = document.getElementById("undo-btn");

  var lastRemoved = null;
  var toastTimer;

  function lineHTML(line) {
    var item = Cart.catalog[line.id];
    var food = item.kind === "food";
    return (
      '<li class="line" data-id="' + line.id + '">' +
        '<div class="line__info">' +
          '<div class="line__thumb' + (food ? " line__thumb--food" : "") + '"><img src="' + item.img + '" alt=""></div>' +
          '<div class="line__text">' +
            '<span class="line__kind">' + (food ? "FOOD" : "DRINK") + "</span>" +
            '<a class="line__name" href="' + item.page + '">' + item.name.toUpperCase() + "</a>" +
            '<span class="line__each">' + Cart.money(item.price) + " each</span>" +
          "</div>" +
        "</div>" +
        '<div class="line__qty">' +
          '<div class="stepper">' +
            '<button type="button" data-action="dec" aria-label="Decrease quantity of ' + item.name + '"' + (line.qty <= 1 ? " disabled" : "") + ">−</button>" +
            '<output aria-live="polite" aria-label="Quantity">' + line.qty + "</output>" +
            '<button type="button" data-action="inc" aria-label="Increase quantity of ' + item.name + '"' + (line.qty >= Cart.maxQty ? " disabled" : "") + ">+</button>" +
          "</div>" +
          '<button type="button" class="line__remove" data-action="remove" aria-label="Remove ' + item.name + ' from cart">Remove</button>' +
        "</div>" +
        '<div class="line__total">' + Cart.money(item.price * line.qty) + "</div>" +
      "</li>"
    );
  }

  function render() {
    var lines = Cart.lines();
    var count = Cart.count();
    var subtotal = Cart.subtotal();

    list.innerHTML = lines.map(lineHTML).join("");
    empty.hidden = lines.length > 0;
    head.hidden = lines.length === 0;
    countLabel.textContent = count + (count === 1 ? " ITEM" : " ITEMS");
    subtotalEl.textContent = Cart.money(subtotal);
    totalEl.textContent = Cart.money(subtotal);
    checkoutBtn.disabled = lines.length === 0;
  }

  // One listener for all the buttons in the list
  list.addEventListener("click", function (event) {
    var button = event.target.closest("button[data-action]");
    if (!button) return;
    var row = button.closest(".line");
    var id = row.dataset.id;
    var line = Cart.lines().find(function (l) { return l.id === id; });
    if (!line) return;

    if (button.dataset.action === "inc") {
      Cart.setQty(id, line.qty + 1);
      focusAfterRender(id, "inc");
    } else if (button.dataset.action === "dec") {
      Cart.setQty(id, line.qty - 1);
      focusAfterRender(id, "dec");
    } else if (button.dataset.action === "remove") {
      row.classList.add("is-leaving");
      setTimeout(function () {
        lastRemoved = Cart.remove(id);
        showUndo(Cart.catalog[id].name);
      }, 220);
    }
  });

  // Keep keyboard focus on the same +/− button after the list redraws
  function focusAfterRender(id, action) {
    var btn = list.querySelector('.line[data-id="' + id + '"] button[data-action="' + action + '"]');
    if (btn && !btn.disabled) btn.focus();
  }

  function showUndo(name) {
    toastText.textContent = "Removed " + name + ".";
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideUndo, 6000);
  }
  function hideUndo() {
    toast.hidden = true;
    lastRemoved = null;
  }
  undoBtn.addEventListener("click", function () {
    if (lastRemoved) Cart.restore(lastRemoved);
    hideUndo();
  });

  checkoutBtn.addEventListener("click", function () {
    if (!Cart.count()) return;
    Cart.clear();
    hideUndo();
    cartBody.hidden = true;
    orderPlaced.hidden = false;
    orderPlaced.focus();
  });

  // Redraw whenever the cart changes (here or in another tab)
  document.addEventListener("cart:change", render);
  render();
})();
