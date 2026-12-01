/* AmericaMex Public Site — Shared Script (ES & EN) */
(function () {
  var isEn = document.documentElement.lang === 'en';
  var TX = isEn ? {
    open: 'Open now · closes at 5pm',
    today: 'Closed · opens today at 10am',
    tomorrow: 'Closed · opens tomorrow at 10am',
    monday: 'Closed · opens Monday at 10am',
    sending: 'Sending…',
    send: 'Send message',
    ok: 'Done! We received your details and will contact you soon.',
    noname: 'Please enter your name.',
    notel: 'Please enter a phone number with at least 10 digits.',
    okwa: 'Need a faster reply? Message us on WhatsApp',
    errwa: 'Send my message on WhatsApp',
    err: 'Could not send from here. Tap the green button to send your message directly on WhatsApp.',
    wamsg: 'Hi, I am {n}. I am coming from your website.',
    wasrv: ' I am interested in: {s}.',
    emptymsg: 'Hi, I need help with: ',
    closeMenu: 'Close menu'
  } : {
    open: 'Abierto ahora · cerramos a las 5pm',
    today: 'Cerrado · abrimos hoy a las 10am',
    tomorrow: 'Cerrado · abrimos mañana a las 10am',
    monday: 'Cerrado · abrimos el lunes a las 10am',
    sending: 'Enviando…',
    send: 'Enviar mensaje',
    ok: '¡Listo! Recibimos tus datos y te contactamos pronto.',
    noname: 'Escribe tu nombre.',
    notel: 'Escribe un teléfono de al menos 10 dígitos.',
    okwa: '¿Te urge? Escríbenos por WhatsApp',
    errwa: 'Mandar mi mensaje por WhatsApp',
    err: 'No se pudo enviar desde aquí. Toca el botón verde para mandarnos tu mensaje directo por WhatsApp.',
    wamsg: 'Hola, soy {n}. Vengo de su página web.',
    wasrv: ' Me interesa: {s}.',
    emptymsg: 'Hola, necesito ayuda con: ',
    closeMenu: 'Cerrar menú'
  };

  var $ = function (id) { return document.getElementById(id); };

  // Sticky header shadow
  var header = $('siteHeader'), ticking = false;
  if (header) {
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 8);
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    onScroll();
  }

  // Mobile menu
  var toggle = $('navToggle'), nav = $('mainNav');
  if (toggle && nav) {
    var labOpen = toggle.getAttribute('aria-label') || 'Menu';
    var closeMenu = function () {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', labOpen);
    };
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? TX.closeMenu : labOpen);
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  // Footer year
  var yr = $('year');
  if (yr) yr.textContent = String(new Date().getFullYear());

  // Reveal on scroll
  var rv = [].slice.call(document.querySelectorAll('.rv'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  // Live office hours (San Ysidro / Pacific Time)
  try {
    var parts = {};
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Los_Angeles', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
    }).formatToParts(new Date()).forEach(function (x) { parts[x.type] = x.value; });
    var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
    var mins = (+parts.hour) * 60 + (+parts.minute);
    var workday = day >= 1 && day <= 4;
    var openNow = workday && mins >= 600 && mins < 1020;
    var statusTxt = openNow ? TX.open : (workday && mins < 600 ? TX.today : (day >= 0 && day <= 3 ? TX.tomorrow : TX.monday));

    ['topDot', 'heroDot'].forEach(function (id) { var el = $(id); if (el) el.classList.toggle('on', openNow); });
    ['topStatus', 'heroStatus'].forEach(function (id) { var el = $(id); if (el) el.textContent = statusTxt; });
    var ls = $('locStatus');
    if (ls) {
      ls.classList.toggle('on', openNow);
      var ld = ls.querySelector('.dot'); if (ld) ld.classList.toggle('on', openNow);
      if (ls.lastElementChild) ls.lastElementChild.textContent = statusTxt;
    }
    var row = document.querySelector('#horas tr[data-d="' + (workday ? day : 5) + '"]');
    if (row) row.classList.add('today');
  } catch (e) { /* keep static fallback */ }

  // Services search & category filters
  var cards = [].slice.call(document.querySelectorAll('#sGrid .scard'));
  var chips = [].slice.call(document.querySelectorAll('.chip'));
  var filtro = 'todos';
  var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  cards.forEach(function (c) { c._t = norm(c.textContent + ' ' + (c.dataset.k || '') + ' ' + (c.dataset.c || '')); });
  chips.forEach(function (ch) {
    var f = ch.dataset.f;
    var badge = ch.querySelector('.n');
    if (badge) badge.textContent = f === 'todos' ? cards.length : cards.filter(function (c) { return c.dataset.c === f; }).length;
  });
  var setFilter = function (f) {
    filtro = f;
    chips.forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.f === f ? 'true' : 'false'); });
  };
  var searchEl = $('sBuscar'), emptyEl = $('sVacio'), emptyWa = $('sVacioWa');
  var applyFilter = function () {
    var raw = searchEl ? searchEl.value : '';
    var q = norm(raw).trim().split(/\s+/).filter(Boolean);
    var shown = 0;
    cards.forEach(function (c) {
      var ok = (filtro === 'todos' || c.dataset.c === filtro) && q.every(function (w) { return c._t.indexOf(w) >= 0; });
      c.hidden = !ok;
      if (ok) shown++;
    });
    if (emptyEl) emptyEl.classList.toggle('show', shown === 0);
    if (emptyWa) emptyWa.href = 'https://wa.me/16194964759?text=' + encodeURIComponent(TX.emptymsg + raw);
  };
  chips.forEach(function (ch) { ch.addEventListener('click', function () { setFilter(ch.dataset.f); applyFilter(); }); });
  if (searchEl) searchEl.addEventListener('input', applyFilter);
  document.querySelectorAll('[data-go]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (searchEl) searchEl.value = a.dataset.go;
      setFilter('todos');
      applyFilter();
    });
  });

  // Contact form: sends to AmericaMex Hub (web_contactos), fallback to legacy Supabase, fallback to WhatsApp
  var SB_URL = 'https://ubrpkuzbrhhdcvdfoqos.supabase.co';
  var SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVicnBrdXpicmhoZGN2ZGZvcW9zIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk4NDc5MTQsImV4cCI6MjEwNTQyMzkxNH0.G8hY11CPI5lC5c7FrclM62gPg4NW8JivRy3t_Y5erJU';
  var HUB_URL = 'https://kwebidsoeyfgwtyhoeni.supabase.co';
  var HUB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt3ZWJpZHNvZXlmZ3d0eWhvZW5pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTEyMTM3NTgsImV4cCI6MjEwNjc4OTc1OH0.vD1Mt8VosqFStyrxTCaprQ3Ekzvpi-ZwlFa5aTGLSUw';

  var form = $('contactForm'), btn = $('submitBtn'), msg = $('formMsg');
  if (form && form.telefono) {
    form.telefono.addEventListener('input', function (e) {
      var el = e.target, raw = el.value.trim();
      var d = raw.replace(/\D/g, '');
      if (raw.charAt(0) === '+' || d.length > 10) return;
      el.value = d.length > 6 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6) : (d.length > 3 ? '(' + d.slice(0, 3) + ') ' + d.slice(3) : d);
    });
  }
  function showNotice(text, ok, waText, waHref) {
    msg.textContent = text;
    msg.className = 'form-msg ' + (ok ? 'ok' : 'err');
    msg.hidden = false;
    if (waHref) {
      var a = document.createElement('a');
      a.href = waHref; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = waText; a.className = ok ? 'lnk' : 'btn btn-wa';
      msg.appendChild(document.createElement('br'));
      msg.appendChild(a);
    }
  }
  function postRow(url, key, table, payload) {
    return fetch(url + '/rest/v1/' + table, {
      method: 'POST',
      headers: { 'apikey': key, 'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
      body: JSON.stringify(payload)
    }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); });
  }
  if (form && btn && msg) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      msg.hidden = true;
      if (form.empresa && form.empresa.value) return;
      var nombre = form.nombre.value.trim(), telefono = form.telefono.value.trim();
      if (!nombre) { showNotice(TX.noname, false); form.nombre.focus(); return; }
      if (telefono.replace(/\D/g, '').length < 10) { showNotice(TX.notel, false); form.telefono.focus(); return; }
      btn.disabled = true; btn.textContent = TX.sending;
      var com = form.comentario.value.trim(), srv = form.servicio.value;
      var waMsg = TX.wamsg.replace('{n}', nombre) + (srv ? TX.wasrv.replace('{s}', srv) : '') + (com ? ' ' + com : '');
      var waHref = 'https://wa.me/16194964759?text=' + encodeURIComponent(waMsg);
      postRow(HUB_URL, HUB_KEY, 'web_contactos', { nombre: nombre, telefono: telefono, servicio: srv || null, comentario: com || null, idioma: isEn ? 'en' : 'es' })
        .catch(function () { return postRow(SB_URL, SB_KEY, 'contactos', { nombre: nombre, telefono: telefono, servicio: srv, comentario: isEn ? '[EN] ' + com : com }); })
        .then(function () { form.reset(); showNotice(TX.ok, true, TX.okwa, waHref); })
        .catch(function (err) { console.error(err); showNotice(TX.err, false, TX.errwa, waHref); })
        .then(function () { btn.disabled = false; btn.textContent = TX.send; });
    });
  }
})();
