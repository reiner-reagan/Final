// Shared shopping cart for every page.
// - Saves the cart in the browser (localStorage) so it survives page changes and refreshes.
// - Makes every "QUICK ADD" / "ADD TO CART" button (class .add-to-cart, with data-id) add the item.
// - Shows the item count badge on the header cart icon.
(function () {
  var STORAGE_KEY = "valorant-cafe-cart";

  // Everything on the menu. "id" matches the data-id on each add button.
  var CATALOG = {
    sage:    { name: "Sage’s Revive Refresher",                  kind: "drink", price: 8, img: "assets/menu/sage-drink.png",   page: "item-sage.html" },
    brim:    { name: "Brimmy Stimmy Latte",                      kind: "drink", price: 8, img: "assets/menu/brim-drink.png",   page: "item-brim.html" },
    gekko:   { name: "Gekko’s Ube Mosh-a",                       kind: "drink", price: 9, img: "assets/menu/gekko-drink.png",  page: "item-gekko.html" },
    fade:    { name: "Fade’s Nightfall Einspanner",              kind: "drink", price: 9, img: "assets/menu/fade-drink.png",   page: "item-fade.html" },
    reyna:   { name: "Reyna’s Soul Sip Majito (Non-Alc)",        kind: "drink", price: 9, img: "assets/menu/reyna-drink.png",  page: "item-reyna.html" },
    clove:   { name: "Clove’s Pick-Me-Up Sugar Cookie",          kind: "food",  price: 8, img: "assets/menu/clove-cookie.png", page: "item-clove.html" },
    jett:    { name: "Jett’e Cloudburst with a Chance of Kimbap", kind: "food", price: 8, img: "assets/menu/kimbap.png",       page: "item-jett.html" },
    yoru:    { name: "Yoru’s Dimensional Delight",               kind: "food",  price: 9, img: "assets/menu/kimbap.png",       page: "item-yoru.html" },
    chamber: { name: "Chamber’s Headhunter Croissant",           kind: "food",  price: 9, img: "assets/menu/chamber-food.png", page: "item-chamber.html" },
    omen:    { name: "Omen’s Shadow Macarons",                   kind: "food",  price: 9, img: "assets/menu/omen-food.png",    page: "item-omen.html" }
  };
  var MAX_QTY = 20;

  // ---------- storage (falls back to memory if the browser blocks it) ----------
  var memory = [];
  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (Array.isArray(saved)) {
        return saved.filter(function (line) { return CATALOG[line.id] && line.qty > 0; });
      }
    } catch (e) { /* ignore */ }
    return memory.slice();
  }
  function save(lines) {
    memory = lines.slice();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(lines)); } catch (e) { /* ignore */ }
    updateBadges();
    document.dispatchEvent(new CustomEvent("cart:change"));
  }

  // ---------- cart actions ----------
  // Lines are kept in the order they were first added: [{ id, qty }, ...]
  var Cart = {
    catalog: CATALOG,
    lines: load,
    count: function () {
      return load().reduce(function (sum, line) { return sum + line.qty; }, 0);
    },
    subtotal: function () {
      return load().reduce(function (sum, line) { return sum + CATALOG[line.id].price * line.qty; }, 0);
    },
    add: function (id, qty) {
      var lines = load();
      var line = lines.find(function (l) { return l.id === id; });
      if (line) line.qty = Math.min(MAX_QTY, line.qty + (qty || 1));
      else lines.push({ id: id, qty: qty || 1 });
      save(lines);
    },
    setQty: function (id, qty) {
      var lines = load();
      var line = lines.find(function (l) { return l.id === id; });
      if (!line) return;
      line.qty = Math.max(1, Math.min(MAX_QTY, qty));
      save(lines);
    },
    // Returns what was removed (and where) so it can be undone
    remove: function (id) {
      var lines = load();
      var index = lines.findIndex(function (l) { return l.id === id; });
      if (index === -1) return null;
      var removed = lines.splice(index, 1)[0];
      save(lines);
      return { line: removed, index: index };
    },
    restore: function (removed) {
      var lines = load().filter(function (l) { return l.id !== removed.line.id; });
      lines.splice(removed.index, 0, removed.line);
      save(lines);
    },
    clear: function () { save([]); },
    maxQty: MAX_QTY,
    money: function (n) { return "$" + n.toFixed(2); }
  };
  window.Cart = Cart;

  // ---------- header badge ----------
  function updateBadges() {
    var count = Cart.count();
    document.querySelectorAll(".cart-link").forEach(function (link) {
      var badge = link.querySelector(".cart-badge");
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "cart-badge";
        link.appendChild(badge);
      }
      badge.textContent = count > 99 ? "99+" : count;
      badge.hidden = count === 0;
      link.setAttribute("aria-label", "Shopping cart, " + count + (count === 1 ? " item" : " items"));
    });
  }

  // ---------- add buttons ----------
  document.querySelectorAll(".add-to-cart[data-id]").forEach(function (button) {
    var label = button.textContent;
    var timer;
    button.addEventListener("click", function () {
      Cart.add(button.dataset.id, 1);
      button.textContent = "ADDED!";
      button.classList.add("is-added");
      clearTimeout(timer);
      timer = setTimeout(function () {
        button.textContent = label;
        button.classList.remove("is-added");
      }, 1200);

      // Little bounce on the cart icon
      document.querySelectorAll(".cart-link").forEach(function (link) {
        link.classList.remove("is-bumped");
        void link.offsetWidth; // restart the animation
        link.classList.add("is-bumped");
      });
    });
  });

  // Keep badges in sync if the cart changes in another tab
  window.addEventListener("storage", function (e) {
    if (e.key === STORAGE_KEY) {
      updateBadges();
      document.dispatchEvent(new CustomEvent("cart:change"));
    }
  });

  updateBadges();
})();
