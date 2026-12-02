(function(){
  var shown = false;
  function showStartError(error){
    if(shown) return;
    shown = true;
    var detail = error && error.message ? error.message : String(error);
    var panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;z-index:9999;left:12px;right:12px;bottom:12px;padding:14px 16px;border:1px solid #ff6b7a;background:#20101a;color:#fff;border-radius:12px;font:600 13px/1.45 system-ui;text-align:center;box-shadow:0 12px 40px #000b';
    panel.setAttribute('role','alert');
    panel.textContent = 'Spielstart fehlgeschlagen: ' + detail.slice(0,240);
    document.body.appendChild(panel);
    console.error('UNDERGROUND SCOOTER RACING failed to start:', error);
  }
  window.__USR_SHOW_START_ERROR__ = showStartError;
  var script = document.createElement('script');
  script.src = './game.bundle.js?v=20261203c';
  script.async = true;
  script.onerror = function(){
    showStartError(new Error('Das lokale Spielpaket konnte nicht geladen oder geparst werden.'));
  };
  document.head.appendChild(script);
})();
