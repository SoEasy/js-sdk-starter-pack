import env from './environment/local';

Object.entries(env).forEach(([key, value]) => Object.defineProperty(global, key, { value }));
