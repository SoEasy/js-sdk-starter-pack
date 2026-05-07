import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ISDKFunction } from '../types';

describe('sdk.ts', () => {
  let originalMySDK: any;

  beforeEach(() => {
    originalMySDK = window.MySDK;
    delete (window as any).MySDK;

    vi.clearAllMocks();
    vi.resetModules();
  });

  afterEach(() => {
    if (originalMySDK) {
      window.MySDK = originalMySDK;
    } else {
      delete (window as any).MySDK;
    }

    vi.resetModules();
  });

  it('должен заменить заглушку MySDK на реальную реализацию', async () => {
    const stubSDK = vi.fn() as unknown as ISDKFunction;
    stubSDK.queue = [];
    window.MySDK = stubSDK;

    await import('../sdk');

    expect(window.MySDK).toBeDefined();
    expect(window.MySDK).not.toBe(stubSDK);
    expect(typeof window.MySDK).toBe('function');
  });

  it('должен обработать команды из очереди заглушки', async () => {
    const resolveMock = vi.fn();

    const stubSDK = vi.fn() as unknown as ISDKFunction;
    stubSDK.queue = [{ method: 'ping', args: [], resolve: resolveMock, reject: vi.fn() }];
    window.MySDK = stubSDK;

    await import('../sdk');

    expect(stubSDK.queue).toHaveLength(0);
    expect(resolveMock).toHaveBeenCalledWith('pong');
  });

  it('должен очистить очередь после обработки', async () => {
    const stubSDK = vi.fn() as unknown as ISDKFunction;
    stubSDK.queue = [
      { method: 'ping', args: [], resolve: vi.fn(), reject: vi.fn() },
      { method: 'ping', args: [], resolve: vi.fn(), reject: vi.fn() }
    ];
    window.MySDK = stubSDK;

    await import('../sdk');

    expect(stubSDK.queue).toHaveLength(0);
  });

  it('должен корректно обработать неизвестный метод', async () => {
    const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const stubSDK = vi.fn() as unknown as ISDKFunction;
    // @ts-ignore
    stubSDK.queue = [{ method: 'unknownMethod' as any, args: [], resolve: vi.fn(), reject: vi.fn() }];
    window.MySDK = stubSDK;

    await import('../sdk');

    expect(consoleWarnSpy).toHaveBeenCalledWith(expect.stringContaining('Unknown method'));

    consoleWarnSpy.mockRestore();
  });

  it('должен возвращать промис для вызовов методов', async () => {
    window.MySDK = { queue: [] } as any;

    await import('../sdk');

    const result = window.MySDK('ping');

    expect(result).toBeInstanceOf(Promise);
  });

  it('должен вернуть pong при вызове ping', async () => {
    window.MySDK = { queue: [] } as any;

    await import('../sdk');

    const result = await window.MySDK('ping');

    expect(result).toBe('pong');
  });

  it('должен инициализировать новую очередь после замены заглушки', async () => {
    const stubSDK = vi.fn() as unknown as ISDKFunction;
    stubSDK.queue = [];
    window.MySDK = stubSDK;

    await import('../sdk');

    expect(window.MySDK.queue).toBeDefined();
    expect(Array.isArray(window.MySDK.queue)).toBe(true);
    expect(window.MySDK.queue).toHaveLength(0);
  });

  it('должен вернуть undefined для неизвестных методов', async () => {
    window.MySDK = { queue: [] } as any;

    await import('../sdk');

    // @ts-ignore
    const result = await window.MySDK('unknownMethod');

    expect(result).toBeUndefined();
  });

  it('должен ждать DOMContentLoaded если document.readyState === loading', async () => {
    const originalReadyState = document.readyState;
    Object.defineProperty(document, 'readyState', {
      configurable: true,
      get: () => 'loading'
    });

    const addEventListenerSpy = vi.spyOn(document, 'addEventListener');

    window.MySDK = { queue: [] } as any;

    await import('../sdk');

    expect(addEventListenerSpy).toHaveBeenCalledWith('DOMContentLoaded', expect.any(Function));

    Object.defineProperty(document, 'readyState', {
      configurable: true,
      get: () => originalReadyState
    });

    addEventListenerSpy.mockRestore();
  });
});
