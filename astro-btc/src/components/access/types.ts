// Contrato que cumplen todos los renderers de pasos

export interface WizardStep {
  step: number;
  type: 'rules' | 'grid' | 'download' | 'guide' | 'form';
  selectionKey?: 'platform' | 'edition' | 'accountType' | 'launcher';
  translationKey: string;
  label?: string;
  title?: string;
  subtitle?: string;
  items?: any[];
  content?: string;
  buttonText?: string;
  downloadButton?: string;
  continueButton?: string;
  submitText?: string;
  successMessage?: string;
  endpoint?: string;
  secret?: string;
  fields?: FormField[];
}

export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'select' | 'checkbox';
  required?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  validate?: 'username' | 'uuid';
  verify?: boolean;
}

export interface WizardState {
  currentStep: number;
  selected: Record<string, string>;
  rulesAccepted: boolean;
}

export interface WizardUI {
  back: string;
  backToTop: string;
  readRules: string;
  acceptRules: string;
  acceptContinue: string;
  step: string;
  rulesTitle?: string;
  rulesDescription?: string;
  guideMissing?: string;
  copyAddress?: string;
  copiedAddress?: string;
  copyAddressFailed?: string;
  continueToGuide?: string;
  launcherDownloadUnavailable?: string;
  sending?: string;
  requiredField?: string;
  invalidUsername?: string;
  requestSent?: string;
  requestWhitelist?: string;
  accountTypeLabel?: string;
  restart?: string;
  noOptions?: string;
  // Nuevas para verificación de username
  verify?: string;
  verifying?: string;
  usernameNotFound?: string;
  changeAccountHint?: string;
  joinDiscord?: string;
}

export interface ServerConfig {
  JavaSmp: string;
  JavaCreative: string;
  BedrockSmp: string;
  BedrockCreative: string;
  BedrockPort: string;
  JavaMin: string;
  JavaMax: string;
  BedrockVer: string;
}

export interface WizardUtils {
  ui: WizardUI;
  links: any;
  rulesUrl: string;
  serverConfig: ServerConfig;
  wizardSteps: WizardStep[];
  goToStep: (step: number) => void;
  goNext: () => void;
  goBack: () => void;
  updateProgress: () => void;
  findStepByType: (type: string) => WizardStep | undefined;
  restart: () => void;
  firstStep: number;
  filterItems: (step: WizardStep) => any[];
  selectionKeyFor: (step: WizardStep) => string;
}

export type StepRenderer = (
  step: WizardStep,
  state: WizardState,
  utils: WizardUtils,
  contentElement: HTMLElement
) => void;