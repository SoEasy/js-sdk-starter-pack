import type { ISDKFunction } from './types';

declare global {
  const sdkUrl: string;

  interface Window {
    MySDK: ISDKFunction;
  }
}

export {};
