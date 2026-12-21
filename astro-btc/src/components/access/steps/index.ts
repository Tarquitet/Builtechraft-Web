// Auto-registra todos los renderers de pasos
// Para agregar un nuevo tipo, solo crea un archivo en esta carpeta

import type { WizardStep, StepRenderer } from '../types';

const stepModules = import.meta.glob('./*.ts', { eager: true }) as Record<string, { render: StepRenderer }>;

export const stepRenderers: Record<string, StepRenderer> = {};

Object.entries(stepModules).forEach(([path, module]) => {
  // Extrae el nombre del tipo desde el filename: "./rules.ts" -> "rules"
  const typeName = path.match(/\/([^/]+)\.ts$/)?.[1];
  if (typeName && module.render) {
    stepRenderers[typeName] = module.render;
  }
});