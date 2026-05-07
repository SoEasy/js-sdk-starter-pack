import { defineConfig, devices } from '@playwright/test';

/**
 * Конфигурация Playwright для E2E тестов SDK
 */
export default defineConfig({
  // Папка с E2E тестами
  testDir: './src/e2e',

  // Максимальное время выполнения одного теста
  timeout: 30 * 1000,

  // Настройки expect
  expect: {
    timeout: 5000
  },

  // Полный параллелизм по умолчанию отключен для E2E
  fullyParallel: false,

  // Количество ретраев при падении
  retries: process.env.CI ? 2 : 0,

  // Количество воркеров
  workers: process.env.CI ? 1 : undefined,

  // Репортеры
  reporter: 'html',

  // Встроенный веб-сервер для E2E тестов
  webServer: {
    command: 'npx http-server . -p 3000 -c-1',
    port: 3000,
    timeout: 120 * 1000,
    reuseExistingServer: !process.env.CI,
    cwd: './'
  },

  // Общие настройки для всех проектов
  use: {
    // Базовый URL для тестов
    baseURL: 'http://localhost:3000',

    // Трейс только при ретраях
    trace: 'on-first-retry',

    // Скриншоты только при падении
    screenshot: 'only-on-failure',

    // Видео только при падении
    video: 'retain-on-failure'
  },

  // Конфигурация проектов (браузеров)
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ]
});
