/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest/presets/default-esm',
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/tests'],
  moduleFileExtensions: ['ts', 'js', 'json'],
  extensionsToTreatAsEsm: ['.ts'],
  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      {
        useESM: true,
        diagnostics: false,
        tsconfig: '<rootDir>/tsconfig.json'
      }
    ]
  },
  setupFilesAfterEnv: ['<rootDir>/tests/setup/fake-indexeddb.ts'],
  collectCoverageFrom: ['src/**/*.ts', '!src/embedder.ts'],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 90,
      lines: 90,
      statements: 90
    }
  }
};


