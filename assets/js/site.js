(function () {
  // copiar e-mail
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.copy-email');
    if (!b) return;
    var en = document.documentElement.lang === 'en';
    var st = b.parentNode.querySelector('.copy-status');
    var done = function () {
      b.textContent = en ? 'Copied ✓' : 'Copiado ✓';
      if (st) st.textContent = en ? 'Email copied' : 'E-mail copiado';
      setTimeout(function () { b.textContent = en ? 'Copy' : 'Copiar'; if (st) st.textContent = ''; }, 2500);
    };
    var mail = b.getAttribute('data-email');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(mail).then(done, function () { window.location.href = 'mailto:' + mail; });
    } else { window.location.href = 'mailto:' + mail; }
  });
  var root = document.documentElement;
  var EN = (root.getAttribute('lang') || '').indexOf('en') === 0;
  var L = EN ? {
    claro: 'Switch to light theme', escuro: 'Switch to dark theme', menu: 'Menu', fechar: 'Close',
    inativo: 'The form is not active yet. Reach me on LinkedIn or WhatsApp.', enviando: 'Sending…',
    ok: 'Message sent. Thank you! I’ll reply to the email you provided.',
    erro: 'I couldn’t send it right now. Try again or reach me on LinkedIn or WhatsApp.', enviar: 'Send message'
  } : {
    claro: 'Mudar para tema claro', escuro: 'Mudar para tema escuro', menu: 'Menu', fechar: 'Fechar',
    inativo: 'O formulário ainda não está ativo. Fale comigo pelo LinkedIn ou WhatsApp.', enviando: 'Enviando…',
    ok: 'Mensagem enviada. Obrigada! Respondo pelo e-mail que você informou.',
    erro: 'Não consegui enviar agora. Tente de novo ou fale comigo pelo LinkedIn ou WhatsApp.', enviar: 'Enviar mensagem'
  };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Tema claro/escuro, salvo no navegador
  function tema() { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  function aplicaTema(t) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('tema', t); } catch (e) {}
    document.querySelectorAll('.theme-btn').forEach(function (b) {
      b.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
      b.title = t === 'dark' ? L.claro : L.escuro;
    });
    document.querySelectorAll('.menu-theme').forEach(function (b) {
      b.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
      b.textContent = t === 'dark' ? L.claro : L.escuro;
    });
  }
  aplicaTema(tema());
  document.querySelectorAll('.theme-btn, .menu-theme').forEach(function (b) {
    b.addEventListener('click', function () { aplicaTema(tema() === 'dark' ? 'light' : 'dark'); });
  });

  // Menu do mobile
  var menuBtn = document.querySelector('.menu-btn');
  var painel = document.getElementById('menu-mobile');
  function fechaMenu() {
    if (!painel || painel.hidden) return;
    painel.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = L.menu;
  }
  if (menuBtn && painel) {
    menuBtn.addEventListener('click', function () {
      var abrir = painel.hidden;
      painel.hidden = !abrir;
      menuBtn.setAttribute('aria-expanded', abrir ? 'true' : 'false');
      menuBtn.textContent = abrir ? L.fechar : L.menu;
    });
    painel.addEventListener('click', function (e) { if (e.target.closest('a')) fechaMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { fechaMenu(); menuBtn.focus(); } });
  }

  // Cabeçalho ganha sombra ao rolar
  var header = document.querySelector('.site-header');
  // Índice do case: marca a seção visível
  var toc = Array.prototype.slice.call(document.querySelectorAll('.toc-link'));
  var secoes = toc.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var pendente = false;
  function aoRolar() {
    pendente = false;
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
    if (!toc.length) return;
    var atual = 0;
    // a seção que já passou de 40% da tela fica marcada
    var limite = Math.max(160, window.innerHeight * 0.4);
    secoes.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < limite) atual = i; });
    // no fim da página, a última seção que já apareceu fica marcada
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      secoes.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < window.innerHeight) atual = i; });
    }
    toc.forEach(function (a, i) { a.setAttribute('aria-current', i === atual ? 'true' : 'false'); });
  }
  window.addEventListener('scroll', function () {
    if (!pendente) { pendente = true; requestAnimationFrame(aoRolar); }
  }, { passive: true });
  aoRolar();

  // Voltar ao topo leva o foco junto
  document.querySelectorAll('a[href="#top"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      var skip = document.querySelector('.skip'); if (skip) skip.focus({ preventScroll: true });
    });
  });

  // Formulário de contato (Formspree)
  var form = document.querySelector('.contact-form');
  if (form) {
    var status = form.querySelector('.form-status');
    var botao = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.action.indexOf('SEU_CODIGO') !== -1) {
        status.hidden = false; status.className = 'form-status erro';
        status.textContent = L.inativo;
        return;
      }
      botao.disabled = true; botao.textContent = L.enviando;
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error();
          form.reset();
          status.hidden = false; status.className = 'form-status ok';
          status.textContent = L.ok;
        })
        .catch(function () {
          status.hidden = false; status.className = 'form-status erro';
          status.textContent = L.erro;
        })
        .then(function () { botao.disabled = false; botao.textContent = L.enviar; });
    });
  }
})();
