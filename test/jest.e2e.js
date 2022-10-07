/* eslint-disable @typescript-eslint/no-var-requires */
/** @type {import('ts-jest').JestConfigWithTsJest} */
// const { pathsToModuleNameMapper } = require('ts-jest/dist/utils');
// In the following statement, replace `./tsconfig` with the path to your `tsconfig` file
// which contains the path mapping (ie the `compilerOptions.paths` option):
// const { compilerOptions } = require('./tsconfig');

module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '..',
  testEnvironment: 'node',
  testRegex: '.e2e-spec.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  moduleNameMapper: {
    '^src/(.*)$': '<rootDir>/src/$1',
    '^@decorators/(.*)$': '<rootDir>/src/common/decorators/$1',
    '^@interceptors/(.*)$': '<rootDir>/src/common/interceptors/$1',
    '^@middlewares/(.*)$': '<rootDir>/src/common/middlewares/$1',
    '^@filters/(.*)$': '<rootDir>/src/common/filters/$1',
    '^@common/(.*)$': '<rootDir>/src/common/$1',
  },
  // setupFilesAfterEnv: ['./test/setup.ts'],
  // moduleNameMapper: pathsToModuleNameMapper(compilerOptions.paths /*, { prefix: '<rootDir>/' } */ )
};
