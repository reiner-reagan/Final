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
