const { composePlugins, withNx } = require('@nx/webpack');
const { TsconfigPathsPlugin } = require('tsconfig-paths-webpack-plugin');
const { resolve } = require('node:path');
const fs = require('node:fs');

// Nx plugins for webpack.
module.exports = composePlugins(
  withNx({
    target: 'node',
  }),
  (config) => {
    // --- extract aliases from tsconfig so that we can resolve @app routes ---
    const tsconfigPath = resolve(__dirname, '../../tsconfig.json');
    const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath, 'utf8'));
    const tsPaths = tsconfig.compilerOptions.paths || {};

    const alias = Object.keys(tsPaths).reduce((acc, key) => {
      const aliasKey = key.replace('/*', '');
      const aliasPath = resolve(
        __dirname,
        '../../',
        tsPaths[key][0].replace('/*', ''),
      );
      acc[aliasKey] = aliasPath;
      return acc;
    }, {});

    // --- extend resolve ---
    config.resolve ??= {};
    config.resolve.extensions ??= [];

    // ensure these exist (preserve existing ones)
    config.resolve.extensions = Array.from(
      new Set([...config.resolve.extensions, '.mts', '.ts', '.mjs', '.js']),
    );

    config.resolve.alias = {
      ...(config.resolve.alias ?? {}),
      ...alias,
      // '@google/adk$': resolve(__dirname, 'node_modules/@google/adk/esm/index.js'), Not used since I've patched the
      // package
    };

    config.output = {
      ...config.output,
      // save the outputted file as .cjs so that we can run it as a commonjs module
      filename: '[name].cjs',
      chunkFilename: '[name].chunk.cjs',
    };

    // Enable TS "paths" support for @app/* style imports
    config.resolve.plugins = [
      ...(config.resolve.plugins ?? []),
      new TsconfigPathsPlugin({
        configFile: resolve(__dirname, './tsconfig.json'),
        extensions: config.resolve.extensions,
      }),
    ];

    config.resolve.extensionAlias = {
      ...(config.resolve.extensionAlias ?? {}),
      '.js': ['.ts', '.js'],
      '.cjs': ['.cts', '.cjs'],
      '.mjs': ['.mts', '.mjs'],
    };

    // --- extend module rules ---
    config.module ??= {};
    config.module.rules ??= [];

    // Add support for .mts (and usually .ts too)
    config.module.rules.push({
      test: /\.mts/,
      loader: 'ts-loader',
      exclude: /node_modules/,
    });

    return config;
  },
);

