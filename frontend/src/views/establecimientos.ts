import type { Establecimiento, Errores } from '../types';
import { ESPECIALIDADES, OPCIONES, UBICACION } from '../data';
import { establecimientos, eliminarEstablecimiento, doctoresDe, nombreCompleto } from '../store';
import { validarEstablecimiento } from '../validation';
import {
  $, esc, setBreadcrumb, input, select, leerFormulario, limpiarErrorAlEscribir, toast,
  abrirModal, cerrarModal, confirmar, confirmarConMotivo, paginador, badge, kpis, POR_PAGINA,
} from '../ui';

type Borrador = Omit<Establecimiento, 'id'>;

const filtro = { provincia: '', canton: '', parroquia: '', texto: '', pagina: 1 };
let resaltado: number | null = null;

/* ======================= Listado ======================= */

export function renderListadoEstablecimientos(view: HTMLElement): void {
  setBreadcrumb(['Establecimientos', 'Administración']);
  const todos = establecimientos.todos();
  const t = filtro.texto.toLowerCase();
  const lista = todos.filter((e) =>
    (!filtro.provincia || e.provincia === filtro.provincia) &&
    (!filtro.canton || e.canton === filtro.canton) &&
    (!filtro.parroquia || e.parroquia === filtro.parroquia) &&
    (!t || e.nombre.toLowerCase().includes(t) || e.unicodigo.includes(t)));
  const paginas = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
  filtro.pagina = Math.min(filtro.pagina, paginas);
  const pagina = lista.slice((filtro.pagina - 1) * POR_PAGINA, filtro.pagina * POR_PAGINA);

  const cantones = filtro.provincia ? Object.keys(UBICACION[filtro.provincia]) : [];
  const parroquias = filtro.provincia && filtro.canton ? UBICACION[filtro.provincia][filtro.canton] : [];

  const filas = pagina.map((e) => `
    <tr class="${e.id === resaltado ? 'new' : ''}">
      <td>${e.id}</td>
      <td>${esc(e.nombre)}<div class="muted" style="font-size:12px">Unicódigo ${esc(e.unicodigo)}</div></td>
      <td>${esc(e.parroquia)}</td>
      <td>${esc(e.tipo)}</td>
      <td>${esc(e.entidad)}</td>
      <td>${badge(e.estado)}</td>
      <td class="actions">
        <button class="link" data-edit="${e.id}">Editar</button>
        <button class="link" data-toggle="${e.id}">${e.estado === 'Activo' ? 'Desactivar' : 'Activar'}</button>
        <button class="link danger" data-del="${e.id}">Eliminar</button>
      </td>
    </tr>`).join('');

  view.innerHTML = `
    <div class="page-head">
      <div><h1>Establecimientos</h1><p class="muted">Establecimientos de salud de la Zona 7.</p></div>
      <button class="btn btn-primary" data-new>+ Crear establecimiento</button>
    </div>
    ${kpis([
      ['Establecimientos registrados', todos.length],
      ['Activos', todos.filter((e) => e.estado === 'Activo').length],
      ['Inactivos', todos.filter((e) => e.estado === 'Inactivo').length],
      ['Sin doctores asignados', todos.filter((e) => doctoresDe(e.id).length === 0).length],
    ])}
    <section class="card">
      <form class="filters" id="filtros">
        ${select('provincia', 'Provincia', filtro.provincia, Object.keys(UBICACION))}
        ${select('canton', 'Cantón', filtro.canton, cantones, undefined, { disabled: !filtro.provincia })}
        ${select('parroquia', 'Parroquia', filtro.parroquia, parroquias, undefined, { disabled: !filtro.canton })}
        ${input('texto', 'Establecimiento', filtro.texto, undefined, { placeholder: 'Nombre o unicódigo' })}
        <button type="button" class="btn btn-secondary" data-clear>Limpiar</button>
        <button type="submit" class="btn btn-primary">Buscar</button>
      </form>
      ${lista.length === 0 ? `<div class="empty">
          <h3>No encontramos establecimientos con esos filtros</h3>
          <p class="muted">Cambia los filtros o crea un nuevo establecimiento.</p>
          <div class="form-actions"><button class="btn btn-secondary" data-clear>Limpiar búsqueda</button>
          <button class="btn btn-primary" data-new>Crear establecimiento</button></div></div>` : `
        <table>
          <thead><tr><th>Id</th><th>Establecimiento</th><th>Parroquia</th><th>Tipo</th><th>Entidad</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>${filas}</tbody>
        </table>
        ${paginador(lista.length, filtro.pagina)}`}
    </section>`;

  const rerender = () => renderListadoEstablecimientos(view);
  const form = $('#filtros', view);

  // Provincia y cantón dependen uno del otro: al cambiar se vuelven a pintar los selects.
  form.addEventListener('change', (ev) => {
    const name = (ev.target as HTMLSelectElement).name;
    if (name !== 'provincia' && name !== 'canton') return;
    const f = leerFormulario(form);
    filtro.provincia = f.provincia;
    filtro.canton = name === 'provincia' ? '' : f.canton;
    filtro.parroquia = '';
    filtro.texto = f.texto;
    rerender();
  });
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = leerFormulario(form);
    Object.assign(filtro, { provincia: f.provincia, canton: f.canton ?? '', parroquia: f.parroquia ?? '', texto: f.texto, pagina: 1 });
    rerender();
  });
  view.querySelectorAll('[data-clear]').forEach((b) => b.addEventListener('click', () => {
    Object.assign(filtro, { provincia: '', canton: '', parroquia: '', texto: '', pagina: 1 });
    rerender();
  }));
  view.querySelectorAll('[data-new]').forEach((b) => b.addEventListener('click', () => { location.hash = '#establecimientos/nuevo'; }));
  view.querySelectorAll<HTMLElement>('[data-page]').forEach((b) => b.addEventListener('click', () => {
    filtro.pagina = Number(b.dataset.page); rerender();
  }));
  view.querySelectorAll<HTMLElement>('[data-edit]').forEach((b) => b.addEventListener('click', () => {
    location.hash = `#establecimientos/editar/${b.dataset.edit}`;
  }));
  view.querySelectorAll<HTMLElement>('[data-toggle]').forEach((b) => b.addEventListener('click', () => {
    const e = establecimientos.obtener(Number(b.dataset.toggle))!;
    if (e.estado === 'Activo') {
      const n = doctoresDe(e.id).length;
      confirmarConMotivo('Desactivar establecimiento',
        `<b>${esc(e.nombre)}</b> no podrá agendar nuevas citas ni recibir referencias. Afecta a ${n} doctor${n === 1 ? '' : 'es'} asignado${n === 1 ? '' : 's'}.`,
        () => { establecimientos.actualizar(e.id, { estado: 'Inactivo' }); toast('Establecimiento desactivado', e.nombre); rerender(); });
    } else {
      establecimientos.actualizar(e.id, { estado: 'Activo' });
      toast('Establecimiento activado', e.nombre);
      rerender();
    }
  }));
  view.querySelectorAll<HTMLElement>('[data-del]').forEach((b) => b.addEventListener('click', () => {
    const e = establecimientos.obtener(Number(b.dataset.del))!;
    confirmar('Eliminar establecimiento',
      `¿Seguro que deseas eliminar <b>${esc(e.nombre)}</b> (unicódigo ${esc(e.unicodigo)})? Los doctores asignados perderán esta asignación. Esta acción no se puede deshacer.`,
      'Eliminar',
      () => { eliminarEstablecimiento(e.id); toast('Establecimiento eliminado', `${e.nombre} se quitó del listado.`); rerender(); });
  }));
}

