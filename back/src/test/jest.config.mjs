import path from 'node:path'

export default {
  rootDir: path.resolve(import.meta.dirname, '../..'),
  testMatch: ['<rootDir>/src/test/{unit,e2e}/**/*.test.ts'],
  transform: {
    '^.+\\.ts$': [
      '@swc/jest',
      { module: { type: 'commonjs', ignoreDynamic: true } },
    ],
  },
}
