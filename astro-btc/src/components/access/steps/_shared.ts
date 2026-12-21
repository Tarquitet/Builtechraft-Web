import type { WizardStep, WizardUtils, WizardState } from '../types';

const BTN_CLASS = 'px-6 py-3 border-2 border-theme-1 text-theme-main hover:border-btc-orange transition-all font-bold uppercase tracking-wider text-sm';

export function backBtnHtml(utils: WizardUtils): string {
  return `<button id="btn-back-mobile" class="${BTN_CLASS}">← ${utils.ui.back}</button>`;
}

export function restartBtnHtml(utils: WizardUtils): string {
  return `<button id="btn-restart" class="${BTN_CLASS}">${utils.ui.restart || 'Empezar de nuevo'}</button>`;
}

// Encabezado estándar de paso: atrás (opcional) + título + subtítulo
export function stepHeader(step: WizardStep, utils: WizardUtils, opts: { showBack?: boolean } = {}): string {
  const showBack = opts.showBack ?? step.step > (utils.firstStep ?? 1);
  return `
    <div class="mb-6">
      ${showBack ? `<div class="mb-4 text-left">${backBtnHtml(utils)}</div>` : ''}
      <h3 class="text-2xl md:text-4xl font-display font-bold text-theme-main uppercase tracking-tight text-center">${step.title || step.label || ''}</h3>
      ${step.subtitle ? `<p class="text-center text-theme-main mt-2">${step.subtitle}</p>` : ''}
    </div>
  `;
}

// Pie de navegación: botón reiniciar (se oculta en el primer paso)
export function navFooter(utils: WizardUtils, opts: { showRestart?: boolean } = {}): string {
  const showRestart = opts.showRestart ?? true;
  if (!showRestart) return '';
  return `<div class="text-center mt-8">${restartBtnHtml(utils)}</div>`;
}

// Conecta listeners de navegación. Llamar SIEMPRE después de setear innerHTML.
export function bindNav(content: HTMLElement, utils: WizardUtils): void {
  content.querySelector('#btn-back-mobile')?.addEventListener('click', () => utils.goBack());
  content.querySelector('#btn-restart')?.addEventListener('click', () => utils.restart());
}

// Label amigable de una selección, buscado en los items reales del paso (no hardcodeado)
export function selectedLabel(utils: WizardUtils, state: WizardState, key: string): string {
  const value = state.selected[key];
  if (!value) return '';
  const step = utils.wizardSteps.find((s) => s.type === 'grid' && utils.selectionKeyFor(s) === key);
  const item = step?.items?.find((i: any) => i.id === value);
  return item?.name || value;
}