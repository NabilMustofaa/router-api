import { registry } from './registry.js';
import { groqProvider } from './groq.js';
import { openRouterProvider } from './openrouter.js';
import { ollamaProvider } from './ollama.js';

// Register standard active providers in registry
registry.register(groqProvider);
registry.register(openRouterProvider);
registry.register(ollamaProvider);

export { registry } from './registry.js';
export { AIProvider } from './base.js';
export * from './types.js';
export { groqProvider } from './groq.js';
export { openRouterProvider } from './openrouter.js';
export { ollamaProvider } from './ollama.js';
