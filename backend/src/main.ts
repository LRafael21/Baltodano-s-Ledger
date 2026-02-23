import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { httpLoggerMiddleware } from './common/http-logger.middleware';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));
  app.use(httpLoggerMiddleware);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );
  app.enableCors();

  const config = new DocumentBuilder()
    .setTitle('Baltodano Accounts & Ledger API')
    .setDescription(
      [
        'API de cuentas bancarias y libro mayor.',
        '',
        '**Operaciones principales**: Todas las operaciones de negocio (cuentas, transacciones, balance) están en **GraphQL** (`/graphql`).',
        '',
        '- **GraphQL Playground**: Abre `/graphql` en el navegador para explorar el schema, ver documentación y probar queries/mutations.',
        '- **Autenticación**: Las operaciones protegidas requieren header `Authorization: Bearer <token>`.',
        '- **REST**: Solo el health check (`/health`) y esta documentación están disponibles vía REST.',
      ].join('\n'),
    )
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT', in: 'header' },
      'access-token',
    )
    .addTag('health', 'Estado del servicio')
    .addTag('GraphQL', 'Todas las operaciones en /graphql')
    .build();
  const document = SwaggerModule.createDocument(app, config);

  document.paths['/graphql'] = {
    post: {
      tags: ['GraphQL'],
      summary: 'GraphQL API',
      description:
        'Ejecuta operaciones GraphQL. Login y register no requieren token. Para **myAccounts**, **credit**, **debit**, etc., usa **Authorize** con el Bearer token obtenido del login.\n\n**Abre [GraphQL Playground](/graphql)** para explorar el schema completo.',
      operationId: 'graphql',
      security: [],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['query'],
              properties: {
                query: {
                  type: 'string',
                  description: 'Operación GraphQL (query o mutation)',
                },
                variables: {
                  type: 'object',
                  description: 'Variables opcionales',
                },
                operationName: {
                  type: 'string',
                  description: 'Nombre de la operación',
                },
              },
            },
            example: {
              query:
                'mutation Login($input: LoginInput!) { login(input: $input) { accessToken user { id username email name } } }',
              variables: {
                input: {
                  username: 'tu_usuario',
                  password: 'TuPassword123',
                },
              },
              operationName: 'Login',
            },
          },
        },
      },
      responses: {
        '200': {
          description: 'Respuesta GraphQL (data en éxito, errors si hay fallo)',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  data: {
                    type: 'object',
                    description: 'Resultado cuando no hay errores',
                  },
                  errors: {
                    type: 'array',
                    description: 'Errores de validación o negocio',
                    items: {
                      type: 'object',
                      properties: {
                        message: { type: 'string' },
                        extensions: {
                          type: 'object',
                          properties: { code: { type: 'string' } },
                        },
                      },
                    },
                  },
                },
              },
              example: {
                data: {
                  login: {
                    accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                    user: {
                      id: 'uuid',
                      username: 'demo',
                      email: 'demo@ejemplo.com',
                      name: 'Usuario Demo',
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  };

  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: 'list',
    },
  });

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
