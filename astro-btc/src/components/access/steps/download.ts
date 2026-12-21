import type { StepRenderer } from '../types';
import { stepHeader, bindNav } from './_shared';

export const render: StepRenderer = (step, state, utils, content) => {
  // Buscar el paso de launcher por selectionKey (no por número)
  const launcherStep = utils.wizardSteps.find((s) => utils.selectionKeyFor(s) === 'launcher');
  const launcher = launcherStep?.items?.find((item: any) => item.id === state.selected.launcher);
  const hasDownloadUrl = typeof launcher?.downloadUrl === 'string' && launcher.downloadUrl.trim().length > 0;

  const goGuide = () => {
    const guideStep = utils.findStepByType('guide');
    if (guideStep) utils.goToStep(guideStep.step);
  };

  if (!step || !launcher) {
    content.innerHTML = `
      ${step ? stepHeader(step, utils) : ''}
      <div class="text-center max-w-2xl mx-auto">
        <p class="text-theme-main">${utils.ui.launcherDownloadUnavailable || 'No se encontró el launcher seleccionado.'}</p>
        <button id="btn-continue-download" class="access-wizard-download-continue mt-6">${utils.ui.continueToGuide || 'Continuar'}</button>
      </div>
    `;
  } else {
    const launcherName = launcher.name || launcher.id;
    const description = (step.content || '').replace('{launcher}', launcherName);
    const downloadAction = hasDownloadUrl
      ? `<a class="access-wizard-download-link" href="${launcher.downloadUrl}" target="_blank" rel="noopener noreferrer">${step.downloadButton || 'Descargar'}</a>`
      : `<p class="text-theme-main">${utils.ui.launcherDownloadUnavailable || 'Sin enlace de descarga.'}</p>`;

    content.innerHTML = `
      ${stepHeader(step, utils)}
      <div class="text-center max-w-2xl mx-auto">
        <p class="mt-4 text-lg text-theme-main leading-relaxed">${description}</p>
        <div class="access-wizard-download-actions">
          ${downloadAction}
          <button id="btn-continue-download" class="access-wizard-download-continue">${step.continueButton || 'Continuar'}</button>
        </div>
      </div>
    `;
  }

  bindNav(content, utils);
  content.querySelector('#btn-continue-download')?.addEventListener('click', goGuide);
};