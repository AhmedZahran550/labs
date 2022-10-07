import {
  createParamDecorator,
  ExecutionContext,
  INestApplication,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from 'src/app.module';
import { GLOBAL_PREFIX } from 'src/main';
import * as request from 'supertest';

export const AuthUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);

describe('Cats', () => {
  let app: INestApplication;
  const usersService = { findAll: () => ['test'] };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      //   .overrideProvider(JwtAuthGuard)
      //   .useClass(MockAuthGuard)
      .compile();

    app = moduleRef.createNestApplication();

    // app.setGlobalPrefix(GLOBAL_PREFIX);
    await app.init();
  });

  it(`/GET users`, () => {
    return request(app.getHttpServer()).get('/users').expect(200).expect({
      data: [],
    });
  });

  afterAll(async () => {
    await app.close();
  });
});
