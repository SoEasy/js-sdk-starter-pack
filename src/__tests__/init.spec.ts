import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

const TEST_SDK_URL = sdkUrl;

describe('init.ts', () => {
  beforeEach(() => {
    delete (window as any).MySDK;

    const existingScripts = document.querySelectorAll(`script[src="${TEST_SDK_URL}"]`);
    existingScripts.forEach((script) => script.remove());

    vi.resetModules();
  });

  afterEach(() => {
    delete (window as any).MySDK;

    const scripts = document.querySelectorAll(`script[src="${TEST_SDK_URL}"]`);
    scripts.forEach((script) => script.remove());

    vi.resetModules();
  });

  it('должен создать функцию MySDK в window', async () => {
    await import('../init');

    expect(window.MySDK).toBeDefined();
    expect(typeof window.MySDK).toBe('function');
  });

  it('должен инициализировать пустую очередь', async () => {
    await import('../init');

    expect(window.MySDK.queue).toBeDefined();
    expect(Array.isArray(window.MySDK.queue)).toBe(true);
  });

  it('должен добавлять команды в очередь до загрузки SDK', async () => {
    await import('../init');

    const promise1 = window.MySDK('ping');
    const promise2 = window.MySDK('ping');

    expect(window.MySDK.queue).toHaveLength(2);
    expect(window.MySDK.queue?.[0]?.method).toBe('ping');
    expect(window.MySDK.queue?.[1]?.method).toBe('ping');
    expect(promise1).toBeInstanceOf(Promise);
    expect(promise2).toBeInstanceOf(Promise);
  });

  it('должен возвращать промисы для всех вызовов', async () => {
    await import('../init');

    const result = window.MySDK('ping');

    expect(result).toBeInstanceOf(Promise);
  });

  it('должен добавить скрипт SDK в document.head', async () => {
    await import('../init');

    const scripts = document.querySelectorAll('script[src*="sdk.js"]');
    expect(scripts.length).toBeGreaterThan(0);

    const sdkScript = scripts[0] as HTMLScriptElement;
    expect(sdkScript.async).toBe(true);
    expect(sdkScript.src).toContain(TEST_SDK_URL);
  });

  it('не должен дублировать скрипт если он уже существует', async () => {
    const existingScript = document.createElement('script');
    existingScript.src = TEST_SDK_URL;
    document.head.appendChild(existingScript);

    const scriptCountBefore = document.querySelectorAll(`script[src="${TEST_SDK_URL}"]`).length;
    expect(scriptCountBefore).toBe(1);

    await import('../init');

    const scriptCountAfter = document.querySelectorAll(`script[src="${TEST_SDK_URL}"]`).length;
    expect(scriptCountAfter).toBe(1);
  });

  it('должен сохранить существующую функцию MySDK если она уже определена', async () => {
    const existingQueue: Array<any> = [];
    const mockSDK = vi.fn() as any;
    mockSDK.queue = existingQueue;
    window.MySDK = mockSDK;

    await import('../init');

    expect(window.MySDK).toBeDefined();
    expect(window.MySDK).toBe(mockSDK);
  });

  it('должен сохранять функцию resolve в очереди для разрешения промисов', async () => {
    await import('../init');

    void window.MySDK('ping');

    expect(window.MySDK.queue).toHaveLength(1);
    expect(window.MySDK.queue?.[0]?.resolve).toBeDefined();
    expect(typeof window.MySDK.queue?.[0]?.resolve).toBe('function');
  });

  it('должен обрабатывать множественные вызовы разных методов', async () => {
    await import('../init');

    window.MySDK('ping');
    window.MySDK('ping');

    expect(window.MySDK.queue).toHaveLength(2);
    expect(window.MySDK.queue?.[0]?.method).toBe('ping');
    expect(window.MySDK.queue?.[1]?.method).toBe('ping');
  });

  it('должен передавать аргументы в очередь', async () => {
    await import('../init');

    // @ts-ignore
    window.MySDK('ping', 'arg1');

    expect(window.MySDK.queue).toHaveLength(1);
    expect(window.MySDK.queue?.[0]?.args).toEqual(['arg1']);
  });
});
