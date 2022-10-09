import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { registerGlobals } from 'src/main';
import { AppModule } from './../src/app.module';

export const setupBeforeAll = async () => {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  })
    // .overrideProvider(FirebaseAuthGuard)
    // .useClass(MockAuthGuard)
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
