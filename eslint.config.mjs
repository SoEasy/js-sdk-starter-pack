import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import eslintCustomConfig from './eslint.custom.config.mjs';

export default defineConfig([
  {
    ignores: ['**/config', '**/build', '**/*.config.js', '**/*.config.mjs', '**/coverage', '**/*.d.ts']
  },

  js.configs.recommended,

  eslintCustomConfig,

  {
    files: ['**/__tests__/**'],
    rules: {
      'no-unused-vars': 'off'
    }
  }
]);
