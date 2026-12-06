import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

import { comment } from '@webdeveric/utils/comment';
import CopyPlugin from 'copy-webpack-plugin';
import corejsPackage from 'core-js/package.json' with { type: 'json' };
import CssMinimizerPlugin from 'css-minimizer-webpack-plugin';
import HtmlWebpackPlugin from 'html-webpack-plugin';
import MiniCssExtractPlugin from 'mini-css-extract-plugin';
import MinimizerPlugin from 'minimizer-webpack-plugin';
import WebExtPlugin from 'web-ext-plugin';
// eslint-disable-next-line import/no-named-as-default
import webpack, { type Compiler, type Configuration, type WebpackOptionsNormalized } from 'webpack';
import { WebpackAssetsManifest } from 'webpack-assets-manifest';
import { SubresourceIntegrityPlugin } from 'webpack-subresource-integrity';

import manifest from './src/manifest.json' with { type: 'json' };
import tsconfig from './tsconfig.base.json' with { type: 'json' };
import webExtConfig from './web-ext-config.mjs';

export default function (
  _env: Record<string, boolean | string>,
  argv: Pick<WebpackOptionsNormalized, 'mode'>,
): Configuration {
  const isProd = argv.mode === 'production';
  const dirname = import.meta.dirname;
  const runnerDebug = process.env['RUNNER_DEBUG'] === '1';
  const buildTimestamp = new Date().toISOString();
  // The installed `core-js` minor version, so swc considers polyfills added after 3.0.
  const corejsVersion = corejsPackage.version.split('.').slice(0, 2).join('.');

  const alias = Object.fromEntries(
    Object.entries(tsconfig.compilerOptions.paths).reduce<[key: string, path: string][]>((entries, [key, value]) => {
      const firstValue = value.at(0);

      if (firstValue) {
        entries.push([key.slice(0, -2), resolve(dirname, firstValue.slice(0, -2))]);
      }

      return entries;
    }, []),
  );

  const assetsManifest = new WebpackAssetsManifest({
    output: `build-manifest.json`,
    integrity: true,
    entrypoints: true,
    sortManifest: false,
    integrityHashes: ['sha256', 'sha512'],
    transform(assets) {
      const { entrypoints, ...assetsOnly } = assets;

      return {
        metadata: {
          buildTimestamp,
        },
        assets: assetsOnly,
        entrypoints,
      };
    },
    customize(entry, _original, { utils, options }, asset) {
      return {
        value: {
          output: utils.isKeyValuePair(entry) ? entry.value : entry,
          size: asset?.source.size(),
          integrity: asset?.info[options.integrityPropertyName],
        },
      };
    },
  });

  // Every minified asset's license comments are extracted into this one file.
  const licensesFilename = 'LICENSES.txt';

  const banner = comment(
    `
    ${manifest.name} (${manifest.version})

    Source code and build instructions are available at ${manifest.homepage_url}

    Build timestamp: ${buildTimestamp}
    `,
    {
      type: 'legal',
    },
  );

  // The minimizer serializes its options for worker threads, so comment filters must be regular expressions, not
  // functions. Terser tests them against the comment's text (without the `/*` and `*/`).
  const bannerMarker = `Build timestamp: ${buildTimestamp}`.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // Matches the extension's own banner.
  const bannerCommentRegExp = new RegExp(bannerMarker);

  // The minimizer's default "some" condition, excluding the extension's own banner.
  const thirdPartyLegalCommentRegExp = new RegExp(
    `^(?![\\s\\S]*${bannerMarker})(?:[\\s\\S]*(?:@preserve|@lic|@cc_on)|\\**!)`,
    'i',
  );

  const config: Configuration = {
    target: 'browserslist',
    devtool: isProd ? false : 'inline-source-map',
    entry: {
      contentScript: './src/contentScript',
      background: './src/pages/background',
      options: './src/pages/options',
      action: './src/pages/action',
    },
    experiments: {
      outputModule: true,
    },
    output: {
      crossOriginLoading: 'anonymous',
      path: resolve(dirname, 'dist'),
      filename: '[name].js',
      chunkFilename: '[name].[contenthash].chunk.js',
      clean: true,
    },
    stats: {
      errorDetails: runnerDebug,
    },
    optimization: {
      minimize: isProd,
      minimizer: [
        // Replaces webpack's default JS minimizer so extracted comments can be combined into one file.
        // Each asset's comments go to their own file (the plugin's own merge splits on blank lines,
        // which can drop paragraphs of multi-paragraph licenses); `WebExtManifestJson` combines them.
        new MinimizerPlugin({
          minify: MinimizerPlugin.terserMinify,
          // Same options webpack's default minimizer uses.
          minimizerOptions: {
            compress: {
              passes: 2,
            },
            format: {
              // Keep the extension's own banner in the output.
              comments: bannerCommentRegExp,
            },
          },
          extractComments: {
            // Extract third-party license comments, but not the extension's own banner.
            condition: thirdPartyLegalCommentRegExp,
            filename: '[file].LICENSE.txt',
            // The per-asset file sits beside its asset; point at the combined file instead.
            banner: (commentsFile: string) =>
              `For license information please see ${'../'.repeat(commentsFile.split('/').length - 1)}${licensesFilename}`,
          },
        }),
        new CssMinimizerPlugin(),
      ],
      sideEffects: true,
      splitChunks: {
        chunks: 'all',
        // Don't create a chunk unless it saves at least this much after minification —
        // avoids tiny chunks whose HTTP overhead exceeds the size saving
        minSize: 20_000,
        // Split large chunks to reduce total JS parse time per page
        maxSize: 244_000, // ~238 KiB, a reasonable initial-load budget per chunk
        // 1 = split everything, minimizing duplication at the cost of more files
        minChunks: 1,
        cacheGroups: {
          // Heavy, rarely-changing deps — split per entrypoint so pages only load what they need
          vendor: {
            test: /[/]node_modules[/]/,
            name: (_module, chunks) => `vendors.${chunks.map((chunk) => chunk.name).join('.')}`,
            chunks: 'all',
            // Higher priority than the default group so node_modules always land here
            priority: 10,
            // Reuse an existing chunk instead of creating a new one
            reuseExistingChunk: true,
          },
        },
      },
    },
    module: {
      parser: {
        javascript: {
          importMeta: false,
        },
      },
      rules: [
        // TODO: use this once TS 7.1+ is supported by eslint and ts-loader
        // {
        //   test: /\.tsx?$/,
        //   use: [
        //     {
        //       loader: 'ts-loader',
        //       options: {
        //         configFile: resolve(dirname, 'tsconfig.build.json'),
        //       },
        //     },
        //   ],
        //   exclude: /node_modules/,
        // },
        {
          test: /\.tsx?$/,
          exclude: /node_modules/,
          use: {
            loader: 'swc-loader',
            options: {
              jsc: {
                parser: {
                  syntax: 'typescript',
                  tsx: true,
                  decorators: false,
                  dynamicImport: true,
                },
                transform: {
                  react: {
                    // Use the modern JSX transform (no need to import React)
                    runtime: 'automatic',
                    // development is set automatically by swc-loader based on webpack mode
                    refresh: false, // Disable SWC's fast refresh since we're in a WebExtension context
                  },
                },
                loose: false,
              },
              env: {
                // `targets` is omitted so swc uses `browserslist` from `package.json`.
                mode: 'usage',
                coreJs: corejsVersion,
              },
              sourceMaps: !isProd,
              inlineSourcesContent: !isProd,
            },
          },
        },
        {
          test: /\.css$/i,
          use: [MiniCssExtractPlugin.loader, 'css-loader', '@tailwindcss/webpack'],
        },
      ],
    },
    resolve: {
      alias,
      extensions: ['.ts', '.tsx', '.js', '.jsx', '.css', '...'],
      extensionAlias: {
        '.js': ['.ts', '.tsx', '.js'],
        '.jsx': ['.ts', '.tsx', '.js'],
      },
    },
    plugins: [
      new webpack.BannerPlugin({
        raw: true,
        entryOnly: true,
        // Added before minification (the default stage), so content hashes and SRI hashes include it.
        // The minimizer keeps it in place instead of extracting it; see `bannerCommentRegExp`.
        banner,
      }),
      new MiniCssExtractPlugin(),
      new HtmlWebpackPlugin({
        minify: isProd,
        showErrors: true,
        scriptLoading: 'module',
        chunks: ['options'],
        filename: 'options.html',
        meta: {
          viewport: false,
        },
        title: `${manifest.name} - Options`,
        template: join(dirname, 'src', 'react-app-template.html'),
      }),
      new HtmlWebpackPlugin({
        minify: isProd,
        showErrors: true,
        scriptLoading: 'module',
        chunks: ['action'],
        filename: 'action.html',
        meta: {
          viewport: false,
        },
        title: `${manifest.name} - Action Popup`,
        template: join(dirname, 'src', 'react-app-template.html'),
      }),
      new CopyPlugin({
        patterns: [
          {
            from: resolve(dirname, 'src', 'icons'),
            to: join(dirname, 'dist', 'icons'),
          },
        ],
      }),
      new SubresourceIntegrityPlugin(),
      assetsManifest,
      {
        apply(compiler: Compiler): void {
          const PLUGIN_NAME = 'WebExtManifestJson';

          compiler.hooks.thisCompilation.tap(PLUGIN_NAME, (compilation) => {
            compilation.hooks.processAssets.tapPromise(
              {
                name: PLUGIN_NAME,
                stage: compilation.compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_REPORT,
              },
              async () => {
                const manifestPath = resolve(dirname, 'src/manifest.json');
                const packagePath = resolve(dirname, 'package.json');

                // Watch these files so edits trigger a rebuild.
                compilation.fileDependencies.add(manifestPath);
                compilation.fileDependencies.add(packagePath);

                // Read fresh on every build. `import()` would return a cached (and previously mutated) module.
                const [manifestJson, pkg]: [typeof manifest, { version: string }] = await Promise.all([
                  readFile(manifestPath, 'utf8').then(JSON.parse),
                  readFile(packagePath, 'utf8').then(JSON.parse),
                ]);

                const assetsData = assetsManifest.toJSON();

                manifestJson.version = pkg.version;

                manifestJson.background.scripts = assetsData['entrypoints'].background.assets.js;

                const firstContentScript = manifestJson.content_scripts[0];

                if (firstContentScript) {
                  firstContentScript.js = assetsData['entrypoints'].contentScript.assets.js;
                }

                compilation.emitAsset(
                  'manifest.json',
                  new compiler.webpack.sources.RawSource(JSON.stringify(manifestJson, null, 2)),
                );

                // Combine every asset's extracted comments into one file, without repeating a comment.
                // Whole comments are matched (not blank-line separated blocks), so a paragraph shared by
                // two different licenses is kept in both.
                const comments = new Set<string>();

                for (const asset of compilation.getAssets()) {
                  if (asset.info['extractedComments']) {
                    for (const [extracted] of asset.source
                      .source()
                      .toString()
                      .matchAll(/\/\*[\s\S]*?\*\/|\/\/.*/g)) {
                      comments.add(extracted);
                    }

                    compilation.deleteAsset(asset.name);
                  }
                }

                if (comments.size > 0) {
                  compilation.emitAsset(
                    licensesFilename,
                    new compiler.webpack.sources.RawSource(`${[...comments].sort().join('\n\n')}\n`),
                  );
                }

                // `build-manifest.json` is only needed during development, so don't ship it in the extension package.
                if (isProd) {
                  for (const asset of compilation.getAssets()) {
                    if (asset.info['assetsManifest']) {
                      compilation.deleteAsset(asset.name);
                    }
                  }
                }
              },
            );
          });
        },
      },
      new WebExtPlugin({
        buildPackage: isProd,
        artifactsDir: webExtConfig.artifactsDir,
        sourceDir: webExtConfig.sourceDir,
        startUrl: webExtConfig.run.startUrl,
        overwriteDest: true,
        target: [
          'firefox-desktop',
          // 'chromium',
        ],
        firefoxProfile: join(dirname, '.firefox-profile'),
        chromiumProfile: join(dirname, '.chromium-profile'),
        profileCreateIfMissing: true,
        keepProfileChanges: true,
      }),
    ],
  };

  return config;
}
