import type { StepRenderer } from '../types';
import { stepHeader, navFooter, bindNav } from './_shared';

export const render: StepRenderer = (step, state, utils, content) => {
  const firstStep = utils.firstStep ?? 1;
  const showBack = step.step > firstStep;
  const showRestart = step.step > firstStep;
  const filtered = utils.filterItems(step);

  if (filtered.length === 0) {
    utils.goNext(); // omite este paso
    return;
  }

  content.innerHTML = `
    ${stepHeader(step, utils, { showBack })}
    <div class="flex flex-col md:grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
      ${filtered.map((item: any) => `
        <button class="access-wizard-grid-item group grid-item-btn flex md:flex-col items-center md:items-stretch gap-4 md:gap-0 p-4 md:p-0 bg-theme-card border-2 border-theme-1 hover:border-btc-orange transition-all text-left md:text-center" data-id="${item.id}">
          <div class="access-wizard-item-visual w-16 h-16 md:w-full md:h-32 flex items-center justify-center bg-theme-alternate border border-theme-1 shrink-0 overflow-hidden">
            ${item.image ? `<img src="${item.image}" alt="${item.name}" class="w-full h-full object-contain group-hover:scale-105 transition-transform" />` : `<div class="text-2xl md:text-4xl">${item.icon || '📦'}</div>`}
          </div>
          <div class="flex-1 min-w-0 flex flex-col justify-center md:pt-4 md:pb-2">
            <h4 class="text-sm md:text-base font-display font-bold uppercase tracking-wide text-theme-main leading-tight line-clamp-2">${item.name}</h4>
          </div>
        </button>
      `).join('')}
    </div>
    ${navFooter(utils, { showRestart })}
  `;

  bindNav(content, utils);
  content.querySelectorAll('.grid-item-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selected[utils.selectionKeyFor(step)] = btn.getAttribute('data-id') || '';
      utils.goNext();
    });
  });
};