(function(){
  if(window.__USR_BOOT_PROMISE__) return;
  window.__USR_BOOT_PROMISE__ = import('./game.js?v=20261207p2').then(function(){
    if(!window.__USR_GAME_BOOTED__) throw new Error('Game module loaded but did not finish initialization.');
  }).catch(function(error){
    window.__USR_BOOT_ERROR__ = error && error.stack ? error.stack : String(error);
    console.error('UNDERGROUND SCOOTER RACING failed to start:', error);
    var message = document.createElement('div');
    message.style.cssText = 'position:fixed;z-index:99;left:12px;right:12px;bottom:12px;padding:12px 16px;border:1px solid #ff6b7a;background:#20101a;color:#fff;border-radius:12px;font:600 13px system-ui;text-align:center';
    message.setAttribute('role','alert');
    var detail = error && error.message ? error.message : String(error);
    message.textContent = 'Spielstart fehlgeschlagen: ' + detail.slice(0,180);
    document.body.appendChild(message);
  });
})();