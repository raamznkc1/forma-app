// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // Canlı zamanlayıcılar (antrenman süresi, oruç, dinlenme) render sırasında Date.now() okur;
    // bunlar bilinçli tercih olduğundan React Compiler önerileri uyarı olarak kalır.
    rules: {
      'react-hooks/purity': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
    },
  },
]);
