import type { Doctor, Errores } from '../types';
import { OPCIONES, USUARIOS } from '../data';
import { doctores, establecimientos, nombreCompleto } from '../store';
import { validarDoctor } from '../validation';
import {
  $, esc, setBreadcrumb, input, select, leerFormulario, limpiarErrorAlEscribir, toast,
  abrirModal, cerrarModal, confirmar, confirmarConMotivo, paginador, badge, kpis, POR_PAGINA,
} from '../ui';

type Borrador = Omit<Doctor, 'id'>;

const filtro = { por: 'Identificación', valor: '', aplicado: '', pagina: 1 };
let resaltado: number | null = null;

/* ======================= Listado ======================= */

function coincide(d: Doctor): boolean {
  const v = filtro.aplicado.toLowerCase();
  if (!v) return true;
  switch (filtro.por) {
    case 'Apellidos': return `${d.primerApellido} ${d.segundoApellido}`.toLowerCase().includes(v);
    case 'Nombres': return `${d.primerNombre} ${d.segundoNombre}`.toLowerCase().includes(v);
    case 'Código doctor': return d.codigo.toLowerCase().includes(v);
    default: return d.identificacion.includes(v);
  }
}

export function renderListadoDoctores(view: HTMLElement): void {
  setBreadcrumb(['Establecimientos', 'Doctores']);
  const todos = doctores.todos();
  const lista = todos.filter(coincide);
  const paginas = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
  filtro.pagina = Math.min(filtro.pagina, paginas);
  const pagina = lista.slice((filtro.pagina - 1) * POR_PAGINA, filtro.pagina * POR_PAGINA);

  const filas = pagina.map((d) => `
    <tr class="${d.id === resaltado ? 'new' : ''}">
      <td>${d.id}</td>
      <td>${esc(`${d.primerApellido} ${d.segundoApellido}`.trim())}</td>
      <td>${esc(`${d.primerNombre} ${d.segundoNombre}`.trim())}</td>
      <td>${esc(d.identificacion)}</td>
      <td>${esc(d.codigo)}</td>
      <td>${badge(d.estado)}</td>
      <td class="actions">
        <button class="link" data-edit="${d.id}">Editar</button>
        <button class="link" data-toggle="${d.id}">${d.estado === 'Activo' ? 'Desactivar' : 'Activar'}</button>
        <button class="link danger" data-del="${d.id}">Eliminar</button>
      </td>
    </tr>`).join('');

  const vacio = `<div class="empty">
      <h3>No encontramos doctores con esa ${esc(filtro.por.toLowerCase())}</h3>
      <p class="muted">Revisa el valor ingresado o crea un nuevo doctor.</p>
      <div class="form-actions">
        <button class="btn btn-secondary" data-clear>Limpiar búsqueda</button>
        <button class="btn btn-primary" data-new>Crear doctor</button>
      </div>
    </div>`;

  view.innerHTML = `
    <div class="page-head">
      <div><h1>Doctores</h1><p class="muted">Profesionales de salud registrados en los establecimientos.</p></div>
      <button class="btn btn-primary" data-new>+ Crear doctor</button>
    </div>
    ${kpis([
      ['Doctores registrados', todos.length],
      ['Activos', todos.filter((d) => d.estado === 'Activo').length],
      ['Inactivos', todos.filter((d) => d.estado === 'Inactivo').length],
      ['Sin establecimiento', todos.filter((d) => d.asignaciones.length === 0).length],
    ])}
    <section class="card">
      <form class="filters" id="filtros">
        ${select('por', 'Buscar por', filtro.por, ['Identificación', 'Apellidos', 'Nombres', 'Código doctor'])}
        ${input('valor', 'Valor de búsqueda', filtro.valor, undefined, { placeholder: 'Ingresa el valor' })}
        <button type="button" class="btn btn-secondary" data-clear>Limpiar</button>
        <button type="submit" class="btn btn-primary">Buscar</button>
      </form>
      ${lista.length === 0 ? vacio : `
        <table>
          <thead><tr><th>Id</th><th>Apellidos</th><th>Nombres</th><th>Identificación</th><th>Código doctor</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>${filas}</tbody>
        </table>
        ${paginador(lista.length, filtro.pagina)}`}
    </section>`;

  const rerender = () => renderListadoDoctores(view);

  $('#filtros', view).addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = leerFormulario($('#filtros', view));
    Object.assign(filtro, { por: f.por || 'Identificación', valor: f.valor, aplicado: f.valor, pagina: 1 });
    rerender();
  });
  view.querySelectorAll('[data-clear]').forEach((b) => b.addEventListener('click', () => {
    Object.assign(filtro, { valor: '', aplicado: '', pagina: 1 });
    rerender();
  }));
  view.querySelectorAll('[data-new]').forEach((b) => b.addEventListener('click', () => { location.hash = '#doctores/nuevo'; }));
  view.querySelectorAll<HTMLElement>('[data-page]').forEach((b) => b.addEventListener('click', () => {
    filtro.pagina = Number(b.dataset.page);
    rerender();
  }));
  view.querySelectorAll<HTMLElement>('[data-edit]').forEach((b) => b.addEventListener('click', () => {
    location.hash = `#doctores/editar/${b.dataset.edit}`;
  }));
  view.querySelectorAll<HTMLElement>('[data-toggle]').forEach((b) => b.addEventListener('click', () => {
    const d = doctores.obtener(Number(b.dataset.toggle))!;
    if (d.estado === 'Activo') {
      confirmarConMotivo('Desactivar doctor',
        `<b>${esc(nombreCompleto(d))}</b> no podrá recibir citas ni referencias. Sus datos se conservan y podrás activarlo de nuevo.`,
        () => { doctores.actualizar(d.id, { estado: 'Inactivo' }); toast('Doctor desactivado', nombreCompleto(d)); rerender(); });
    } else {
      doctores.actualizar(d.id, { estado: 'Activo' });
      toast('Doctor activado', nombreCompleto(d));
      rerender();
    }
  }));
  view.querySelectorAll<HTMLElement>('[data-del]').forEach((b) => b.addEventListener('click', () => {
    const d = doctores.obtener(Number(b.dataset.del))!;
    confirmar('Eliminar doctor',
      `¿Seguro que deseas eliminar a <b>${esc(nombreCompleto(d))}</b> (${esc(d.identificacion)})? Se quitará del listado y de sus establecimientos. Esta acción no se puede deshacer.`,
      'Eliminar',
      () => { doctores.eliminar(d.id); toast('Doctor eliminado', `${nombreCompleto(d)} se quitó del listado.`); rerender(); });
  }));
}

