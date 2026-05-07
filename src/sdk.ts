import { IPatchedWindow, ISDKFunction, ISDKImplementation } from './types';

const _sdkWindow: IPatchedWindow = window as unknown as IPatchedWindow;

class Sdk implements ISDKImplementation {
  ping(): Promise<string> {
    return Promise.resolve('pong');
  }
}

function initializeSdk(): void {
  const sdkStub = _sdkWindow.MySDK as ISDKFunction | undefined;

  const sdk = new Sdk();

  if (sdkStub?.queue) {
    const queue = sdkStub.queue;

    queue.forEach((command) => {
      try {
        const method = sdk[command.method];

        if (typeof method === 'function') {
          // @ts-ignore
          const result = method.apply(sdk, command.args);

          if (result instanceof Promise) {
            // @ts-ignore
            result.then(command.resolve).catch((error) => {
              console.error(`Error in queued command ${command.method}:`, error);
              command.reject();
            });
          } else {
            command.resolve(result);
          }
        } else {
          console.warn(`Unknown method: ${command.method}`);
          command.reject();
        }
      } catch (error) {
        console.error(`Error executing command ${command.method}:`, error);
        command.reject();
      }
    });

    queue.length = 0;
  }

  const sdkFunction: ISDKFunction = function (method: keyof ISDKImplementation, ...args: Array<unknown>): any {
    const sdkMethod = sdk[method];

    if (typeof sdkMethod === 'function') {
      // @ts-ignore
      const result: unknown = sdkMethod.apply(sdk, args);
      if (result instanceof Promise) {
        return result;
      } else {
        return Promise.resolve(result);
      }
    } else {
      return;
    }
  };
  sdkFunction.queue = [];

  _sdkWindow.MySDK = sdkFunction;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeSdk);
} else {
  initializeSdk();
}
