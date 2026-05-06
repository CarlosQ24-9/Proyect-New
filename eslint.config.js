// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

function restrictImports(message, groups) {
  return {
    'no-restricted-imports': [
      'error',
      {
        patterns: groups.map((group) => ({
          group: Array.isArray(group) ? group : [group],
          message,
        })),
      },
    ],
  };
}

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
    settings: {
      'import/resolver': {
        typescript: {
          project: './tsconfig.json',
        },
      },
    },
  },
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: restrictImports(
      'shared solo puede depender de shared y librerias externas.',
      ['@entities/*', '@features/*', '@widgets/*', '@pages/*', '@app-shell/*'],
    ),
  },
  {
    files: ['src/entities/**/*.{ts,tsx}'],
    rules: restrictImports(
      'entities solo puede importar desde shared o imports relativos de su propia slice.',
      ['@entities/*', '@features/*', '@widgets/*', '@pages/*', '@app-shell/*'],
    ),
  },
  {
    files: ['src/features/**/*.{ts,tsx}'],
    rules: restrictImports(
      'features solo puede importar desde entities, shared o imports relativos de su propia slice.',
      ['@features/*', '@widgets/*', '@pages/*', '@app-shell/*'],
    ),
  },
  {
    files: ['src/widgets/**/*.{ts,tsx}'],
    rules: restrictImports(
      'widgets solo puede importar desde features, entities, shared o imports relativos de su propia slice.',
      ['@widgets/*', '@pages/*', '@app-shell/*'],
    ),
  },
  {
    files: ['src/pages/**/*.{ts,tsx}'],
    rules: restrictImports(
      'pages solo puede importar desde widgets, features, entities, shared o imports relativos de su propia slice.',
      ['@pages/*', '@app-shell/*'],
    ),
  },
  {
    files: ['src/app-shell/**/*.{ts,tsx}'],
    rules: restrictImports(
      'src/app-shell solo puede importar desde pages y capas inferiores. Usa imports relativos dentro de la propia slice.',
      ['@app-shell/*'],
    ),
  },
]);


//import { userApi } from '@entities/user'; lint
