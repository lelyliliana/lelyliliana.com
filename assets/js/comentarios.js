import { preguntas } from './preguntas.js';

const $ = selector => document.querySelector(selector);
const dateFormat = new Intl.DateTimeFormat('es-CO', {dateStyle:'medium'});
function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}
function button(label, action, cls='foro-enlace') {
  const b = el('button', cls, label);
  b.type = 'button';
  b.onclick = action;
  return b;
}
function card(item, parent) {
  const node = el('div','foro-mensaje' + (item.parent ? ' foro-respuesta' : ''));
  node.id = 'comentario-' + item.id;
  const heading = el('div','foro-fila');
  heading.append(el('strong','',item.name));
  if (item.author === true) heading.append(el('span','foro-firma','Autora'));
  const when = item.created.toDate();
  const time = el('time','',dateFormat.format(when));
  time.dateTime = when.toISOString();
  heading.append(time);
  node.append(heading);
  if (item.parent) node.append(el('div','foro-ayuda',parent ? 'En respuesta a ' + parent.name : 'Respuesta a un comentario anterior'));
  node.append(el('p','foro-texto',item.body));
  return node;
}

function articleForum(slug, article) {
  const style = el('link');
  style.rel = 'stylesheet';
  style.href = new URL('../css/comentarios.css', import.meta.url);
  document.head.append(style);
  const section = el('section');
  section.id = 'comentarios';
  section.setAttribute('aria-labelledby','foro-titulo');
  // Solo texto fijo. Nombres, preguntas y mensajes se insertan con textContent.
  section.innerHTML = `
    <div class="foro-panel">
      <p class="eyebrow">Conversación</p>
      <h2 id="foro-titulo">¿Y tú qué opinas?</h2>
      <p id="foro-pregunta"></p>
      <form id="foro-form">
        <div id="foro-parent" class="foro-fila" hidden>
          <strong></strong><button class="foro-enlace" type="button">Cancelar respuesta</button>
        </div>
        <label id="foro-alias">Nombre o alias<input required maxlength="48" autocomplete="nickname"></label>
        <label class="foro-trampa" aria-hidden="true">Deja este campo vacío<input tabindex="-1" autocomplete="off"></label>
        <label>Tu comentario<textarea required rows="4" maxlength="1500" aria-describedby="foro-nota"></textarea></label>
        <div class="foro-fila foro-aparte foro-ayuda"><span id="foro-regla">Sin enlaces ni datos de contacto.</span><span id="foro-cuenta">0 / 1500</span></div>
        <div class="foro-fila foro-pie">
          <small class="foro-ayuda" id="foro-nota">Al enviar, aceptas que tu alias y comentario se guarden en Firebase y se publiquen tras la aprobación de la autora.</small>
          <button class="button button-primary" type="submit" disabled>Enviar comentario</button>
        </div>
        <div class="foro-aviso" role="status" tabindex="-1"></div>
      </form>
    </div>
    <div class="foro-fila foro-aparte"><h3 id="foro-total">Comentarios</h3>
      <a href="/blog/moderar.html" class="foro-ayuda" hidden>Moderar comentarios</a>
    </div>
    <div id="foro-lista" aria-live="polite">Cargando comentarios…</div>`;
  article.after(section);
  const form = $('#foro-form'), alias = $('#foro-alias input'), body = $('#foro-form textarea');
  const submit = $('#foro-form [type=submit]'), parent = $('#foro-parent'), status = $('#foro-form [role=status]');
  const list = $('#foro-lista');
  let replying = '', author = false, busy = false, api;
  $('#foro-pregunta').textContent = article.dataset.pregunta || preguntas[slug] ||
    '¿Qué experiencia o pregunta te gustaría compartir a partir de esta lectura?';
  body.oninput = () => { $('#foro-cuenta').textContent = body.value.length + ' / 1500'; };
  function reply(item) {
    replying = item?.id || '';
    parent.hidden = !item;
    parent.querySelector('strong').textContent = item ? 'Respuesta a ' + item.name : '';
    submit.textContent = item ? 'Enviar respuesta' : 'Enviar comentario';
  }
  parent.querySelector('button').onclick = () => { if (!busy) { reply(null); body.focus(); } };
  function show(items) {
    const byId = new Map(items.map(item => [item.id, item]));
    const groups = new Map();
    for (const item of items) {
      let root = item;
      const visited = new Set();
      while (byId.has(root.parent) && !visited.has(root.id)) {
        visited.add(root.id);
        root = byId.get(root.parent);
      }
      if (!groups.has(root.id)) groups.set(root.id, []);
      groups.get(root.id).push(item);
    }
    $('#foro-total').textContent = items.length === 1 ? '1 comentario' : items.length + ' comentarios';
    list.replaceChildren();
    if (!items.length) list.append(el('p','foro-ayuda','Puedes iniciar la conversación.'));
    for (const group of [...groups.values()].reverse()) {
      for (const item of group) {
        const node = card(item, byId.get(item.parent));
        const actions = el('div','foro-fila');
        actions.append(button('Responder', () => {
          if (busy) return;
          reply(item);
          status.textContent = '';
          (author || alias.value.trim() ? body : alias).focus({preventScroll:true});
          form.scrollIntoView({block:'center'});
        }));
        if (author) actions.append(button('Eliminar', async () => {
          if (busy || !confirm('¿Eliminar este comentario? Se conservarán las respuestas.')) return;
          try {
            await api.remove(item,true);
            if (replying === item.id) reply(null);
            await refresh();
          } catch { status.textContent = 'No se pudo eliminar. Actualiza la página y revisa tu sesión.';status.focus(); }
        },'foro-enlace foro-borrar'));
        node.append(actions);
        list.append(node);
      }
    }
  }
  async function refresh() {
    try {
      api = await import('./foro-datos.js');
      const result = await Promise.all([api.isAuthor(), api.list(slug)]);
      author = result[0];
      $('#foro-alias').hidden = author;
      alias.required = !author;
      $('#comentarios a').hidden = !author;
      if (!author) {
        $('#foro-nota').textContent = 'Al enviar, aceptas que tu alias y comentario se guarden en Firebase y se publiquen tras la aprobación de la autora.';
        $('#foro-regla').textContent = 'Sin enlaces ni datos de contacto.';
      } else {
        $('#foro-nota').textContent = 'Publicarás directamente con la insignia de Autora.';
        $('#foro-regla').textContent = 'Sesión de autora';
      }
      show(result[1]);
      submit.disabled = false;
      if (author && !section.dataset.watching) {
        section.dataset.watching = 'true';
        api.onLogout(() => { if (author) location.reload(); });
      }
    } catch {
      list.replaceChildren('No pudimos cargar los comentarios. ',button('Reintentar',refresh));
      submit.disabled = true;
    }
  }
  form.onsubmit = async event => {
    event.preventDefault();
    if (busy || submit.disabled) return;
    const name = alias.value.trim(), message = body.value.trim();
    const notice = text => {status.textContent = text;status.focus({preventScroll:true});};
    if (!message || (!author && !name)) return notice('Completa los campos antes de enviar.');
    if ($('.foro-trampa input').value) return notice('No se pudo enviar el comentario.');
    if (!author && (/https?:\/\/|www\./i.test(name + ' ' + message) || /autora/i.test(name))) {
      return notice('Evita enlaces y el nombre reservado «Autora».');
    }
    busy = true;
    submit.disabled = body.readOnly = alias.readOnly = true;
    status.textContent = 'Enviando…';
    try {
      await api.send({name,body:message,parent:replying,slug},author);
      body.value = '';
      body.oninput();
      reply(null);
      notice(author ? 'Tu comentario se publicó.' : '¡Gracias! Tu mensaje está pendiente de aprobación.');
      if (author) await refresh();
    } catch (error) {
      notice(error.code === 'permission-denied'
        ? 'No se envió. Espera 45 segundos y verifica que el comentario al que respondes siga publicado.'
        : 'No pudimos confirmar el envío. Conservamos tu texto para que puedas volver a intentarlo.');
    } finally {
      busy = false;
      body.readOnly = alias.readOnly = false;
      submit.disabled = !!list.querySelector(':scope > button');
    }
  };
  const start = async () => {
    await refresh();
    if (location.hash === '#comentarios' || /^#comentario-[A-Za-z0-9]{20}$/.test(location.hash)) {
      (document.getElementById(location.hash.slice(1)) || section).scrollIntoView();
    }
  };
  if ('IntersectionObserver' in window && !location.hash.startsWith('#comentario')) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); start(); }
    }, { rootMargin:'500px' });
    observer.observe(section);
  } else start();
}

