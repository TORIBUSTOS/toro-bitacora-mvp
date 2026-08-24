const form = document.querySelector('#entry-form');
const entriesElement = document.querySelector('#entries');
const statusElement = document.querySelector('#status');
const countElement = document.querySelector('#count');

function showEntries(entries) {
  countElement.textContent = `${entries.length} ${entries.length === 1 ? 'entrada' : 'entradas'}`;
  if (!entries.length) { entriesElement.innerHTML = '<p class="empty">Todavía no hay entradas.</p>'; return; }
  entriesElement.replaceChildren(...entries.map((entry) => {
    const article = document.createElement('article'); article.className = 'entry';
    const meta = document.createElement('div'); meta.className = 'meta'; meta.textContent = `${entry.author} · ${new Date(entry.createdAt).toLocaleString('es-AR')}`;
    const text = document.createElement('p'); text.textContent = entry.text;
    article.append(meta, text); return article;
  }));
}
async function loadEntries() {
  const response = await fetch('/api/entries');
  if (!response.ok) throw new Error('No se pudieron cargar las entradas.');
  showEntries(await response.json());
}
form.addEventListener('submit', async (event) => {
  event.preventDefault(); statusElement.textContent = 'Guardando…';
  const data = Object.fromEntries(new FormData(form));
  const response = await fetch('/api/entries', { method: 'POST', headers: {'content-type':'application/json'}, body: JSON.stringify(data) });
  const result = await response.json();
  if (!response.ok) { statusElement.textContent = result.error; return; }
  form.reset(); statusElement.textContent = 'Entrada guardada.'; await loadEntries();
});
loadEntries().catch((error) => { entriesElement.textContent = error.message; });
