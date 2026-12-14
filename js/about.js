// About page map, styled to match the cafe's colors (see .map rules in css/about.css).
(function () {
  if (!window.L) return; // Leaflet failed to load (e.g. offline): the gray box stays

  var cafe = [34.0622224, -118.2939969]; // 3287 Wilshire Blvd B, Los Angeles

  var map = L.map("map", {
    center: cafe,
    zoom: 16,
    scrollWheelZoom: false // so scrolling the page doesn't get stuck zooming the map
  });

  // Light gray street map (no API key needed), tinted with CSS in about.css
  var esri = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/";
  L.tileLayer(esri + "World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 16,
    className: "map-tiles-base",
    attribution: "Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors"
  }).addTo(map);
  // Street names on top
  L.tileLayer(esri + "World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 16,
    className: "map-tiles-labels"
  }).addTo(map);

  var pin = L.divIcon({
    className: "map-pin",
    html: '<span class="map-pin__dot"></span>',
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -38]
  });

  L.marker(cafe, { icon: pin, title: "Valorant Cafe" })
    .addTo(map)
    .bindPopup(
      '<strong class="map-popup__title">VALORANT CAFE</strong>' +
      '<span class="map-popup__address">3287 Wilshire Blvd B<br>Los Angeles, CA 90010</span>' +
      '<a class="map-popup__link" target="_blank" rel="noopener" ' +
      'href="https://www.google.com/maps/dir/?api=1&destination=3287+Wilshire+Blvd+B,+Los+Angeles,+CA+90010">GET DIRECTIONS</a>'
    )
    .openPopup();

  // The page is shrunk with CSS zoom on small screens; tell Leaflet to re-measure.
  window.addEventListener("resize", function () { map.invalidateSize(); });
})();

// The top part (header + banner) scrolls normally until its bottom edge reaches
// the bottom of the window, then holds still while the red box slides over it.
(function () {
  var top = document.querySelector(".about-top");
  var TOP_HEIGHT = 1068;
  var ticking = false;

  function update() {
    ticking = false;
    // The page may be shrunk (see scale.js), so convert screen pixels to page pixels
    var scale = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--scale")) || 1;
    var scrolled = window.scrollY / scale;
    var windowHeight = window.innerHeight / scale;
    var holdFrom = Math.max(0, TOP_HEIGHT - windowHeight); // when the bottom edge lines up
    var offset = Math.min(Math.max(0, scrolled - holdFrom), TOP_HEIGHT);
    top.style.transform = "translateY(" + offset + "px)";
  }

  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener("resize", update);
  update();
})();
