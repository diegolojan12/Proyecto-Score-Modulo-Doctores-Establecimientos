import './styles.css';
import { $ } from './ui';
import { renderListadoDoctores, renderFormularioDoctor } from './views/doctores';
import { renderListadoEstablecimientos, renderFormularioEstablecimiento } from './views/establecimientos';

/**
 * Rutas:
 *  #establecimientos                 · listado
 *  #establecimientos/nuevo           · crear
 *  #establecimientos/editar/:id      · editar
 *  #doctores, #doctores/nuevo, #doctores/editar/:id
 */
function router(): void {
  const [modulo = 'doctores', accion, id] = location.hash.replace(/^#/, '').split('/');
  const view = $('#view');

  document.querySelectorAll<HTMLElement>('.nav-item[data-route]').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === modulo);
  });

  if (modulo === 'establecimientos') {
    if (accion === 'nuevo') renderFormularioEstablecimiento(view);
    else if (accion === 'editar') renderFormularioEstablecimiento(view, Number(id));
    else renderListadoEstablecimientos(view);
  } else {
    if (accion === 'nuevo') renderFormularioDoctor(view);
    else if (accion === 'editar') renderFormularioDoctor(view, Number(id));
    else renderListadoDoctores(view);
  }
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', router);
router();