/* ======================= Formulario ======================= */

function vacio(): Borrador {
  return {
    nombre: '', entidad: '', institucion: '', unicodigo: '', ambito: 'Público', nivel: '', tipo: '',
    provincia: '', canton: '', parroquia: '', barrio: '', direccion: '', referencia: '', telefono: '',
    horario: '', especialidades: [], estado: 'Activo',
  };
}

export function renderFormularioEstablecimiento(view: HTMLElement, id?: number): void {
  const original = id ? establecimientos.obtener(id) : undefined;
  if (id && !original) { location.hash = '#establecimientos'; return; }
  const editando = Boolean(original);
  const b: Borrador = original ? structuredClone({ ...original, id: undefined }) as Borrador : vacio();
  let errores: Errores = {};

  setBreadcrumb(['Establecimientos', 'Administración', editando ? 'Editar establecimiento' : 'Crear establecimiento']);

  const sincronizar = () => {
    const f = leerFormulario($('#datos', view));
    delete f.parroquiaTexto;
    Object.assign(b, f);
  };

  const render = () => {
    const docs = original ? doctoresDe(original.id) : [];
    const ubic = b.parroquia ? `${b.parroquia} · ${b.canton}, ${b.provincia}` : '';
    view.innerHTML = `
      <div class="page-head"><h1>${editando ? 'Editar establecimiento' : 'Crear establecimiento'}</h1></div>
      <div class="form-layout">
        <div id="datos" class="side">
          <section class="card">
            <h3>Datos del establecimiento</h3>
            <div class="grid">
              ${input('nombre', 'Nombre*', b.nombre, errores.nombre)}
              ${select('entidad', 'Entidad*', b.entidad, OPCIONES.entidad, errores.entidad)}
              ${select('institucion', 'Institución*', b.institucion, OPCIONES.institucion, errores.institucion)}
              ${input('unicodigo', 'Unicódigo*', b.unicodigo, errores.unicodigo, { disabled: editando })}
              ${select('ambito', 'Ámbito*', b.ambito, OPCIONES.ambito, errores.ambito)}
              ${select('nivel', 'Nivel*', b.nivel, OPCIONES.nivel, errores.nivel)}
              ${select('tipo', 'Tipo*', b.tipo, OPCIONES.tipo, errores.tipo)}
            </div>
          </section>
          <section class="card">
            <h3>Ubicación y contacto</h3>
            <div class="grid">
              <div class="field-row" style="grid-column: span 2">
                ${input('parroquiaTexto', 'Parroquia*', ubic, errores.parroquia, { disabled: true, placeholder: 'Sin seleccionar' })}
                <button class="btn btn-secondary" style="height:48px" data-parroquia>Seleccionar parroquia</button>
              </div>
              ${input('barrio', 'Barrio*', b.barrio, errores.barrio)}
              ${input('direccion', 'Dirección*', b.direccion, errores.direccion)}
              ${input('referencia', 'Referencia', b.referencia)}
              ${input('telefono', 'Teléfono*', b.telefono, errores.telefono)}
              ${select('horario', 'Horario*', b.horario, OPCIONES.horario, errores.horario)}
            </div>
          </section>
        </div>
        <div class="side">
          <section class="card">
            <div class="card-head"><h3>Especialidades que atiende</h3><button class="link" data-add-esp>+ Agregar</button></div>
            <div class="chips">${b.especialidades.map((e, i) =>
              `<span class="chip">${esc(e)}<button title="Quitar" data-quitar="${i}">×</button></span>`).join('') || '<p class="muted">Sin especialidades.</p>'}</div>
            ${errores.especialidades ? `<span class="side-error">${esc(errores.especialidades)}</span>` : ''}
          </section>
          <section class="card">
            <h3>Doctores asignados</h3>
            ${docs.length ? docs.map((d) => `<div>${esc(nombreCompleto(d))} <span class="muted">· ${esc(d.codigo)}</span></div>`).join('')
              : '<p class="muted">Los doctores se asignan desde el submódulo Doctores.</p>'}
          </section>
          <section class="card">
            <div class="switch-row"><h3>Estado del establecimiento</h3>
              <button class="switch ${b.estado === 'Activo' ? 'on' : ''}" data-switch aria-label="Estado"></button></div>
            <p class="muted">${b.estado}</p>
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
    $('[data-cancel]', view).addEventListener('click', () => { location.hash = '#establecimientos'; });
    $('[data-switch]', view).addEventListener('click', () => {
      b.estado = b.estado === 'Activo' ? 'Inactivo' : 'Activo'; rerender();
    });
    $('[data-parroquia]', view).addEventListener('click', () => { sincronizar(); modalParroquia(); });
    $('[data-add-esp]', view).addEventListener('click', () => { sincronizar(); modalEspecialidad(); });
    view.querySelectorAll<HTMLElement>('[data-quitar]').forEach((el) => el.addEventListener('click', () => {
      b.especialidades.splice(Number(el.dataset.quitar), 1); rerender();
    }));
    $('[data-save]', view).addEventListener('click', guardar);
  };

  const guardar = () => {
    sincronizar();
    errores = validarEstablecimiento(b, original?.id);
    if (Object.keys(errores).length > 0) {
      render();
      toast('No se pudo guardar', 'Revisa los campos en rojo.', 'error');
      return;
    }
    if (original) {
      establecimientos.actualizar(original.id, b);
      resaltado = original.id;
      toast('Establecimiento actualizado', `${b.nombre} se actualizó correctamente.`);
    } else {
      const nuevo = establecimientos.crear(b);
      resaltado = nuevo.id;
      Object.assign(filtro, { provincia: '', canton: '', parroquia: '', texto: '', pagina: 1 });
      toast('Establecimiento creado', `${nuevo.nombre} ya aparece en el listado.`);
    }
    location.hash = '#establecimientos';
  };

  const modalParroquia = () => {
    const sel = { provincia: b.provincia, canton: b.canton, parroquia: b.parroquia };
    const m = abrirModal('<div id="parr"></div>');
    const pintar = () => {
      const cantones = sel.provincia ? Object.keys(UBICACION[sel.provincia]) : [];
      const parroquias = sel.provincia && sel.canton ? UBICACION[sel.provincia][sel.canton] : [];
      $('#parr', m).innerHTML = `
        <div style="display:flex;flex-direction:column;gap:20px">
          <h2>Seleccionar parroquia</h2>
          ${select('provincia', 'Provincia*', sel.provincia, Object.keys(UBICACION))}
          ${select('canton', 'Cantón*', sel.canton, cantones, undefined, { disabled: !sel.provincia })}
          ${select('parroquia', 'Parroquia*', sel.parroquia, parroquias, undefined, { disabled: !sel.canton })}
          <span class="side-error" id="modal-err"></span>
          <div class="form-actions"><button class="btn btn-secondary" data-cancel-m>Cancelar</button><button class="btn btn-primary" data-ok>Seleccionar</button></div>
        </div>`;
      $('[data-cancel-m]', m).addEventListener('click', cerrarModal);
      $('[data-ok]', m).addEventListener('click', () => {
        if (!sel.parroquia) { $('#modal-err', m).textContent = 'Selecciona provincia, cantón y parroquia.'; return; }
        Object.assign(b, sel);
        delete errores.parroquia;
        cerrarModal(); render();
      });
    };
    $('#parr', m).addEventListener('change', (ev) => {
      const t = ev.target as HTMLSelectElement;
      if (t.name === 'provincia') Object.assign(sel, { provincia: t.value, canton: '', parroquia: '' });
      if (t.name === 'canton') Object.assign(sel, { canton: t.value, parroquia: '' });
      if (t.name === 'parroquia') sel.parroquia = t.value;
      if (t.name !== 'parroquia') pintar();
    });
    pintar();
  };

  const modalEspecialidad = () => {
    const disponibles = ESPECIALIDADES.filter((e) => !b.especialidades.includes(e));
    const m = abrirModal(`
      <h2>Agregar especialidad</h2>
      <div class="checks">${disponibles.map((e) => `<label><input type="checkbox" value="${esc(e)}"/> ${esc(e)}</label>`).join('')
        || '<p class="muted">El establecimiento ya atiende todas las especialidades.</p>'}</div>
      <span class="side-error" id="modal-err"></span>
      <div class="form-actions"><button class="btn btn-secondary" data-close>Cancelar</button><button class="btn btn-primary" data-ok>Agregar</button></div>`);
    $('[data-ok]', m).addEventListener('click', () => {
      const esp = [...m.querySelectorAll<HTMLInputElement>('input:checked')].map((c) => c.value);
      if (esp.length === 0) { $('#modal-err', m).textContent = 'Selecciona al menos una especialidad.'; return; }
      b.especialidades.push(...esp);
      delete errores.especialidades;
      cerrarModal(); render();
    });
  };

  render();
}
