// Shrinks the 1440px design to fit narrower windows.
(function () {
  var DESIGN_WIDTH = 1440;
  function fit() {
    var scale = Math.min(1, document.documentElement.clientWidth / DESIGN_WIDTH);
    document.documentElement.style.setProperty("--scale", scale);
  }
  fit();
  window.addEventListener("resize", fit);
})();
