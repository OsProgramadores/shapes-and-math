export default {
  testEnvironment: 'jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/js/src/$1',
    '^js/(.*)$': '<rootDir>/js/$1',
  },
  modulePaths: ['<rootDir>/js/src'],
  testMatch: [
    '**/tests/unit/**/*.test.js',
    '**/tests/integration/**/*.test.js',
  ],
  transform: {},
  moduleFileExtensions: ['js', 'json', 'jsx', 'node', 'mjs'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  collectCoverage: false,
  coverageProvider: 'v8',
  collectCoverageFrom: [
    'js/src/**/*.js',
    '!**/node_modules/**',
    '!**/vendor/**',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov'],
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 80,
      functions: 80,
      lines: 80,
    },
  },
  // Setup for global test environment
  testEnvironmentOptions: {
    url: 'http://localhost',
  },
  // Clear mock call history between tests while keeping setup implementations intact
  clearMocks: true,
  // Reset modules between tests to avoid state leakage
  resetModules: true,
  // Run tests with verbose output
  verbose: true,
};
