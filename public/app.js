const form = document.querySelector('#entry-form');
const entriesElement = document.querySelector('#entries');
const statusElement = document.querySelector('#status');
const countElement = document.querySelector('#count');
const textInput = document.querySelector('#text');
const loadErrorElement = document.querySelector('#load-error');

function showLoadError(message) {
  loadErrorElement.textContent = message;
  loadErrorElement.hidden = false;
}

function showEntries(entries) {
  loadErrorElement.hidden = true;
  countElement.textContent = `${entries.length} ${entries.length === 1 ? 'entrada' : 'entradas'}`;
  if (!entries.length) {
    entriesElement.innerHTML = '<p class="empty">Todavía no hay entradas. La primera nota puede empezar el registro.</p>';
    return;
  }
  entriesElement.replaceChildren(...entries.map((entry) => {
    const article = document.createElement('article');
    article.className = 'entry';
    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.textContent = `${entry.author} · ${new Date(entry.createdAt).toLocaleString('es-AR')}`;
    const text = document.createElement('p');
    text.textContent = entry.text;
    article.append(meta, text);
    return article;
  }));
}

async function loadEntries() {
  const response = await fetch('/api/entries');
  if (!response.ok) throw new Error('No se pudieron cargar las entradas. Intentá actualizar la página.');
  showEntries(await response.json());
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  statusElement.textContent = 'Guardando…';
  try {
    const data = Object.fromEntries(new FormData(form));
    const response = await fetch('/api/entries', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await response.json();
    if (!response.ok) {
      statusElement.textContent = result.error || 'No se pudo guardar la entrada. Intentá nuevamente.';
      return;
    }
    textInput.value = '';
    statusElement.textContent = 'Entrada guardada.';
    await loadEntries();
  } catch {
    statusElement.textContent = 'No se pudo guardar la entrada. Verificá tu conexión e intentá nuevamente.';
  }
});

loadEntries().catch((error) => {
  entriesElement.replaceChildren();
  countElement.textContent = '';
  showLoadError(error.message);
});