async function moderation() {
  const enter = $('#entrar'), exit = $('#salir'), reload = $('#actualizar');
  const list = $('#pendientes'), status = $('#comentarios [role=status]');
  let api, sessionId = 0;
  function session(active) {
    sessionId++;
    enter.hidden = active;
    exit.hidden = reload.hidden = !active;
    $('#sesion').textContent = active ? 'Sesión de autora. Para responder o eliminar un mensaje publicado, abre su artículo.' : 'Acceso reservado a la autora del blog.';
    list.replaceChildren();
  }
  async function load() {
    const currentSession = sessionId;
    reload.disabled = true;
    try {
      const items = await api.list();
      if (currentSession !== sessionId) return;
      list.replaceChildren();
      status.textContent = items.length ? 'Pendientes de aprobación (' + items.length + ')' : 'No hay mensajes pendientes.';
      for (const item of items) {
        const row = card(item);
        const link = el('a','foro-ayuda',item.slug.replaceAll('-',' ') + ' ↗');
        link.href = '/blog/articulos/' + item.slug + '.html' + (item.parent ? '#comentario-' + item.parent : '#comentarios');
        row.prepend(link);
        const actions = el('div','foro-fila');
        async function decide(accept) {
          if (!accept && !confirm('¿Eliminar este mensaje sin publicarlo?')) return;
          for (const b of actions.children) b.disabled = true;
          try {
            if (accept) await api.approve(item); else await api.remove(item,false);
            if (currentSession !== sessionId) return;
            row.replaceChildren(accept ? 'Comentario aprobado. ' : 'Comentario eliminado. ');
            link.textContent = accept ? 'Ver y responder' : 'Ver artículo';
            if (accept) link.hash = 'comentario-' + item.id;
            row.append(link);
            status.textContent = 'Pendientes de aprobación (' + list.querySelectorAll('.foro-fila button.button-primary').length + ')';
          } catch {
            actions.append(el('span','','No se pudo confirmar. Actualiza la bandeja.'));
          }
        }
        actions.append(button('Aprobar',()=>decide(true),'button button-primary'),button('Eliminar',()=>decide(false),'foro-enlace foro-borrar'));
        row.append(actions);
        list.append(row);
      }
    } catch { status.textContent = 'No pudimos actualizar la bandeja. Revisa tu conexión y sesión.'; }
    finally {reload.disabled = false;}
  }
  async function check(interactive) {
    try {
      enter.disabled = true;
      if (interactive) await api.login();
      const ok = await api.isAuthor();
      session(ok);
      if (ok) await load();
      else status.textContent = interactive ? 'La cuenta elegida no tiene permiso para moderar.' : '';
    } catch {session(false);status.textContent = 'No se pudo iniciar la sesión. Permite las ventanas emergentes y vuelve a intentarlo.';}
    finally {enter.disabled = false;}
  }
  try {
    api = await import('./foro-datos.js');
    enter.onclick = () => check(true);
    exit.onclick = async () => {await api.logout();session(false);status.textContent = 'Sesión cerrada.';};
    reload.onclick = load;
    await check(false);
    api.onLogout(() => {
      if (!exit.hidden) { session(false); status.textContent = 'Sesión cerrada.'; }
    });
  } catch {status.textContent = 'No pudimos conectar con Firebase. Vuelve a cargar la página.';}
}

const slug = location.pathname.match(/\/blog\/articulos\/([a-z0-9-]{1,160})\.html$/)?.[1];
if ($('#comentarios[data-moderar]')) moderation();
else if (slug && $('main article') && !$('#comentarios')) articleForum(slug, $('main article'));
