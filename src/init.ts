import { IPatchedWindow, ISDKImplementation, TSDKCommand } from './types';

(function (windowObj: IPatchedWindow, documentObj: Document, sdkScriptUrl: string, scriptTag: 'script' = 'script') {
  windowObj.MySDK =
    windowObj.MySDK ||
    function <T extends keyof ISDKImplementation = keyof ISDKImplementation>(
      method: T,
      ...args: Parameters<ISDKImplementation[T]>
    ) {
      return new Promise((resolve, reject) => {
        windowObj.MySDK.queue.push({
          method,
          args,
          resolve,
          reject
        } as TSDKCommand<T>);
      });
    };

  windowObj.MySDK.queue = windowObj.MySDK.queue || [];

  const scripts: Array<HTMLScriptElement> = Array.from(documentObj.getElementsByTagName<'script'>(scriptTag));
  const alreadyHasScript = scripts.some((existsScript) => existsScript.src === sdkScriptUrl);
  if (alreadyHasScript) {
    return;
  }

  const scriptElement = documentObj.createElement(scriptTag);
  scriptElement.async = true;
  scriptElement.src = sdkScriptUrl;

  documentObj.head.appendChild(scriptElement);
})(
  // @ts-ignore
  window,
  document,
  sdkUrl
);
