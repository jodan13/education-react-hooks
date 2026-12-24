import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginSass } from '@rsbuild/plugin-sass';

export default defineConfig({
  plugins: [
    pluginReact({ swcReactOptions: { runtime: 'classic' } }),
    pluginSass(),
  ],
  html: { template: './index.html' },
  source: {
    define: {
      'process.env.PUBLIC_URL': JSON.stringify(''),
      'process.env.REACT_APP_CLIENT_ID': JSON.stringify(process.env.REACT_APP_CLIENT_ID || ''),
      'process.env.REACT_APP_CLIENT_SECRET': JSON.stringify(''),
    },
  },
  output: { distPath: { root: 'build' } },
  server: { host: '127.0.0.1', historyApiFallback: true },
});
