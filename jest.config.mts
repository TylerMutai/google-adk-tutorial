export default {
  displayName: 'tests',
  preset: 'jest.preset.mjs',
  testEnvironment: 'node',
  transform: {
    '^.+\\.[tj]s$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }],
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
  coverageDirectory: 'libs/tests/coverage',
  globalSetup: './tests/setup.ts',
};
