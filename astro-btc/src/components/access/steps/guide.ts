import type { StepRenderer } from '../types';
import { stepHeader, bindNav } from './_shared';

export const render: StepRenderer = (step, state, utils, content) => {
  if (!step) return;

  let guide;
  if (state.selected.accountType === 'invalid') {
    guide = step.items?.find((g: any) => g.account === 'invalid');
  }
  if (!guide) {
    guide = step.items?.find((g: any) => g.edition === state.selected.edition);
  }
  if (!guide) guide = step.items?.[0];

  if (!guide) {
    content.innerHTML = `
      ${stepHeader(step, utils)}
      <p class="text-center text-theme-muted">${utils.ui.guideMissing || 'Guía no encontrada'}</p>
    `;
    bindNav(content, utils);
    return;
  }

  const displayVersion = state.selected.edition === 'bedrock' ? utils.serverConfig.BedrockVer : utils.serverConfig.JavaMin;

  const escapeHtml = (value: any): string =>
    String(value ?? '').replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c)
    );

  const renderCopyableAddress = (value: string): string => {
    const address = escapeHtml(value);
    const copyLabel = escapeHtml(utils.ui.copyAddress || 'Copiar');
    return `<span class="access-wizard-copy-address"><span>${address}</span><button type="button" class="access-wizard-copy-ip" data-copy-value="${address}">${copyLabel}</button></span>`;
  };

  content.innerHTML = `
    ${stepHeader(step, utils)}

    <div class="max-w-3xl mx-auto mb-6">
      ${guide.steps.map((s: any, i: number) => {
        const desc = (s.description || '')
          .replace(/{javaSmp}/g, () => renderCopyableAddress(utils.serverConfig.JavaSmp))
          .replace(/{javaCreative}/g, () => renderCopyableAddress(utils.serverConfig.JavaCreative))
          .replace(/{bedrockSmp}/g, () => renderCopyableAddress(utils.serverConfig.BedrockSmp))
          .replace(/{bedrockCreative}/g, () => renderCopyableAddress(utils.serverConfig.BedrockCreative))
          .replace(/{bedrockPort}/g, () => escapeHtml(utils.serverConfig.BedrockPort))
          .replace(/{ip}/g, () => renderCopyableAddress(state.selected.edition === 'bedrock' ? utils.serverConfig.BedrockSmp : utils.serverConfig.JavaSmp))
          .replace(/{port}/g, () => escapeHtml(state.selected.edition === 'bedrock' ? utils.serverConfig.BedrockPort : ''))
          .replace(/{version}/g, () => escapeHtml(displayVersion));
        return `
          <div class="mb-8 last:mb-0">
            <span class="text-sm font-bold uppercase tracking-widest text-btc-orange block mb-2">${utils.ui.step} ${i + 1}</span>
            <h4 class="text-xl md:text-2xl font-display font-bold text-theme-main mb-2">${s.title}</h4>
            ${s.image ? `<div class="mb-3"><img src="${s.image}" alt="${s.title}" class="access-wizard-step-image mx-auto border border-theme-1" /></div>` : ''}
            <p class="text-base text-theme-main leading-relaxed whitespace-pre-line">${desc}</p>
          </div>`;
      }).join('')}
    </div>

    <div class="text-center pt-4 flex flex-col sm:flex-row gap-4 justify-center items-center">
      ${guide.account !== 'invalid' ? `
        <button id="btn-go-whitelist" class="px-8 py-4 bg-btc-orange text-white font-bold uppercase tracking-wider text-sm hover:bg-orange-600 transition-colors">
          ${utils.ui.requestWhitelist || 'Solicitar whitelist'}
        </button>
      ` : ''}
      <button id="btn-reset" class="px-8 py-4 border-2 border-theme-1 text-theme-main hover:border-btc-orange transition-all font-bold uppercase tracking-wider text-sm">
        ${utils.ui.backToTop}
      </button>
    </div>
  `;

  bindNav(content, utils);

  content.querySelector('#btn-reset')?.addEventListener('click', () => {
    document.getElementById('access-wizard-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  content.querySelector('#btn-go-whitelist')?.addEventListener('click', () => {
    const formStep = utils.findStepByType('form');
    if (formStep) {
      utils.goToStep(formStep.step);
      document.getElementById('access-wizard-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  content.querySelectorAll('.access-wizard-copy-ip').forEach((button) => {
    button.addEventListener('click', async () => {
      const btnEl = button as HTMLButtonElement;
      const address = btnEl.dataset.copyValue;
      if (!address) { btnEl.textContent = utils.ui.copyAddressFailed || 'Error'; return; }
      try {
        await navigator.clipboard.writeText(address);
        btnEl.textContent = utils.ui.copiedAddress || 'Copiado';
      } catch (e) {
        btnEl.textContent = utils.ui.copyAddressFailed || 'Error';
      }
      window.setTimeout(() => {
        if (btnEl.isConnected) btnEl.textContent = utils.ui.copyAddress || 'Copiar';
      }, 1800);
    });
  });
};