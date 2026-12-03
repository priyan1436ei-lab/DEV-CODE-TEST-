<<<<<<< HEAD
export default [
  {
    ignores: [
      'dist/**/*',
      'dist-server/**/*',
      'dev-dist/**/*',
      'node_modules/**/*',
      'release/**/*',
      'electron/**/*',
      'scripts/**/*',
    ],
  },
=======
import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'release/**/*', 'electron/**/*', 'scripts/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
];