/* ======================= Formulario ======================= */

function vacio(): Borrador {
  return {
    tipoIdentificacion: 'Cédula', identificacion: '', primerApellido: '', segundoApellido: '',
    primerNombre: '', segundoNombre: '', codigo: '', correo: '', genero: '', estadoCivil: '',
    nacionalidad: '', nivelEducacion: '', estadoEducacion: '', celular: '', telefono: '',
    asignaciones: [], usuario: null, refiereHospitalGeneral: false, estado: 'Activo',
  };
}

export function renderFormularioDoctor(view: HTMLElement, id?: number): void {
  const original = id ? doctores.obtener(id) : undefined;
  if (id && !original) { location.hash = '#doctores'; return; }
  const editando = Boolean(original);
  const b: Borrador = original ? structuredClone({ ...original, id: undefined }) as Borrador : vacio();
  let errores: Errores = {};

  setBreadcrumb(['Establecimientos', 'Doctores', editando ? 'Editar doctor' : 'Crear doctor']);

  const sincronizar = () => {
    const f = leerFormulario($('#datos', view));
    Object.assign(b, f);
  };

  const panelAsignaciones = () => {
    const items = b.asignaciones.map((a, i) => {
      const est = establecimientos.obtener(a.establecimientoId);
      return `<div class="assign">
        <div class="assign-head"><span>${esc(est?.nombre ?? 'Establecimiento eliminado')}</span>
          <button class="link danger" data-quitar="${i}">Quitar</button></div>
        <div class="chips">${a.especialidades.map((e, j) =>
          `<span class="chip">${esc(e)}<button title="Quitar" data-esp="${i}:${j}">×</button></span>`).join('')}</div>
        <button class="link" data-add-esp="${i}">+ Especialidad</button>
      </div>`;
    }).join('');
    return `<section class="card">
      <div class="card-head"><h3>Establecimientos asignados</h3><button class="link" data-add-est>+ Agregar</button></div>
      ${items || '<p class="muted">Aún no hay establecimientos asignados.</p>'}
      ${errores.asignaciones ? `<span class="side-error">${esc(errores.asignaciones)}</span>` : ''}
    </section>`;
  };

  const render = () => {
    view.innerHTML = `
      <div class="page-head"><h1>${editando ? 'Editar doctor' : 'Crear doctor'}</h1></div>
      <div class="form-layout">
        <div id="datos" class="side">
          <section class="card">
            <h3>Datos generales</h3>
            <div class="grid">
              ${select('tipoIdentificacion', 'Tipo de identificación*', b.tipoIdentificacion, OPCIONES.tipoIdentificacion, errores.tipoIdentificacion, { disabled: editando })}
              <div class="field-row">
                ${input('identificacion', 'Identificación*', b.identificacion, errores.identificacion, { disabled: editando })}
              </div>
              ${input('codigo', 'Código doctor*', b.codigo, errores.codigo)}
              ${input('primerApellido', 'Primer apellido*', b.primerApellido, errores.primerApellido)}
              ${input('segundoApellido', 'Segundo apellido', b.segundoApellido)}
              ${input('primerNombre', 'Primer nombre*', b.primerNombre, errores.primerNombre)}
              ${input('segundoNombre', 'Segundo nombre', b.segundoNombre)}
              ${input('correo', 'Correo electrónico', b.correo, errores.correo, { type: 'email' })}
              ${select('genero', 'Género*', b.genero, OPCIONES.genero, errores.genero)}
              ${select('estadoCivil', 'Estado civil', b.estadoCivil, OPCIONES.estadoCivil)}
              ${select('nacionalidad', 'Nacionalidad*', b.nacionalidad, OPCIONES.nacionalidad, errores.nacionalidad)}
            </div>
          </section>
          <section class="card">
            <h3>Información adicional</h3>
            <div class="grid">
              ${select('nivelEducacion', 'Nivel de educación*', b.nivelEducacion, OPCIONES.nivelEducacion, errores.nivelEducacion)}
              ${select('estadoEducacion', 'Estado de educación*', b.estadoEducacion, OPCIONES.estadoEducacion, errores.estadoEducacion)}
              ${input('celular', 'Celular', b.celular, errores.celular)}
              ${input('telefono', 'Teléfono convencional', b.telefono)}
            </div>
          </section>
        </div>
        <div class="side">
          ${panelAsignaciones()}
          <section class="card">
            <div class="card-head"><h3>Usuario SCORE</h3><button class="link" data-usuario>${b.usuario ? 'Cambiar' : 'Vincular usuario'}</button></div>
            <p class="muted">${b.usuario ? `Vinculado a <b>${esc(b.usuario)}</b>` : 'Sin usuario vinculado.'}</p>
          </section>
          <section class="card">
            <div class="switch-row"><h3>Referir a Hospital General</h3>
              <button class="switch ${b.refiereHospitalGeneral ? 'on' : ''}" data-switch aria-label="Referir a Hospital General"></button></div>
            <p class="muted">Permite emitir referencias hacia Hospitales Generales.</p>
          </section>
        </div>
      </div>
      <div class="form-actions">
        <button class="btn btn-secondary" data-cancel>Cancelar</button>
        <button class="btn btn-primary" data-save>${editando ? 'Guardar cambios' : 'Guardar'}</button>
      </div>`;
    enlazar();
  };

  const rerender = () => { sincronizar(); render(); };

  const enlazar = () => {
    limpiarErrorAlEscribir($('#datos', view), errores);
    $('[data-cancel]', view).addEventListener('click', () => { location.hash = '#doctores'; });
    $('[data-switch]', view).addEventListener('click', () => { b.refiereHospitalGeneral = !b.refiereHospitalGeneral; rerender(); });
    $('[data-add-est]', view).addEventListener('click', () => { sincronizar(); modalEstablecimiento(); });
    $('[data-usuario]', view).addEventListener('click', () => { sincronizar(); modalUsuario(); });
    view.querySelectorAll<HTMLElement>('[data-quitar]').forEach((el) => el.addEventListener('click', () => {
      b.asignaciones.splice(Number(el.dataset.quitar), 1); rerender();
    }));
    view.querySelectorAll<HTMLElement>('[data-esp]').forEach((el) => el.addEventListener('click', () => {
      const [i, j] = el.dataset.esp!.split(':').map(Number);
      b.asignaciones[i].especialidades.splice(j, 1);
      if (b.asignaciones[i].especialidades.length === 0) b.asignaciones.splice(i, 1);
      rerender();
    }));
    view.querySelectorAll<HTMLElement>('[data-add-esp]').forEach((el) => el.addEventListener('click', () => {
      sincronizar(); modalEspecialidad(Number(el.dataset.addEsp));
    }));
    $('[data-save]', view).addEventListener('click', guardar);
  };

  const guardar = () => {
    sincronizar();
    errores = validarDoctor(b, original?.id);
    if (Object.keys(errores).length > 0) {
      render();
      toast('No se pudo guardar', 'Revisa los campos en rojo.', 'error');
      return;
    }
    if (original) {
      doctores.actualizar(original.id, b);
      resaltado = original.id;
      toast('Doctor actualizado', `${nombreCompleto(original)} se actualizó correctamente.`);
    } else {
      const nuevo = doctores.crear(b);
      resaltado = nuevo.id;
      Object.assign(filtro, { valor: '', aplicado: '', pagina: 1 });
      toast('Doctor creado', `${nombreCompleto(nuevo)} ya aparece en el listado.`);
    }
    location.hash = '#doctores';
  };

  /* --- Modales --- */

  const checks = (opciones: string[], marcadas: string[] = []) => `<div class="checks">${opciones
    .map((e) => `<label><input type="checkbox" value="${esc(e)}" ${marcadas.includes(e) ? 'checked' : ''}/> ${esc(e)}</label>`)
    .join('')}</div>`;

  const marcadas = (m: HTMLElement) =>
    [...m.querySelectorAll<HTMLInputElement>('input[type=checkbox]:checked')].map((c) => c.value);

  const modalEstablecimiento = () => {
    const usados = new Set(b.asignaciones.map((a) => a.establecimientoId));
    const disponibles = establecimientos.todos().filter((e) => e.estado === 'Activo' && !usados.has(e.id));
    const m = abrirModal(`
      <h2>Agregar establecimiento</h2>
      ${select('est', 'Establecimiento*', '', disponibles.map((e) => e.nombre))}
      <div><p class="muted" style="margin-bottom:8px">Especialidades*</p><div id="esp-list"><p class="muted">Selecciona un establecimiento.</p></div></div>
      <span class="side-error" id="modal-err"></span>
      <div class="form-actions"><button class="btn btn-secondary" data-close>Cancelar</button><button class="btn btn-primary" data-ok>Agregar</button></div>`);
    const sel = $<HTMLSelectElement>('#f-est', m);
    sel.addEventListener('change', () => {
      const est = disponibles.find((e) => e.nombre === sel.value);
      $('#esp-list', m).innerHTML = est ? checks(est.especialidades) : '<p class="muted">Selecciona un establecimiento.</p>';
    });
    $('[data-ok]', m).addEventListener('click', () => {
      const est = disponibles.find((e) => e.nombre === sel.value);
      const esp = marcadas(m);
      if (!est) { $('#modal-err', m).textContent = 'Selecciona un establecimiento.'; return; }
      if (esp.length === 0) { $('#modal-err', m).textContent = 'Selecciona al menos una especialidad.'; return; }
      b.asignaciones.push({ establecimientoId: est.id, especialidades: esp });
      delete errores.asignaciones;
      cerrarModal(); render();
    });
  };

  const modalEspecialidad = (i: number) => {
    const a = b.asignaciones[i];
    const est = establecimientos.obtener(a.establecimientoId);
    const m = abrirModal(`
      <h2>Agregar especialidad</h2>
      <p class="muted">${esc(est?.nombre ?? '')}</p>
      ${checks(est?.especialidades ?? [], a.especialidades)}
      <span class="side-error" id="modal-err"></span>
      <div class="form-actions"><button class="btn btn-secondary" data-close>Cancelar</button><button class="btn btn-primary" data-ok>Guardar</button></div>`);
    $('[data-ok]', m).addEventListener('click', () => {
      const esp = marcadas(m);
      if (esp.length === 0) { $('#modal-err', m).textContent = 'Selecciona al menos una especialidad.'; return; }
      a.especialidades = esp;
      cerrarModal(); render();
    });
  };

  const modalUsuario = () => {
    const ocupados = new Set(doctores.todos().filter((d) => d.id !== original?.id && d.usuario).map((d) => d.usuario));
    const m = abrirModal(`
      <h2>Asignar usuario</h2>
      ${input('buscarUsuario', 'Buscar usuario', '', undefined, { placeholder: 'Nombre de usuario' })}
      <div class="checks" id="usuarios"></div>
      <div class="form-actions"><button class="btn btn-secondary" data-close>Cancelar</button></div>`);
    const pintar = (q: string) => {
      $('#usuarios', m).innerHTML = USUARIOS.filter((u) => u.includes(q.toLowerCase())).map((u) => ocupados.has(u)
        ? `<label class="muted">${esc(u)} · ya vinculado a otro doctor</label>`
        : `<button class="link" data-u="${esc(u)}" style="text-align:left">${esc(u)}</button>`).join('');
      m.querySelectorAll<HTMLElement>('[data-u]').forEach((el) => el.addEventListener('click', () => {
        b.usuario = el.dataset.u!; cerrarModal(); render();
      }));
    };
    $<HTMLInputElement>('#f-buscarUsuario', m).addEventListener('input', (ev) => pintar((ev.target as HTMLInputElement).value));
    pintar('');
  };

  render();
}
