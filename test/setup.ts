import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { FirebaseAuthStrategy } from 'src/auth/firebase-auth.strategy';
import { FirebaseAuthGuard } from 'src/auth/guard';
import { registerGlobals } from 'src/main';
import { AppModule } from './../src/app.module';
import { MockAuthGuard } from './mocks/mock.auth.guard';
import { MockAuthStrategy } from './mocks/mock.auth.strategy';
import { MockPoliciesGuard } from './mocks/mock.policies.guard';
import { PoliciesGuard } from 'src/auth/guard/policies.guard';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { MockRolesGuard } from './mocks/mock.role.guard';

export const setupBeforeAll = async () => {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  })
    .overrideProvider(FirebaseAuthGuard)
    .useClass(MockAuthGuard)
    .overrideProvider(FirebaseAuthStrategy)
    .useClass(MockAuthStrategy)
    // .overrideProvider(PoliciesGuard)
    // .useClass(MockPoliciesGuard)
    // .overrideProvider(RolesGuard)
    // .useClass(MockRolesGuard)
    .compile();

  const app = moduleFixture.createNestApplication();
  registerGlobals(app);
  await app.init();
  return app;
};

export const setupAfterAll = async (app: INestApplication) => {
  await app.close();
};
