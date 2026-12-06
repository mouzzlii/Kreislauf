(function(){
  var shown = false;
  var phase = 'loading self-contained browser bundle';
  function errorDetails(error) {
    if (error && error.stack) return String(error.stack);
    if (error && error.message) return String(error.message);
    return String(error);
  }
  function showStartError(error, source) {
    if (shown) return;
    shown = true;
    var detail = errorDetails(error);
    window.__USR_BOOT_ERROR__ = detail;
    window.__USR_BOOT_STAGE__ = 'failed: ' + (source || phase);
    var panel = document.createElement('pre');
    panel.style.cssText = 'position:fixed;z-index:99999;left:10px;right:10px;bottom:10px;max-height:48vh;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;padding:14px 16px;border:1px solid #ff6b7a;background:#20101a;color:#fff;border-radius:12px;font:600 12px/1.45 monospace;text-align:left;box-shadow:0 12px 40px #000b';
    panel.setAttribute('role', 'alert');
    panel.textContent = 'SPIELSTART FEHLGESCHLAGEN\nPhase: ' + (source || phase) + '\n' + detail.slice(0, 1800);
    (document.body || document.documentElement).appendChild(panel);
    console.error('UNDERGROUND SCOOTER RACING failed to start [' + (source || phase) + ']:', error);
  }
  window.__USR_SHOW_START_ERROR__ = showStartError;
  window.addEventListener('error', function(event) {
    if (event && event.target && event.target !== window) {
      var target = event.target;
      showStartError(new Error('Ressource konnte nicht geladen werden: ' + (target.src || target.href || target.tagName || 'unbekannt')), 'resource-load');
      return;
    }
    showStartError(event && event.error ? event.error : new Error(event && event.message ? event.message : 'Unbekannter JavaScript-Fehler'), 'window-error');
  });
  window.addEventListener('unhandledrejection', function(event) {
    showStartError(event && event.reason ? event.reason : new Error('Unbehandelte Promise-Ablehnung'), 'unhandled-rejection');
  });
  var script = document.createElement('script');
  script.src = './game.bundle.js?v=20261206e';
  script.async = true;
  script.onload = function() {
    phase = 'bundle loaded; waiting for first successful render';
    window.__USR_BOOT_STAGE__ = phase;
    setTimeout(function() {
      if (!window.__USR_GAME_BOOTED__) showStartError(new Error('Das Spiel hat innerhalb von 20 Sekunden keinen ersten erfolgreichen Bildaufbau abgeschlossen.'), 'startup-timeout');
    }, 20000);
  };
  script.onerror = function() {
    showStartError(new Error('Die lokale Datei game.bundle.js konnte nicht geladen werden.'), 'bundle-load');
  };
  document.head.appendChild(script);
})();
