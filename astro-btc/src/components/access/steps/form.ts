import type { StepRenderer } from '../types';
import { stepHeader, navFooter, bindNav } from './_shared';
import { verifyUsername, submitRequest, mapService } from './_formActions';

const ACCOUNT_OPTIONS: { value: string; label: string }[] = [
  { value: 'premium', label: 'Premium (Mojang/Microsoft)' },
  { value: 'elyby', label: 'Ely.by (Non-Premium)' },
];

export const render: StepRenderer = (step, state, utils, content) => {
  if (!step) return;

  const currentAccountType = state.selected.accountType || 'premium';
  const defaultSubmitText = step.submitText || 'Submit request';
  let verified: { uuid: string; name: string; type: string } | null = null;
  let isSubmitting = false;

  content.innerHTML = `
    ${stepHeader(step, utils)}

    <form id="whitelist-form" class="max-w-md mx-auto space-y-5" novalidate>

      <!-- TIPO DE CUENTA -->
      <div class="flex flex-col gap-2">
        <label class="text-sm font-bold uppercase tracking-wide text-theme-main" for="field-accountType">
          ${utils.ui.accountTypeLabel || 'Account type'} *
        </label>
        <select id="field-accountType" name="accountType"
          class="px-4 py-3 bg-theme-alternate border-2 border-theme-1 text-theme-main focus:border-btc-orange focus:outline-none transition-colors">
          ${ACCOUNT_OPTIONS.map(o => `
            <option value="${o.value}" ${o.value === currentAccountType ? 'selected' : ''}>${o.label}</option>
          `).join('')}
        </select>
        <p class="text-xs text-theme-muted">
          ${utils.ui.changeAccountHint || 'You can change this if you made a mistake earlier.'}
        </p>
      </div>

      ${(step.fields || []).map((f) => {
        if (f.type === 'text') {
          return `
            <div class="flex flex-col gap-2">
              <label class="text-sm font-bold uppercase tracking-wide text-theme-main" for="field-${f.name}">${f.label}${f.required ? ' *' : ''}</label>
              <div class="flex gap-2">
                <input id="field-${f.name}" type="text" name="${f.name}" placeholder="${f.placeholder || ''}" ${f.required ? 'required' : ''} data-validate="${f.validate || ''}"
                  class="flex-1 px-4 py-3 bg-theme-alternate border-2 border-theme-1 text-theme-main focus:border-btc-orange focus:outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed" />
                ${f.verify ? `
                  <button type="button" id="btn-verify"
                    class="shrink-0 px-4 py-3 border-2 border-btc-orange text-btc-orange font-bold uppercase tracking-wider text-xs hover:bg-btc-orange hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    ${utils.ui.verify || 'Verify'}
                  </button>` : ''}
              </div>
              <p class="field-error text-red-500 text-xs hidden"></p>
              <p id="verify-status" class="text-xs min-h-[1rem]"></p>
            </div>`;
        }
        if (f.type === 'checkbox') {
          return `
            <div class="flex flex-col gap-2">
              <label class="flex items-start gap-3 cursor-pointer select-none">
                <input type="checkbox" name="${f.name}" ${f.required ? 'required' : ''} class="w-5 h-5 accent-btc-orange cursor-pointer disabled:opacity-50" />
                <span class="text-sm text-theme-main">${f.label}${f.required ? ' *' : ''}
                  <a href="${utils.rulesUrl}" target="_blank" rel="noopener noreferrer" class="text-btc-orange underline ml-1">${utils.ui.readRules || ''}</a>
                </span>
              </label>
              <p class="field-error text-red-500 text-xs hidden"></p>
            </div>`;
        }
        return '';
      }).join('')}

      <button type="submit" id="form-submit" disabled
        class="w-full px-8 py-4 bg-btc-orange text-white font-bold uppercase tracking-wider hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
        ${defaultSubmitText}
      </button>
      <p id="form-status" class="text-center text-sm min-h-[1.5rem]"></p>
    </form>
    ${navFooter(utils)}
  `;

  bindNav(content, utils);

  const form = content.querySelector('#whitelist-form') as HTMLFormElement;
  const statusEl = content.querySelector('#form-status') as HTMLParagraphElement;
  const submitBtn = content.querySelector('#form-submit') as HTMLButtonElement;
  const verifyBtn = content.querySelector('#btn-verify') as HTMLButtonElement;
  const verifyStatus = content.querySelector('#verify-status') as HTMLParagraphElement;
  const usernameInput = content.querySelector('input[data-validate="username"]') as HTMLInputElement;
  const accountSelect = content.querySelector('#field-accountType') as HTMLSelectElement;
  const rulesCheckbox = content.querySelector('input[type="checkbox"]') as HTMLInputElement;

  // ===== Helper para mensajes de "No encontrado" específicos por red =====
  function getNotFoundMessage(name: string, accountType: string): string {
    const key = accountType === 'premium' ? 'usernameNotFoundPremium' : 'usernameNotFoundElyby';
    const template = (utils.ui as any)[key];
    if (template) return template.replace('{name}', name);
    
    const networkName = accountType === 'premium' ? 'Mojang' : 'Ely.by';
    return `❌ ${name} not found on ${networkName}. Check the username or change account type.`;
  }

  // ===== Validación en vivo para habilitar/deshabilitar el botón =====
  function checkFormValidity(): boolean {
    const username = usernameInput?.value.trim() || '';
    const usernameValid = /^[a-zA-Z0-9_]{3,16}$/.test(username);
    const rulesChecked = rulesCheckbox?.checked || false;
    return usernameValid && rulesChecked;
  }

  function updateSubmitButton(): void {
    if (submitBtn) submitBtn.disabled = !checkFormValidity() || isSubmitting;
  }

  usernameInput?.addEventListener('input', () => {
    verified = null;
    updateSubmitButton();
  });
  rulesCheckbox?.addEventListener('change', updateSubmitButton);

  // ===== Al cambiar el tipo de cuenta, limpiar verificación =====
  accountSelect?.addEventListener('change', () => {
    verified = null;
    if (verifyStatus) {
      verifyStatus.textContent = '';
      verifyStatus.className = 'text-xs min-h-[1rem]';
    }
  });

  // ===== Verificación manual =====
  if (verifyBtn && usernameInput && accountSelect) {
    verifyBtn.addEventListener('click', async () => {
      const name = usernameInput.value.trim();
      const accountType = accountSelect.value;
      verifyBtn.disabled = true;
      verifyStatus.textContent = utils.ui.verifying || 'Verifying...';
      verifyStatus.className = 'text-xs text-theme-muted';
      verified = null;

      const result = await verifyUsername(step.endpoint || '', step.secret || '', name, accountType);

      if (result.status === 'ok') {
        verified = { uuid: result.uuid, name: result.name, type: result.type };
        verifyStatus.textContent = `✅ ${result.name} (${result.type}) · ${result.uuid}`;
        verifyStatus.className = 'text-xs text-green-500 font-bold';
      } else if (result.status === 'notfound') {
        verifyStatus.textContent = getNotFoundMessage(name, accountType);
        verifyStatus.className = 'text-xs text-red-500 font-bold';
      } else {
        verifyStatus.textContent = `⚠️ ${result.message}`;
        verifyStatus.className = 'text-xs text-yellow-500';
      }
      verifyBtn.disabled = false;
    });
  }

  // ===== Validación de campos al perder foco =====
  function validateField(input: HTMLInputElement): boolean {
    const wrapper = input.closest('.flex.flex-col.gap-2') as HTMLElement;
    const errorEl = wrapper?.querySelector('.field-error') as HTMLElement;
    let valid = true, msg = '';
    if (input.type === 'checkbox') {
      if (input.required && !input.checked) { valid = false; msg = utils.ui.requiredField || 'Required'; }
    } else {
      if (input.required && !input.value.trim()) { valid = false; msg = utils.ui.requiredField || 'Required'; }
      if (input.dataset.validate === 'username' && input.value.trim() && !/^[a-zA-Z0-9_]{3,16}$/.test(input.value.trim())) {
        valid = false; msg = utils.ui.invalidUsername || 'Invalid username';
      }
    }
    if (errorEl) { errorEl.textContent = msg; errorEl.classList.toggle('hidden', valid); }
    return valid;
  }
  form.querySelectorAll('input').forEach((i) => i.addEventListener('blur', () => validateField(i as HTMLInputElement)));

  // ===== Bloquear/Desbloquear campos y Cooldown =====
  function lockForm(): void {
    isSubmitting = true;
    form.querySelectorAll('input, select, button').forEach((el) => {
      (el as HTMLInputElement | HTMLSelectElement | HTMLButtonElement).disabled = true;
    });
  }

  function unlockForm(): void {
    isSubmitting = false;
    form.querySelectorAll('input, select, button').forEach((el) => {
      (el as HTMLInputElement | HTMLSelectElement | HTMLButtonElement).disabled = false;
    });
    updateSubmitButton();
  }

  function startCooldown(seconds = 5): void {
    let remaining = seconds;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = `${defaultSubmitText} (${remaining}s)`;
    }

    const timer = window.setInterval(() => {
      remaining--;
      if (!submitBtn || !submitBtn.isConnected) {
        window.clearInterval(timer);
        return;
      }
      if (remaining > 0) {
        submitBtn.textContent = `${defaultSubmitText} (${remaining}s)`;
            } else {
        window.clearInterval(timer);
        submitBtn.textContent = defaultSubmitText;
        verified = null;
        if (usernameInput) usernameInput.value = '';
        if (rulesCheckbox) rulesCheckbox.checked = false;
        if (verifyStatus) {
          verifyStatus.textContent = '';
          verifyStatus.className = 'text-xs min-h-[1rem]';
        }
        unlockForm();
      }

    }, 1000);
  }

  // ===== Submit =====
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const inputs = Array.from(form.querySelectorAll('input')) as HTMLInputElement[];
    if (!inputs.map(validateField).every(Boolean)) return;

    // 1. Construir data ANTES de bloquear el form
    const formData = new FormData(form);
    const data: Record<string, any> = {};
    (step.fields || []).forEach((f) => {
      data[f.name] = f.type === 'checkbox' ? formData.has(f.name) : String(formData.get(f.name) || '').trim();
    });

    const accountType = accountSelect?.value || 'premium';
    data.service = mapService(accountType);

    // 2. Bloquear UI
    lockForm();
    statusEl.textContent = utils.ui.sending || 'Sending...';
    statusEl.className = 'text-center text-sm text-theme-muted';

    // 3. Verificación automática si no se verificó manualmente
    if (!verified) {
      const name = usernameInput.value.trim();
      const verifyResult = await verifyUsername(step.endpoint || '', step.secret || '', name, accountType);

      if (verifyResult.status !== 'ok') {
        statusEl.textContent = verifyResult.status === 'notfound'
          ? getNotFoundMessage(name, accountType)
          : `⚠️ ${verifyResult.message}`;
        statusEl.className = 'text-center text-sm text-red-500 font-bold';
        unlockForm();
        return;
      }
      verified = { uuid: verifyResult.uuid, name: verifyResult.name, type: verifyResult.type };
    }

    if (verified) {
      data.uuid = verified.uuid;
      data.type = verified.type;
    }

    // 4. Enviar solicitud
    const result = await submitRequest(step.endpoint || '', step.secret || '', data);

    if (result.ok) {
      if (result.message === 'whitelist') {
        statusEl.innerHTML = `✅ ${result.detail || 'Already on the whitelist.'}`;
        statusEl.className = 'text-center text-sm text-green-500 font-bold';
      } else if (result.message === 'pending') {
        statusEl.innerHTML = `⏳ ${result.detail || 'Request registered.'}`;
        statusEl.className = 'text-center text-sm text-yellow-500 font-bold';
      } else {
        statusEl.innerHTML = `✅ ${result.detail || step.successMessage || 'Sent'}`;
        statusEl.className = 'text-center text-sm text-green-500 font-bold';
      }
      startCooldown(5);
    } else {
      if (result.message === 'banned') {
        const discordLink = utils.links?.discord || '#';
        const discordText = utils.ui.joinDiscord || 'Join Discord';
        statusEl.innerHTML = `🚫 ${result.detail || 'You are banned.'} <a href="${discordLink}" target="_blank" rel="noopener noreferrer" class="text-btc-orange underline ml-1">${discordText}</a>`;
        startCooldown(5);
      } else {
        statusEl.innerHTML = `❌ ${result.detail || result.message || 'Error'}`;
        unlockForm();
      }
      statusEl.className = 'text-center text-sm text-red-500 font-bold';
    }
  });

  updateSubmitButton();
};
