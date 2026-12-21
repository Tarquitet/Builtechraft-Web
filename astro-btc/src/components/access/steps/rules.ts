import type { StepRenderer } from '../types';

export const render: StepRenderer = (step, state, utils, content) => {
  content.innerHTML = `
    <div class="text-center max-w-2xl mx-auto">
      <div class="mb-8">
        <h3 class="text-3xl md:text-4xl font-display font-bold text-theme-main uppercase tracking-tight mb-6">
          ${step?.title || utils.ui.rulesTitle || ''}
        </h3>
        <p class="text-theme-main text-lg leading-relaxed mb-8">
          ${step?.content || utils.ui.rulesDescription || ''}
        </p>
        <div class="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
          <a href="${utils.rulesUrl}" target="_blank" rel="noopener noreferrer"
             class="access-wizard-rules-link px-8 py-4 font-bold uppercase tracking-wider text-sm transition-all">
            ${utils.ui.readRules}
          </a>
        </div>
      </div>
      <label class="flex items-center justify-center gap-3 cursor-pointer select-none group mb-6">
        <input type="checkbox" id="accept-rules-checkbox" class="w-5 h-5 accent-btc-orange cursor-pointer rounded" />
        <span class="text-sm text-theme-main transition-colors">${utils.ui.acceptRules}</span>
      </label>
      <button id="btn-continue-rules" disabled
              class="access-wizard-continue px-10 py-5 font-bold uppercase tracking-wider text-lg transition-all disabled:cursor-not-allowed">
        ${step?.buttonText || utils.ui.acceptContinue}
      </button>
    </div>
  `;

  const checkbox = document.getElementById('accept-rules-checkbox') as HTMLInputElement;
  const btn = document.getElementById('btn-continue-rules') as HTMLButtonElement;

  checkbox?.addEventListener('change', () => {
    if (btn) btn.disabled = !checkbox.checked;
  });

  btn?.addEventListener('click', () => {
    if (checkbox?.checked) {
      state.rulesAccepted = true;
      utils.goToStep(2);
    }
  });
};