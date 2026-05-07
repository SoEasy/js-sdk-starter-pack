# JS SDK Starter Kit

A minimal starter kit for building browser SDKs with a queue-based pre-load pattern and a two-file architecture.

Inspired by how Google Tag Manager and Yandex Metrica work: callers don't need to wait for the SDK to load — all calls are buffered and processed once the script arrives.

## Architecture

Two build entry points:

1. **`src/init.ts`** — lightweight loader script. Embed in `<head>` on the client site. Creates a `window.MySDK` stub that queues all calls until the real SDK loads, then dynamically adds the SDK script.
2. **`src/sdk.ts`** — the real SDK. Processes the queue accumulated by the stub, replaces it with the actual implementation.

```
Client site embeds init script in <head>
           ↓
MySDK('ping') called immediately → goes to queue
           ↓
SDK script loads asynchronously
           ↓
Queue is processed, stub is replaced with real SDK
           ↓
Subsequent calls go directly to the SDK
```

## Usage

Embed the init script in `<head>`:

```html
<script src="https://cdn.example.com/init.js"></script>
```

Then call the SDK — returns a Promise in all cases:

```javascript
MySDK('ping').then(result => console.log(result)); // 'pong'
```

Or with async/await:

```javascript
const result = await MySDK('ping');
```

## How to add a new method

### 1. Add the method to `ISDKImplementation` in `src/types.ts`

```typescript
export interface ISDKImplementation {
  ping: () => Promise<string>;
  getVersion: () => Promise<string>; // new method
}
```

### 2. Implement it in the `Sdk` class in `src/sdk.ts`

```typescript
class Sdk implements ISDKImplementation {
  ping(): Promise<string> {
    return Promise.resolve('pong');
  }

  getVersion(): Promise<string> {
    return Promise.resolve('1.0.0');
  }
}
```

Public types for `MySDK()` are derived automatically from `ISDKImplementation`.

## Build

Tool: **esbuild** (IIFE format, target es2020)

```bash
yarn build:sdk        # production build (minified, no sourcemaps)
yarn build:sdk:stage  # staging build
yarn build:sdk:pre    # pre-production build
yarn build:sdk:local  # local build for E2E tests
```

Output: `build/sdk/sdk.js` and `build/sdk/init.js`

## Testing

```bash
yarn test               # unit tests (vitest)
yarn test:e2e:sdk       # E2E tests (playwright, builds first)
yarn lint-typescript    # eslint
yarn typechecking       # tsc --noEmit
```

## Environments (`config/environment/`)

Each environment exports a single `sdkUrl` — the full URL to `sdk.js`:

| Environment | File | URL |
|-------------|------|-----|
| prod | `prod.js` | `https://cdn.example.com/sdk.js` |
| dev (staging) | `dev.js` | `https://cdn-staging.example.com/sdk.js` |
| pre | `pre.js` | `https://cdn-pre.example.com/sdk.js` |
| local | `local.js` | `http://localhost:3000/build/sdk/sdk.js` |

## Build constants

Injected via esbuild `define`:

- `sdkUrl` — full URL to `sdk.js`, used by `init.ts` to load the SDK dynamically

## Pre-commit hooks

- `lint-typescript`
- `typechecking`
