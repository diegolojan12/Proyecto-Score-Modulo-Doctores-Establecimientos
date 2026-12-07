import type { Errores } from './types';

export const $ = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document): T =>
  root.querySelector(sel) as T;

export function esc(v: unknown): string {
  return String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

export function setBreadcrumb(partes: string[]): void {
  $('#breadcrumb').innerHTML = partes
    .map((p, i) => (i === partes.length - 1 ? `<b>${esc(p)}</b>` : esc(p)))
    .join(' / ');
}

/* ---------- Campos ---------- */

interface CampoOpts { disabled?: boolean; placeholder?: string; type?: string }

export function input(name: string, label: string, value: string, err?: string, o: CampoOpts = {}): string {
  return `<div class="field${err ? ' error' : ''}" data-field="${name}">
    <label for="f-${name}">${esc(label)}</label>
    <input id="f-${name}" name="${name}" type="${o.type ?? 'text'}" value="${esc(value)}"
      placeholder="${esc(o.placeholder ?? '')}" ${o.disabled ? 'disabled' : ''} />
    ${err ? `<span class="msg">${esc(err)}</span>` : ''}
  </div>`;
}

export function select(name: string, label: string, value: string, opciones: string[], err?: string, o: CampoOpts = {}): string {
  const opts = ['<option value="">Seleccionar</option>']
    .concat(opciones.map((x) => `<option ${x === value ? 'selected' : ''}>${esc(x)}</option>`))
    .join('');
  return `<div class="field${err ? ' error' : ''}" data-field="${name}">
    <label for="f-${name}">${esc(label)}</label>
    <select id="f-${name}" name="${name}" ${o.disabled ? 'disabled' : ''}>${opts}</select>
    ${err ? `<span class="msg">${esc(err)}</span>` : ''}
  </div>`;
}

/** Lee los valores de todos los inputs/selects con atributo name dentro de un contenedor. */
export function leerFormulario(root: HTMLElement): Record<string, string> {
  const datos: Record<string, string> = {};
  root.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input[name], select[name]').forEach((el) => {
    datos[el.name] = el.value.trim();
  });
  return datos;
}

/** Quita el estado de error de un campo en cuanto el usuario lo corrige. */
export function limpiarErrorAlEscribir(root: HTMLElement, errores: Errores): void {
  root.addEventListener('input', (ev) => {
    const field = (ev.target as HTMLElement).closest<HTMLElement>('.field');
    if (!field?.dataset.field) return;
    delete errores[field.dataset.field];
    field.classList.remove('error');
    field.querySelector('.msg')?.remove();
  });
}

/* ---------- Toast ---------- */

export function toast(titulo: string, texto: string, tipo: 'ok' | 'error' = 'ok'): void {
  const el = document.createElement('div');
  el.className = `toast${tipo === 'error' ? ' error' : ''}`;
  el.innerHTML = `<b>${esc(titulo)}</b><span class="muted">${esc(texto)}</span>`;
  $('#toast-root').appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

/* ---------- Modal ---------- */

export function abrirModal(html: string): HTMLElement {
  const root = $('#modal-root');
  root.innerHTML = `<div class="overlay"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  const overlay = $('.overlay', root);
  overlay.addEventListener('click', (ev) => { if (ev.target === overlay) cerrarModal(); });
  root.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', cerrarModal));
  return $('.modal', root);
}

export function cerrarModal(): void {
  $('#modal-root').innerHTML = '';
}

export function confirmar(titulo: string, cuerpo: string, accion: string, onOk: () => void, peligro = true): void {
  const m = abrirModal(`
    <h2>${esc(titulo)}</h2>
    <p class="muted">${cuerpo}</p>
    <div class="form-actions">
      <button class="btn btn-secondary" data-close>Cancelar</button>
      <button class="btn ${peligro ? 'btn-danger' : 'btn-primary'}" data-ok>${esc(accion)}</button>
    </div>`);
  $('[data-ok]', m).addEventListener('click', () => { cerrarModal(); onOk(); });
}

/** Desactivar con motivo obligatorio. */
export function confirmarConMotivo(titulo: string, cuerpo: string, onOk: (motivo: string) => void): void {
  const m = abrirModal(`
    <h2>${esc(titulo)}</h2>
    <p class="muted">${cuerpo}</p>
    ${input('motivo', 'Motivo*', '')}
    <div class="form-actions">
      <button class="btn btn-secondary" data-close>Cancelar</button>
      <button class="btn btn-danger" data-ok>Desactivar</button>
    </div>`);
  $('[data-ok]', m).addEventListener('click', () => {
    const motivo = $<HTMLInputElement>('#f-motivo', m).value.trim();
    if (!motivo) {
      $('[data-field="motivo"]', m).outerHTML = input('motivo', 'Motivo*', '', 'Este campo es obligatorio');
      return;
    }
    cerrarModal();
    onOk(motivo);
  });
}

/* ---------- Tabla ---------- */

export const POR_PAGINA = 5;

export function paginador(total: number, pagina: number): string {
  if (total === 0) return '';
  const paginas = Math.ceil(total / POR_PAGINA);
  const desde = (pagina - 1) * POR_PAGINA + 1;
  const hasta = Math.min(total, pagina * POR_PAGINA);
  const botones = Array.from({ length: paginas }, (_, i) =>
    `<button data-page="${i + 1}" class="${i + 1 === pagina ? 'cur' : ''}">${i + 1}</button>`).join('');
  return `<div class="pager"><span>Mostrando ${desde}–${hasta} de ${total}</span><div class="pages">${botones}</div></div>`;
}

export function badge(estado: string): string {
  return `<span class="badge ${estado === 'Activo' ? 'on' : 'off'}">${esc(estado)}</span>`;
}

export function kpis(items: [string, number][]): string {
  return `<div class="kpis">${items
    .map(([l, v]) => `<div class="kpi"><div class="l">${esc(l)}</div><div class="v">${v.toLocaleString('es-EC')}</div></div>`)
    .join('')}</div>`;
}
