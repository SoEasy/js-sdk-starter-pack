export interface ISDKImplementation {
  ping: () => Promise<string>;
  // Add your methods here
}

export type TSDKCommand<Method extends keyof ISDKImplementation = keyof ISDKImplementation> =
  Method extends Method
    ? {
        method: Method;
        args: Parameters<ISDKImplementation[Method]>;
        resolve: (value: ISDKImplementation[Method] extends (...args: Array<any>) => infer R ? R : any) => void;
        reject: () => void;
      }
    : never;

export interface ISDKFunction {
  <K extends keyof ISDKImplementation>(
    method: K,
    ...args: ISDKImplementation[K] extends (...args: infer A) => any ? A : never
  ): ISDKImplementation[K] extends (...args: Array<any>) => infer R
    ? R extends Promise<any>
      ? R
      : Promise<R>
    : never;

  queue: Array<TSDKCommand>;
}

export interface IPatchedWindow extends Window {
  MySDK: ISDKFunction;
}
