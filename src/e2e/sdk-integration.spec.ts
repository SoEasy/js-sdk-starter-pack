import { test, expect } from '@playwright/test';

type TTestResults = {
  sdkLoaded: boolean;
  queueProcessed: boolean;
  pingCalls: Array<any>;
};

test.describe('SDK Integration', () => {
  test.beforeEach(async ({ page }) => {
    page.on('console', (msg) => console.log('PAGE LOG:', msg.text()));
    page.on('pageerror', (error) => console.log('PAGE ERROR:', error.message));
    page.on('requestfailed', (request) => {
      console.log('REQUEST FAILED:', request.url(), request.failure()?.errorText);
    });
  });

  test('should initialize MySDK stub before SDK loads', async ({ page }) => {
    await page.goto('/src/e2e/fixtures/test-page.html');

    const sdkExists = await page.evaluate(() => {
      return typeof window.MySDK === 'function';
    });

    expect(sdkExists).toBe(true);

    const queueExists = await page.evaluate(() => {
      return Array.isArray(window.MySDK.queue);
    });

    expect(queueExists).toBe(true);
  });

  test('should queue commands called before SDK loads', async ({ page }) => {
    await page.route('**/sdk.js', (route) => route.abort());
    await page.goto('/src/e2e/fixtures/test-page.html');

    await page.evaluate(() => {
      window.MySDK('ping');
      window.MySDK('ping');
    });

    const queueLength = await page.evaluate(() => {
      return window.MySDK.queue.length;
    });

    expect(queueLength).toBe(2);
    page.unroute('**/sdk.js');
  });

  test('should load SDK script dynamically', async ({ page }) => {
    await page.goto('/src/e2e/fixtures/test-page.html');

    await page.waitForFunction(
      () => {
        const scripts = Array.from(document.getElementsByTagName('script'));
        return scripts.some((script) => script.src.includes('sdk.js'));
      },
      { timeout: 5000 }
    );

    const sdkScriptExists = await page.evaluate(() => {
      const scripts = Array.from(document.getElementsByTagName('script'));
      return scripts.some((script) => script.src.includes('sdk.js'));
    });

    expect(sdkScriptExists).toBe(true);
  });

  test('should process queued commands after SDK loads', async ({ page }) => {
    await page.goto('/src/e2e/fixtures/test-page.html');

    const results = await page.evaluate(() => {
      const p1 = window.MySDK('ping');
      const p2 = window.MySDK('ping');
      const p3 = window.MySDK('ping');

      return Promise.all([p1, p2, p3]);
    });

    expect(results).toHaveLength(3);
    results.forEach((result) => {
      expect(result).toBe('pong');
    });

    const queueLength = await page.evaluate(() => {
      return window.MySDK.queue.length;
    });

    expect(queueLength).toBe(0);
  });

  test('should handle calls after SDK is fully loaded', async ({ page }) => {
    await page.goto('/src/e2e/fixtures/test-page.html');

    await page.waitForFunction(
      () => {
        return window.MySDK && window.MySDK.queue.length === 0;
      },
      { timeout: 10000 }
    );

    const result = await page.evaluate(() => {
      return window.MySDK('ping');
    });

    expect(result).toBe('pong');

    const queueLength = await page.evaluate(() => {
      return window.MySDK.queue.length;
    });

    expect(queueLength).toBe(0);
  });

  test('full integration: init → sdk → result', async ({ page }) => {
    await page.goto('/src/e2e/fixtures/test-page.html');

    const stubCreated = await page.evaluate(() => {
      return typeof window.MySDK === 'function' && Array.isArray(window.MySDK.queue);
    });
    expect(stubCreated).toBe(true);

    const earlyCallPromise = page.evaluate(() => {
      return window.MySDK('ping');
    });

    await page.waitForFunction(
      () => {
        const scripts = Array.from(document.getElementsByTagName('script'));
        return scripts.some((script) => script.src.includes('sdk.js'));
      },
      { timeout: 5000 }
    );

    const earlyResult = await earlyCallPromise;
    expect(earlyResult).toBe('pong');

    const queueProcessed = await page.waitForFunction(
      () => {
        return window.MySDK.queue.length === 0;
      },
      { timeout: 5000 }
    );
    expect(queueProcessed).toBeTruthy();

    const lateResult = await page.evaluate(() => {
      return window.MySDK('ping');
    });
    expect(lateResult).toBe('pong');
  });

  test('should not duplicate SDK script on multiple calls', async ({ page }) => {
    await page.goto('/src/e2e/fixtures/test-page.html');

    await page.reload();
    await page.waitForTimeout(100);
    await page.reload();
    await page.waitForTimeout(100);

    const scriptCount = await page.evaluate(() => {
      const scripts = Array.from(document.getElementsByTagName('script'));
      return scripts.filter((script) => script.src.includes('sdk.js')).length;
    });

    expect(scriptCount).toBeLessThanOrEqual(1);
  });

  test('should expose testResults for debugging', async ({ page }) => {
    await page.goto('/src/e2e/fixtures/test-page.html');

    await page.waitForFunction(
      () => {
        return window.MySDK && window.MySDK.queue.length === 0;
      },
      { timeout: 10000 }
    );

    await page.click('#ping-btn');
    await page.waitForTimeout(500);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const testResults: TTestResults = await page.evaluate(() => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return,@typescript-eslint/no-unsafe-member-access
      return (window as any).testResults;
    });

    expect(testResults).toBeDefined();
    expect(testResults.sdkLoaded).toBe(true);
    expect(testResults.queueProcessed).toBe(true);
    expect(testResults.pingCalls.length).toBeGreaterThan(0);
  });
});
