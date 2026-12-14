// Envía la solicitud del comercio a Supabase (función solicitar_alta_comercio).
// No crea cuentas: el equipo la ve en la app (Equipo > Web) y llama al comercio.
(function () {
  var VERSION_PRIVACIDAD = '2026-12-14';
  var form = document.getElementById('formulario');
  var error = document.getElementById('error');
  var boton = document.getElementById('enviar');
  var gracias = document.getElementById('gracias');
  var abiertoEn = Date.now();

  function valor(nombre) {
    var el = form.elements[nombre];
    return el ? String(el.value || '').trim() : '';
  }

  function tiposMarcados() {
    return Array.prototype.slice.call(form.querySelectorAll('input[name=tipo]:checked')).map(function (el) { return el.value; });
  }

  // «Marcar máximo dos»: al llegar a dos, el resto se desactiva.
  form.addEventListener('change', function (e) {
    if (e.target.name !== 'tipo') return;
    var marcados = tiposMarcados().length;
    form.querySelectorAll('input[name=tipo]').forEach(function (el) { el.disabled = marcados >= 2 && !el.checked; });
  });

  function marcar(id, mal) {
    var el = document.getElementById(id);
    if (el) el.setAttribute('aria-invalid', mal ? 'true' : 'false');
  }

  function mostrarError(texto, id) {
    error.textContent = texto;
    error.hidden = false;
    var el = id && document.getElementById(id);
    if (el) el.focus();
  }

  function comprobar() {
    var tel = valor('telefono').replace(/[^0-9+]/g, '');
    var correo = valor('correo');
    var faltan = [
      ['nombre_comercio', valor('nombre_comercio').length < 2, 'Escribe el nombre del comercio.'],
      ['direccion', valor('direccion').length < 4, 'Escribe la dirección del local.'],
      ['persona', valor('persona').length < 2, 'Escribe tu nombre.'],
      ['telefono', !/^\+?[0-9]{9,15}$/.test(tel), 'Revisa el móvil: tiene que tener al menos 9 cifras.'],
      ['correo', !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo), 'Revisa el correo.'],
    ];
    var primero = null;
    faltan.forEach(function (f) {
      marcar(f[0], f[1]);
      if (f[1] && !primero) primero = f;
    });
    if (primero) return mostrarError(primero[2], primero[0]), false;
    if (!tiposMarcados().length) return mostrarError('Elige qué tipo de comercio es (máximo dos).'), false;
    if (!form.elements.consentimiento.checked) return mostrarError('Para enviarlo, marca la casilla de privacidad.', 'consentimiento'), false;
    return true;
  }

  function terminar() {
    form.hidden = true;
    gracias.hidden = false;
    gracias.focus();
    gracias.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    error.hidden = true;
    if (!comprobar()) return;

    // Robots: rellenan el campo oculto o envían en menos de 3 segundos. Les decimos que sí y no guardamos nada.
    if (valor('web') || Date.now() - abiertoEn < 3000) return terminar();

    var cfg = window.CHAIRA || {};
    if (!cfg.supabaseUrl || cfg.supabaseUrl.indexOf('__') === 0) {
      return mostrarError('El formulario aún no está conectado. Escríbenos a equipo@chaira.app.');
    }

    boton.disabled = true;
    boton.textContent = 'Enviando…';
    fetch(cfg.supabaseUrl + '/rest/v1/rpc/solicitar_alta_comercio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseClave },
      body: JSON.stringify({
        datos: {
          nombre_comercio: valor('nombre_comercio'),
          tipo: tiposMarcados()[0],
          tipos: tiposMarcados().slice(0, 2),
          direccion: valor('direccion'),
          persona: valor('persona'),
          telefono: valor('telefono'),
          correo: valor('correo'),
          pizarra: valor('pizarra'),
          como_nos_conocio: valor('como_nos_conocio'),
          comentario: valor('comentario'),
          consentimiento: true,
          version_privacidad: VERSION_PRIVACIDAD,
        },
      }),
    })
      .then(function (r) {
        if (!r.ok) throw new Error(String(r.status));
        terminar();
      })
      .catch(function () {
        mostrarError('No se ha podido enviar. Revisa tu conexión y prueba otra vez, o escríbenos a equipo@chaira.app.');
      })
      .then(function () {
        boton.disabled = false;
        boton.textContent = 'Apuntar mi comercio';
      });
  });
})();

// Botón flotante del móvil: se esconde en la portada y cuando el formulario ya está a la vista.
(function () {
  var boton = document.getElementById('flotante');
  if (!boton || !('IntersectionObserver' in window)) return;
  var visibles = new Set();
  var observador = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) { e.isIntersecting ? visibles.add(e.target) : visibles.delete(e.target); });
    boton.classList.toggle('oculto', visibles.size > 0);
  });
  ['.portada', '#apuntate', '.pie'].forEach(function (sel) {
    var el = document.querySelector(sel);
    if (el) observador.observe(el);
  });
})();
