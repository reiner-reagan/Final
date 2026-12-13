// "Add to cart" buttons: show quick feedback when clicked.
// (Saving items for the Shopping Cart page will come when that page is built.)
(function () {
  document.querySelectorAll(".add-to-cart").forEach(function (button) {
    var label = button.textContent;
    var timer;
    button.addEventListener("click", function () {
      button.textContent = "ADDED!";
      button.classList.add("is-added");
      clearTimeout(timer);
      timer = setTimeout(function () {
        button.textContent = label;
        button.classList.remove("is-added");
      }, 1200);
    });
  });
})();
