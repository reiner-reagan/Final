// Background music toggle (speaker button, top-right corner of every page).
// The song streams from YouTube through its official embedded player:
// "Valorant Main Menu Lobby - Official Theme | Episode 2".
// Nothing loads from YouTube until someone turns the music on.
// The on/off choice and the song position are remembered between pages.
(function () {
  var VIDEO_ID = "S-ysSCOKQ-M";
  var VOLUME = 35;                       // 0–100
  var STORAGE_KEY = "valorant-cafe-music";

  var ICON_ON =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/>' +
    '<path class="wave wave--1" d="M16 8.5a4.5 4.5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
    '<path class="wave wave--2" d="M18.5 5.5a8.5 8.5 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var ICON_OFF =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/>' +
    '<path d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  // ---------- saved state ----------
  function loadState() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch (e) { return {}; }
  }
  function saveState(patch) {
    var state = loadState();
    for (var k in patch) state[k] = patch[k];
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  // ---------- button ----------
  var button = document.createElement("button");
  button.type = "button";
  button.className = "music-toggle";
  document.body.appendChild(button);

  var playing = false;
  function setButton(on) {
    playing = on;
    button.classList.toggle("is-on", on);
    button.innerHTML = on ? ICON_ON : ICON_OFF;
    button.setAttribute("aria-pressed", on ? "true" : "false");
    button.setAttribute("aria-label", on ? "Turn music off" : "Turn music on");
    button.title = on ? "Music: on" : "Music: off";
  }
  setButton(false);

  // ---------- YouTube player (created on demand) ----------
  var player = null;
  var playerReady = null; // a Promise once loading has started

  function loadPlayer() {
    if (playerReady) return playerReady;
    playerReady = new Promise(function (resolve) {
      var holder = document.createElement("div");
      holder.className = "music-player";
      holder.innerHTML = '<div id="music-player-frame"></div>';
      document.body.appendChild(holder);

      var previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        if (typeof previous === "function") previous();
        player = new YT.Player("music-player-frame", {
          width: 200,
          height: 200,
          videoId: VIDEO_ID,
          playerVars: { autoplay: 0, controls: 0, loop: 1, playlist: VIDEO_ID, playsinline: 1 },
          events: {
            onReady: function () {
              player.setVolume(VOLUME);
              var t = loadState().time;
              if (t) player.seekTo(t, true);
              resolve(player);
            },
            onStateChange: function (e) {
              if (e.data === YT.PlayerState.PLAYING) setButton(true);
              if (e.data === YT.PlayerState.PAUSED) setButton(false);
            }
          }
        });
      };
      var tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    });
    return playerReady;
  }

  function play() {
    setButton(true);
    saveState({ on: true });
    loadPlayer().then(function (p) { p.playVideo(); });
  }
  function pause() {
    setButton(false);
    saveState({ on: false });
    if (player && player.pauseVideo) {
      saveState({ time: player.getCurrentTime() });
      player.pauseVideo();
    }
  }

  button.addEventListener("click", function () {
    if (playing) pause(); else play();
  });

  // Remember where the song is, so the next page continues from there
  setInterval(function () {
    if (playing && player && player.getCurrentTime) saveState({ time: player.getCurrentTime() });
  }, 2000);
  window.addEventListener("pagehide", function () {
    if (player && player.getCurrentTime) saveState({ time: player.getCurrentTime() });
  });

  // Music was on before: keep it going on this page. Browsers often block sound
  // until the visitor interacts with the page, so if it doesn't start on its own,
  // it starts on their first click or key press.
  if (loadState().on) {
    loadPlayer().then(function (p) {
      p.playVideo();
      setTimeout(function () {
        if (p.getPlayerState() === YT.PlayerState.PLAYING) return;
        setButton(false);
        var resume = function (e) {
          document.removeEventListener("pointerdown", resume, true);
          document.removeEventListener("keydown", resume, true);
          if (e.target.closest && e.target.closest(".music-toggle")) return; // the button handles itself
          if (loadState().on) play();
        };
        document.addEventListener("pointerdown", resume, true);
        document.addEventListener("keydown", resume, true);
      }, 1500);
    });
  }
})();
