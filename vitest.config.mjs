import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig(() => ({
  plugins: [
    tsconfigPaths(),
    {
      configureServer(server) {
        const originalWarnOnce = server.config.logger.warnOnce;
        server.config.logger.warnOnce = (msg, options) => {
          if (!msg.includes('points to missing source files')) originalWarnOnce(msg, options);
        };
      }
    }
  ],
  test: {
    coverage: {
      include: ['src/**/*.{ts,tsx}', '!src/**/*.d.{ts,tsx}'],
      reporter: ['lcov', 'text', 'cobertura']
    },
    environment: 'jsdom',
    globals: true,
    include: ['src/**/__tests__/**/*.spec.{js,jsx,ts,tsx}'],
    exclude: ['node_modules'],
    setupFiles: ['./config/vitest-setup.mjs']
  }
}));
