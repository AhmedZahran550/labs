import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { FirebaseAuthGuard } from 'src/auth/guard';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { validateionPipe } from 'src/main';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { MockAuthGuard } from './mocks/mock.auth.guard';
import { MockRolesGuard } from './mocks/mock.role.guard';

describe('App (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(FirebaseAuthGuard)
      .useClass(MockAuthGuard)
      .overrideProvider(RolesGuard)
      .useClass(MockRolesGuard)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(validateionPipe);
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer()).get('/health').expect(200).expect('ok');
  });

  afterAll(async () => {
    await app.close();
  });
});
