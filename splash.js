/* Abertura animada do Cacto UGC: aparece toda vez que o app abre e some em ~2,6s (toque pula) */
(function(){
  if (window.__cactoSplash) return; window.__cactoSplash = true;
  /* depois de entrar/sair da conta a página recarrega: não repete a abertura */
  try { if (sessionStorage.getItem('cacto-skip-splash')) { sessionStorage.removeItem('cacto-skip-splash'); return; } } catch (e) {}
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* época de Natal (1º de dezembro a 6 de janeiro): o cacto da abertura usa gorro de Papai Noel */
  var d0 = new Date(), natal = d0.getMonth() === 11 || (d0.getMonth() === 0 && d0.getDate() <= 6);
  var HAT = '<path d="M61.3 40 Q68.3 -35.7 110.6 -30.4 Q145.8 -25.1 154.6 13.6 Q131.7 -4.0 138.7 40Z" fill="#E2453C"/><path d="M89.4 -14.6 Q117.6 -25.1 138.7 -9.3" stroke="#F07A6E" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/><rect x="56.0" y="31.2" width="88.0" height="17.6" rx="8.8" fill="#FFFFFF" stroke="#E4E9EC" stroke-width="1.2"/><circle cx="154.6" cy="15.6" r="9.7" fill="#FFFFFF" stroke="#E4E9EC" stroke-width="1.2"/>';
  var css = '' +
  '#cacto-splash{position:fixed;inset:0;z-index:99999;background:#EEF4EC;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;transition:opacity .5s ease,visibility .5s;font-family:Fredoka,Nunito,system-ui,sans-serif}' +
  '#cacto-splash.out{opacity:0;visibility:hidden}' +
  '#cacto-splash .stage{position:relative;width:170px;height:200px}' +
  '#cacto-splash svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}' +
  '#cacto-splash .pot{opacity:0;transform:translateY(24px);animation:cs-pot .5s .1s cubic-bezier(.2,.9,.3,1.2) forwards}' +
  '#cacto-splash .plant{transform-origin:50% 76%;transform:scale(.2,0);animation:cs-grow .8s .45s cubic-bezier(.3,1.5,.5,1) forwards}' +
  '#cacto-splash .face{opacity:0;animation:cs-fade .3s 1.1s forwards}' +
  '#cacto-splash .blink{transform-origin:50% 50%;animation:cs-blink 2.4s 1.6s infinite}' +
  '#cacto-splash .flower{transform-box:view-box;transform:scale(0);animation:cs-pop .4s 1.3s cubic-bezier(.3,1.8,.5,1) forwards}' +
  '#cacto-splash .hat{opacity:0;transform:translateY(-36px);animation:cs-hat .55s 1.2s cubic-bezier(.3,1.6,.5,1) forwards}' +
  '#cacto-splash .drop{opacity:0;animation:cs-drop .7s ease-in forwards}' +
  '#cacto-splash .d1{animation-delay:.25s}#cacto-splash .d2{animation-delay:.55s}' +
  '#cacto-splash .name{font-weight:600;font-size:44px;color:#3D7F4C;letter-spacing:.5px;opacity:0;transform:translateY(12px);animation:cs-up .5s 1.4s ease-out forwards}' +
  '#cacto-splash .tag{font-family:Nunito,system-ui,sans-serif;font-weight:700;font-size:14px;color:#5D6D61;letter-spacing:2px;text-transform:uppercase;opacity:0;animation:cs-fade .5s 1.7s forwards}' +
  '@keyframes cs-pot{to{opacity:1;transform:none}}' +
  '@keyframes cs-grow{to{transform:none}}' +
  '@keyframes cs-fade{to{opacity:1}}' +
  '@keyframes cs-up{to{opacity:1;transform:none}}' +
  '@keyframes cs-pop{to{transform:scale(1)}}' +
  '@keyframes cs-hat{to{opacity:1;transform:none}}' +
  '@keyframes cs-blink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}' +
  '@keyframes cs-drop{0%{opacity:0;transform:translateY(-70px)}20%{opacity:1}85%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(8px) scale(1.3,.4)}}' +
  '@media (prefers-reduced-motion: reduce){#cacto-splash *{animation-duration:.01s!important;animation-delay:0s!important}}';
  /* Coroa de flores da fase final (igual à do app): 7 florzinhas no topo da cabeça */
  function crown(){
    var cols = ['#FF7FA8','#B996F2','#FFF4F7'], cx = 100, R = 44, hc = 34 + R, s = '';
    for (var i = 0; i < 7; i++){
      var a = (-165 + i * 25) * Math.PI / 180, x = cx + (R + 1) * Math.cos(a), y = hc + (R + 1) * Math.sin(a), f = '';
      if (i % 2 === 0){ var lx = x + (i < 3 ? -7 : 7), ly = y + 6; f += '<ellipse cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" rx="8" ry="4" fill="#3D7F4C" transform="rotate(' + (i < 3 ? -30 : 30) + ' ' + lx.toFixed(1) + ' ' + ly.toFixed(1) + ')"/>'; }
      for (var p = 0; p < 5; p++){ var b = -Math.PI / 2 + p * 2 * Math.PI / 5; f += '<circle cx="' + (x + 6.6 * Math.cos(b)).toFixed(1) + '" cy="' + (y + 6.6 * Math.sin(b)).toFixed(1) + '" r="5.8" fill="' + cols[i % 3] + '"' + (i % 3 === 2 ? ' stroke="#F2C9D6" stroke-width="1"' : '') + '/>'; }
      f += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4.3" fill="#FFC24A"/>';
      s += '<g class="flower" style="transform-origin:' + x.toFixed(1) + 'px ' + y.toFixed(1) + 'px;animation-delay:' + (1.25 + i * 0.08).toFixed(2) + 's">' + f + '</g>';
    }
    return s;
  }
  var svg = '' +
  '<svg viewBox="0 0 200 236" aria-hidden="true">' +
  '<g class="drop d1"><path d="M70 40 C70 40 62 52 62 57 a8 8 0 0 0 16 0 C78 52 70 40 70 40Z" fill="#1F8FE0"/></g>' +
  '<g class="drop d2"><path d="M132 28 C132 28 125 39 125 43 a7 7 0 0 0 14 0 C139 39 132 28 132 28Z" fill="#1F8FE0"/></g>' +
  '<g class="plant">' +
    '<rect x="28" y="96" width="40" height="22" rx="11" fill="#5DAA6B"/><rect x="25" y="58" width="22" height="60" rx="11" fill="#5DAA6B"/>' +
    '<rect x="132" y="96" width="40" height="22" rx="11" fill="#5DAA6B"/><rect x="153" y="58" width="22" height="60" rx="11" fill="#5DAA6B"/>' +
    '<rect x="56" y="34" width="88" height="150" rx="44" fill="#5DAA6B"/>' +
    '<path d="M78 100 V176 M122 100 V176" stroke="#93D59F" stroke-width="5" stroke-linecap="round" opacity=".7"/>' +
    '<g class="face"><g class="blink"><circle cx="86" cy="74" r="5.5" fill="#1D2921"/><circle cx="114" cy="74" r="5.5" fill="#1D2921"/></g>' +
    '<path d="M93 86 Q100 94 107 86" stroke="#1D2921" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '<circle cx="75" cy="86" r="6" fill="#FF9FB2" opacity=".75"/><circle cx="125" cy="86" r="6" fill="#FF9FB2" opacity=".75"/></g>' +
  '</g>' +
  (natal ? '<g class="hat">' + HAT + '</g>' : crown()) +
  '<g class="pot"><path d="M42 176 H158 L148 232 H52 Z" fill="#F6A9B9"/><rect x="36" y="166" width="128" height="20" rx="7" fill="#EC8399"/>' +
  '<path d="M100 205 c-5 -7 -13 -1 -7 6 l7 7 l7 -7 c6 -7 -2 -13 -7 -6z" fill="#FFE3EA"/></g>' +
  '</svg>';
  function start(){
    var root = document.body || document.documentElement;
    var st = document.createElement('style'); st.textContent = css; (document.head || root).appendChild(st);
    var el = document.createElement('div'); el.id = 'cacto-splash'; el.setAttribute('role','img'); el.setAttribute('aria-label','Cacto UGC');
    el.innerHTML = '<div class="stage">' + svg + '</div><div class="name">Cacto</div><div class="tag">seu jardim de UGC</div>';
    root.appendChild(el);
    var done = false;
    function close(){ if (done) return; done = true; el.classList.add('out'); setTimeout(function(){ el.remove(); }, 600); }
    el.addEventListener('click', close);
    setTimeout(close, reduce ? 900 : 2900);
  }
  start();
})();
