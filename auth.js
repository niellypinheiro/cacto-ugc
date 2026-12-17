/* Cadastro e login do Cacto UGC (e-mail + senha) com Supabase.
   - Cobre o app até a pessoa entrar; depois some.
   - O progresso do app (localStorage "broto-ugc-v1") é guardado na conta e volta em qualquer celular. */
(function(){
  var SUPABASE_URL = 'https://qpbqiclywkrxaxpejzxg.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_K6QLauTD179fkW-j80lXYg_HlDbQ4Ex'; /* chave pública: pode ficar no site (a tabela tem RLS) */
  var KEY = 'broto-ugc-v1', OWNER = 'cacto-owner', SKIP = 'cacto-skip-splash';
  var sb = null, user = null, lastPushed = null, recovering = false;

  window.cactoAuth = { email: null, sair: sair };

  /* ---------- visual ---------- */
  var css = '' +
  '#cacto-auth{position:fixed;inset:0;z-index:99990;background:#EEF4EC;overflow:auto;font-family:Nunito,system-ui,sans-serif;color:#1D2921;-webkit-font-smoothing:antialiased}' +
  '#cacto-auth .wrap{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:32px 22px calc(32px + env(safe-area-inset-bottom))}' +
  '#cacto-auth .card{width:100%;max-width:380px;background:#fff;border-radius:28px;padding:28px 22px 22px;box-shadow:0 10px 30px rgba(30,60,40,.13);display:none}' +
  '#cacto-auth.ready .card{display:block;animation:ca-in .45s cubic-bezier(.2,.9,.3,1.1)}' +
  '#cacto-auth .logo{display:block;width:84px;height:84px;margin:0 auto 6px}' +
  '#cacto-auth h1{font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:26px;text-align:center;margin:4px 0 4px;color:#3D7F4C}' +
  '#cacto-auth .sub{text-align:center;color:#5D6D61;font-size:15px;margin:0 0 18px;line-height:1.4}' +
  '#cacto-auth .ca-tabs{display:flex;background:#E4EDE1;border-radius:999px;padding:4px;margin-bottom:18px}' +
  '#cacto-auth .ca-tabs button{flex:1;border:0;background:transparent;border-radius:999px;padding:10px 0;font:700 15px Nunito,sans-serif;color:#5D6D61;cursor:pointer}' +
  '#cacto-auth .ca-tabs button.on{background:#fff;color:#3D7F4C;box-shadow:0 2px 8px rgba(30,60,40,.12)}' +
  '#cacto-auth label{display:block;font-weight:800;font-size:13px;color:#5D6D61;margin:12px 0 6px;letter-spacing:.3px}' +
  '#cacto-auth .field{position:relative}' +
  '#cacto-auth input{width:100%;box-sizing:border-box;border:2px solid #D4E0D1;background:#F7FAF6;border-radius:16px;padding:14px 16px;font:600 16px Nunito,sans-serif;color:#1D2921;outline:none;transition:border-color .2s}' +
  '#cacto-auth input:focus{border-color:#5DAA6B;background:#fff}' +
  '#cacto-auth .eye{position:absolute;right:8px;top:50%;transform:translateY(-50%);border:0;background:transparent;padding:8px;cursor:pointer;color:#5D6D61;font:700 13px Nunito,sans-serif}' +
  '#cacto-auth .go{width:100%;margin-top:20px;border:0;border-radius:999px;background:#3D7F4C;color:#fff;font:800 17px Nunito,sans-serif;padding:15px 0;cursor:pointer;box-shadow:0 6px 16px rgba(61,127,76,.3)}' +
  '#cacto-auth .go:disabled{opacity:.6;cursor:wait}' +
  '#cacto-auth .link{display:block;margin:14px auto 0;border:0;background:transparent;color:#3D7F4C;font:700 14px Nunito,sans-serif;text-decoration:underline;cursor:pointer}' +
  '#cacto-auth .msg{min-height:20px;margin:12px 0 0;font-size:14px;font-weight:700;text-align:center}' +
  '#cacto-auth .msg.err{color:#C2414B}#cacto-auth .msg.ok{color:#3D7F4C}' +
  '#cacto-auth .hint{font-size:12px;color:#5D6D61;margin:6px 2px 0}' +
  '#cacto-auth .loading{display:flex;flex-direction:column;align-items:center;gap:10px;color:#5D6D61;font-weight:700}' +
  '#cacto-auth.ready .loading{display:none}' +
  '#cacto-auth .dot{width:10px;height:10px;border-radius:50%;background:#5DAA6B;animation:ca-pulse 1s infinite alternate}' +
  '#cacto-auth.out{opacity:0;transition:opacity .35s}' +
  '@keyframes ca-in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}' +
  '@keyframes ca-pulse{to{transform:scale(1.6);opacity:.4}}';
  var logo = '<svg class="logo" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="112" fill="#EEF4EC"/><g transform="translate(256 262)"><rect x="-150" y="-60" width="70" height="44" rx="22" fill="#5DAA6B"/><rect x="-156" y="-150" width="46" height="134" rx="23" fill="#5DAA6B"/><rect x="80" y="-60" width="70" height="44" rx="22" fill="#5DAA6B"/><rect x="110" y="-150" width="46" height="134" rx="23" fill="#5DAA6B"/><rect x="-92" y="-200" width="184" height="290" rx="92" fill="#5DAA6B"/><circle cx="-34" cy="-110" r="11" fill="#1D2921"/><circle cx="34" cy="-110" r="11" fill="#1D2921"/><path d="M-20 -84 Q0 -64 20 -84" stroke="#1D2921" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="-58" cy="-88" r="12" fill="#FF9FB2" opacity=".7"/><circle cx="58" cy="-88" r="12" fill="#FF9FB2" opacity=".7"/><path d="M-120 60 H120 L100 190 H-100 Z" fill="#F6A9B9"/><rect x="-132" y="44" width="264" height="40" rx="14" fill="#EC8399"/><path d="M0 120 c-10 -14 -26 -2 -14 12 l14 14 l14 -14 c12 -14 -4 -26 -14 -12z" fill="#FFE3EA"/></g></svg>';

  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var box = document.createElement('div'); box.id = 'cacto-auth';
  box.innerHTML = '<div class="wrap"><div class="loading"><span class="dot"></span>carregando…</div><div class="card" role="dialog" aria-labelledby="ca-title"></div></div>';
  (document.body || document.documentElement).appendChild(box);
  var card = box.querySelector('.card');

  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function msg(t, ok){ var m = card.querySelector('.msg'); if (m){ m.textContent = t || ''; m.className = 'msg ' + (ok ? 'ok' : 'err'); } }
  function busy(on){ var b = card.querySelector('.go'); if (b){ b.disabled = on; } }

  var mode = 'criar';
  function form(){
    box.classList.add('ready');
    if (recovering){
      card.innerHTML = logo + '<h1 id="ca-title">Nova senha</h1><p class="sub">Escolha uma senha nova pra sua conta.</p>' +
        '<form novalidate><label for="ca-pass">Nova senha</label><div class="field"><input id="ca-pass" type="password" autocomplete="new-password" minlength="6" required><button type="button" class="eye">ver</button></div>' +
        '<p class="hint">Pelo menos 6 caracteres.</p><button class="go" type="submit">Salvar senha</button><p class="msg" role="status"></p></form>';
    } else {
      var criar = mode === 'criar';
      card.innerHTML = logo + '<h1 id="ca-title">' + (criar ? 'Bem-vinda ao Cacto' : 'Que bom te ver de novo') + '</h1>' +
        '<p class="sub">' + (criar ? 'Crie sua conta pra sua cactinha guardar todo o seu progresso.' : 'Entre pra continuar regando sua cactinha.') + '</p>' +
        '<div class="ca-tabs" role="tablist"><button type="button" role="tab" data-m="criar" class="' + (criar ? 'on' : '') + '" aria-selected="' + criar + '">Criar conta</button><button type="button" role="tab" data-m="entrar" class="' + (criar ? '' : 'on') + '" aria-selected="' + !criar + '">Entrar</button></div>' +
        '<form novalidate>' +
        (criar ? '<label for="ca-name">Seu nome</label><input id="ca-name" type="text" autocomplete="given-name" maxlength="40" placeholder="Como quer ser chamada?">' : '') +
        '<label for="ca-email">E-mail</label><input id="ca-email" type="email" autocomplete="email" inputmode="email" required placeholder="voce@email.com">' +
        '<label for="ca-pass">Senha</label><div class="field"><input id="ca-pass" type="password" autocomplete="' + (criar ? 'new-password' : 'current-password') + '" minlength="6" required><button type="button" class="eye">ver</button></div>' +
        (criar ? '<p class="hint">Pelo menos 6 caracteres.</p>' : '') +
        '<button class="go" type="submit">' + (criar ? 'Criar minha conta' : 'Entrar') + '</button>' +
        '<p class="msg" role="status"></p></form>' +
        (criar ? '' : '<button type="button" class="link" data-forgot>Esqueci minha senha</button>');
    }
    card.querySelectorAll('.ca-tabs button').forEach(function(b){ b.onclick = function(){ mode = b.getAttribute('data-m'); form(); }; });
    var eye = card.querySelector('.eye'); if (eye) eye.onclick = function(){ var p = card.querySelector('#ca-pass'); var show = p.type === 'password'; p.type = show ? 'text' : 'password'; eye.textContent = show ? 'ocultar' : 'ver'; };
    var fg = card.querySelector('[data-forgot]'); if (fg) fg.onclick = esqueci;
    card.querySelector('form').onsubmit = enviar;
  }

  function traduz(e){
    var t = (e && (e.message || e.error_description)) || '';
    if (/Invalid login credentials/i.test(t)) return 'E-mail ou senha não conferem.';
    if (/already registered|already been registered|User already exists/i.test(t)) return 'Esse e-mail já tem conta. Toque em "Entrar".';
    if (/Password should be at least|weak/i.test(t)) return 'A senha precisa ter pelo menos 6 caracteres.';
    if (/valid email|invalid format|Unable to validate email/i.test(t)) return 'Confira se o e-mail está certinho.';
    if (/rate limit|too many/i.test(t)) return 'Muitas tentativas. Espere um pouquinho e tente de novo.';
    if (/fetch|network/i.test(t)) return 'Sem internet no momento. Tente de novo.';
    return 'Não deu certo agora. Tente de novo.';
  }

  async function enviar(ev){
    ev.preventDefault();
    var pass = card.querySelector('#ca-pass').value;
    if (recovering){
      if (pass.length < 6) return msg('A senha precisa ter pelo menos 6 caracteres.');
      busy(true); var r0 = await sb.auth.updateUser({ password: pass }); busy(false);
      if (r0.error) return msg(traduz(r0.error));
      recovering = false; history.replaceState(null, '', location.pathname); return entrou(r0.data.user);
    }
    var email = card.querySelector('#ca-email').value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return msg('Confira se o e-mail está certinho.');
    if (pass.length < 6) return msg('A senha precisa ter pelo menos 6 caracteres.');
    busy(true); msg('');
    var r;
    if (mode === 'criar'){
      var nome = (card.querySelector('#ca-name').value || '').trim();
      r = await sb.auth.signUp({ email: email, password: pass, options: { data: { nome: nome }, emailRedirectTo: location.origin + location.pathname } });
      if (!r.error && r.data && !r.data.session){ busy(false); return msg('Conta criada! Agora toque em "Entrar".', true); }
    } else {
      r = await sb.auth.signInWithPassword({ email: email, password: pass });
    }
    busy(false);
    if (r.error) return msg(traduz(r.error));
    entrou(r.data.user, mode === 'criar' ? (card.querySelector('#ca-name') || {}).value : null);
  }

  async function esqueci(){
    var em = card.querySelector('#ca-email').value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return msg('Digite seu e-mail ali em cima primeiro.');
    var r = await sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + location.pathname });
    if (r.error) return msg(traduz(r.error));
    msg('Pronto! Mandamos um link pro seu e-mail pra criar uma senha nova.', true);
  }

  /* ---------- progresso na conta ---------- */
  async function entrou(u, nomeNovo){
    user = u; window.cactoAuth.email = u.email;
    var owner = localStorage.getItem(OWNER), local = localStorage.getItem(KEY);
    var res = await sb.from('progresso').select('dados').eq('user_id', u.id).maybeSingle();
    if (res.error){ console.warn('progresso', res.error); return liberar(); }
    if (res.data && res.data.dados && Object.keys(res.data.dados).length){
      var remoto = JSON.stringify(res.data.dados);
      localStorage.setItem(OWNER, u.id);
      lastPushed = remoto;
      if (remoto !== local){ localStorage.setItem(KEY, remoto); sessionStorage.setItem(SKIP, '1'); location.reload(); return; }
      if (await conferirPlano()) return;
      return liberar();
    }
    /* conta sem progresso ainda */
    if (owner && owner !== u.id && local){ localStorage.removeItem(KEY); localStorage.setItem(OWNER, u.id); sessionStorage.setItem(SKIP, '1'); location.reload(); return; }
    localStorage.setItem(OWNER, u.id);
    await subir(true);
    if (await conferirPlano()) return;
    liberar();
  }

  /* ---------- Cacto Plus pago na Kiwify ---------- */
  /* a tabela "assinaturas" é preenchida pela função kiwify-webhook; o app só lê a da própria pessoa */
  async function lerPlano(){
    var r = await sb.from('assinaturas').select('ativo, plano, desde').eq('email', String(user.email || '').toLowerCase()).maybeSingle();
    return r.error ? undefined : (r.data || null);
  }
  /* compras avulsas: id do produto na Kiwify -> itens que ele libera no app */
  var TODOS = ['vaso-lilas','vaso-ceu','vaso-sol','vaso-croche','vaso-ouro','oculos-rosa','oculos-azul','oculos-preto','laco','chapeu','bone','tiara','bigode','fone','celular','ringlight','estudio','fone-pelinho','fone-preto','fone-prata','fone-gatinho','microfone'];
  var PRODUTOS = {
    '2e346280-eb1d-11f1-b9be-77acdc14b65e': ['vaso-lilas','vaso-ceu','vaso-sol','vaso-croche'],
    '53c081a0-eb1d-11f1-9d6b-bf5e0402ae38': ['oculos-rosa','oculos-azul','oculos-preto'],
    '64795c10-eb1d-11f1-adcf-23a632811098': ['laco','chapeu','bone','tiara'],
    '75269dc0-eb1d-11f1-9b79-35763e1ad7d2': ['fone','celular','ringlight','estudio'],
    '851d87c0-eb1d-11f1-adcf-23a632811098': ['vaso-ouro','bigode'],
    '978571c0-eb1d-11f1-b9be-77acdc14b65e': TODOS,
    'a7feab20-eb1d-11f1-adcf-23a632811098': ['port-minimalista'],
    'b868f060-eb1d-11f1-ac7b-abfe8acf6727': ['port-criativo'],
    'c905b750-eb1d-11f1-9ff7-2fcc74286a9e': ['port-futuristico'],
    '9a46fa50-ebef-11f1-a4e9-31b51c224603': ['pack-ganchos'],
    '973a8a70-edac-11f1-aec7-af54f1d2576b': ['fone-pelinho','fone-preto','fone-prata','fone-gatinho','microfone']
    /* Pacote Natal: troque ID-DO-PRODUTO-NATAL pelo id do produto na Kiwify e tire as barras do começo da linha */
    // ,'ID-DO-PRODUTO-NATAL': ['gorro-natal','barba-natal','roupa-natal']
  };
  /* calculadora avulsa: vale 1 ano a partir da compra (criado_em). Coloque aqui o id do produto na Kiwify. */
  var CALC_PRODUTO = '4ba788d0-edaa-11f1-aec7-af54f1d2576b';
  if (CALC_PRODUTO) PRODUTOS[CALC_PRODUTO] = ['calculadora'];
  var calcAte = null;
  async function lerCompras(){
    var r = await sb.from('compras').select('produto, criado_em').eq('email', String(user.email || '').toLowerCase());
    if (r.error) return undefined;
    calcAte = null;
    return (r.data || []).filter(function(x){
      if (!PRODUTOS[x.produto]) return false;
      if (x.produto !== CALC_PRODUTO) return true;
      var ate = new Date(x.criado_em || Date.now()); ate.setFullYear(ate.getFullYear() + 1);
      if (ate < new Date()) return false;               /* venceu: a calculadora volta a ficar travada */
      calcAte = ate.toISOString().slice(0, 10);
      return true;
    }).map(function(x){ return x.produto; });
  }
  /* deixa o Plus e as compras do app iguais aos da conta; recarrega só se mudou alguma coisa */
  async function conferirPlano(){
    if (!user) return false;
    var row = await lerPlano(); if (row === undefined) return false;
    var compras = await lerCompras();
    var local = localStorage.getItem(KEY); if (!local) return false;
    var o; try { o = JSON.parse(local); } catch(e){ return false; }
    var quer = !!(row && row.ativo), muda = false;
    if (!!o.plus !== quer){ o.plus = quer; muda = true; }
    if (quer){
      if (row.plano && o.plusPlan !== row.plano){ o.plusPlan = row.plano; muda = true; }
      if (row.desde && o.plusSince !== row.desde){ o.plusSince = row.desde; muda = true; }
    }
    if (compras !== undefined){
      o.owned = o.owned || {};
      var antes = Array.isArray(o.comprasPagas) ? o.comprasPagas : [];
      var libera = {}; compras.forEach(function(p){ PRODUTOS[p].forEach(function(i){ libera[i] = true; }); });
      Object.keys(libera).forEach(function(i){ if (!o.owned[i]){ o.owned[i] = true; muda = true; } });
      /* reembolso: tira só o que vinha de uma compra que não existe mais */
      antes.filter(function(p){ return compras.indexOf(p) < 0 && PRODUTOS[p]; }).forEach(function(p){
        PRODUTOS[p].forEach(function(i){ if (!libera[i] && o.owned[i]){ delete o.owned[i]; if (o.equip){ Object.keys(o.equip).forEach(function(s){ if (o.equip[s] === i) delete o.equip[s]; }); } muda = true; } });
      });
      if (antes.slice().sort().join() !== compras.slice().sort().join()){ o.comprasPagas = compras; muda = true; }
      if ((o.calcAte || null) !== calcAte){ if (calcAte) o.calcAte = calcAte; else delete o.calcAte; muda = true; }
    }
    if (!muda) return false;
    localStorage.setItem(KEY, JSON.stringify(o));
    await subir(true);
    sessionStorage.setItem(SKIP, '1');
    location.reload();
    return true;
  }
  window.cactoAuth.atualizarPlano = conferirPlano;

  /* ---------- Missão do dia: print da postagem (o app chama) ---------- */
  window.cactoAuth.enviarPrint = async function(arquivo, tipo, dia){
    if (!sb || !user) throw new Error('sem conta');
    var ext = ((arquivo.type || '').split('/')[1] || 'jpg').replace('jpeg', 'jpg').replace(/[^a-z0-9]/g, '');
    var caminho = user.id + '/' + dia + '-' + tipo + '-' + Date.now() + '.' + ext;
    var up = await sb.storage.from('missoes').upload(caminho, arquivo, { contentType: arquivo.type || 'image/jpeg', upsert: false });
    if (up.error) throw up.error;
    var r = await sb.rpc('cacto_enviar_missao', { p_tipo: tipo, p_dia: dia, p_caminho: caminho });
    if (r.error) throw r.error;
    return r.data;
  };
  window.cactoAuth.lerMissoes = async function(){
    if (!sb || !user) return null;
    var r = await sb.from('missoes_prints').select('id, tipo, dia, status, gotas').eq('user_id', user.id).order('criado_em', { ascending: false }).limit(60);
    return r.error ? null : (r.data || []);
  };

  async function subir(force){
    if (!user) return;
    var local = localStorage.getItem(KEY);
    if (!local || (!force && local === lastPushed)) return;
    var dados; try { dados = JSON.parse(local); } catch(e){ return; }
    var r = await sb.from('progresso').upsert({ user_id: user.id, dados: dados, atualizado_em: new Date().toISOString() });
    if (!r.error) lastPushed = local;
  }

  function liberar(){
    box.classList.add('out');
    setTimeout(function(){ box.remove(); }, 400);
    setInterval(subir, 15000);
    document.addEventListener('visibilitychange', function(){ if (document.visibilityState === 'hidden') subir(); });
    window.addEventListener('pagehide', function(){ subir(); });
    try { window.dispatchEvent(new Event('cacto-auth')); } catch(e){}
  }

  async function sair(){
    await subir();
    await sb.auth.signOut();
    localStorage.removeItem(KEY); localStorage.removeItem(OWNER);
    sessionStorage.setItem(SKIP, '1');
    location.reload();
  }

  /* ---------- início ---------- */
  var s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
  s.onload = async function(){
    sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    sb.auth.onAuthStateChange(function(evt){ if (evt === 'PASSWORD_RECOVERY'){ recovering = true; form(); } });
    if (/type=recovery/.test(location.hash)){ recovering = true; }
    var r = await sb.auth.getSession();
    if (recovering) return form();
    if (r.data && r.data.session) entrou(r.data.session.user); else form();
  };
  s.onerror = function(){ box.classList.add('ready'); card.innerHTML = logo + '<h1>Sem conexão</h1><p class="sub">Conecte na internet pra entrar no Cacto.</p><button class="go" onclick="location.reload()">Tentar de novo</button>'; };
  (document.head || document.documentElement).appendChild(s);
})();
