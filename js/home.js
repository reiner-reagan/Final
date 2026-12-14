// Home page photo carousel. Add more <img class="carousel__slide"> tags
// in index.html and the arrows will cycle through them.
(function () {
  var slides = document.querySelectorAll(".carousel__slide");
  var current = 0;

  function show(index) {
    slides[current].classList.remove("is-active");
    current = (index + slides.length) % slides.length;
    slides[current].classList.add("is-active");
  }

  document.querySelector(".arrow--left").addEventListener("click", function () { show(current - 1); });
  document.querySelector(".arrow--right").addEventListener("click", function () { show(current + 1); });
})();

// Hold the hero still while the red section scrolls up over it.
(function () {
  var hero = document.querySelector(".hero");
  var HERO_HEIGHT = 756;
  var ticking = false;

  function update() {
    ticking = false;
    // The page may be shrunk (see scale.js), so convert screen pixels to page pixels
    var scale = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--scale")) || 1;
    var offset = Math.min(window.scrollY / scale, HERO_HEIGHT);
    hero.style.transform = "translateY(" + offset + "px)";
  }

  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener("resize", update);
  update();
})();

// Player card, drink and Clove smoke slide in from the left, Killjoy from the right,
// the first time each one's top edge scrolls 80% of the way up the screen.
(function () {
  var page = document.querySelector(".home");
  page.classList.add("js-slide");

  // [element that decides when, elements that slide in]
  var groups = [
    [document.querySelector(".player-card"), [".player-card", ".drink-shown"]],
    [document.querySelector(".killjoy"), [".killjoy"]],
    [document.querySelector(".clove-smoke"), [".clove-smoke"]]
  ];

  function check() {
    groups = groups.filter(function (group) {
      // Sliding sideways doesn't change the top edge, so this works mid-animation too
      if (group[0].getBoundingClientRect().top > window.innerHeight * 0.8) return true;
      group[1].forEach(function (sel) { document.querySelector(sel).classList.add("is-in"); });
      return false; // done, stop checking this one
    });
    if (!groups.length) window.removeEventListener("scroll", onScroll);
  }

  var ticking = false;
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; check(); }); }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  check();
})();
