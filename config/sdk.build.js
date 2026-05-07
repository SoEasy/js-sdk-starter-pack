const esbuild = require('esbuild');
const path = require('path');

const rootPath = process.cwd();
const resolvePath = path.resolve.bind(path, rootPath);

function getNodeEnv() {
  const env = process.env.NODE_ENV;
  if (!env) {
    throw new Error('No NODE_ENV specified, break');
  }
  return env;
}

function getEnvVariables() {
  const env = require(resolvePath(`./config/environment/${getNodeEnv()}.js`));
  return env;
}

const ENV_VARIABLES = getEnvVariables();

async function build() {
  try {
    const env = getNodeEnv();
    const isProd = env === 'prod';

    console.log(`Building for environment: ${env}`);

    await esbuild.build({
      entryPoints: [resolvePath('src/sdk.ts'), resolvePath('src/init.ts')],
      bundle: true,
      outdir: resolvePath('build/sdk'),
      platform: 'browser',
      target: 'es2020',
      format: 'iife',
      sourcemap: !isProd,
      minify: isProd,
      tsconfig: resolvePath('tsconfig.json'),
      loader: {
        '.ts': 'ts'
      },
      define: {
        'sdkUrl': JSON.stringify(ENV_VARIABLES.sdkUrl)
      },
      logLevel: 'info'
    });

    console.log('✅ Build completed successfully!');
  } catch (error) {
    console.error('❌ Build failed:', error);
    process.exit(1);
  }
}

void build();
