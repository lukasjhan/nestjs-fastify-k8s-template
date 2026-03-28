import { Module, RequestMethod } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { PrometheusModule } from '@willsoto/nestjs-prometheus';
import { createLoggerConfig } from './logger.config';
import { validate } from './env.validation';
import { HealthModule } from './modules/health/health.module';
import { MetricsModule } from './modules/metrics/metrics.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate,
    }),
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        ...createLoggerConfig(config),
        forRoutes: [{ path: '{*splat}', method: RequestMethod.ALL }],
      }),
    }),
    PrometheusModule.register({
      defaultMetrics: {
        enabled: true,
      },
    }),
    MetricsModule,
    HealthModule,
  ],
})
export class AppModule {}
