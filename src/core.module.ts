import { Logger, Module, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { InjectConnection, MongooseModule } from '@nestjs/mongoose';
import type { Connection } from 'mongoose';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { envSchema } from './common/configuration/env-schema-validation.js';
import configMapping from './common/configuration/config-mapping.js';
import { Environment } from './common/configuration/environment.interface.js';
import { CustomExceptionFilter } from './common/error-handling/custom-exception.filter.js';
import { LoggerInterceptor } from './common/interceptors/logger.interceptor.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envSchema,
      load: [configMapping],
    }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Environment, true>) => ({
        uri: config.get('mongoUri', { infer: true }),
      }),
    }),
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService<Environment, true>) => ({
        secret: config.get('jwtSecret', { infer: true }),
        signOptions: {
          expiresIn: config.get('accessTokenExpireIn', { infer: true }) as any,
        },
      }),
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Environment, true>) => {
        const throttle = config.get('throttle', { infer: true });
        return {
          throttlers: [{ name: 'default', ttl: throttle.ttlSeconds * 1000, limit: throttle.limit }],
          // Lets the e2e suite create many accounts quickly.
          skipIf: () => process.env.THROTTLE_DISABLED === 'true',
        };
      },
    }),
    ScheduleModule.forRoot(),
    EventEmitterModule.forRoot(),
  ],
  providers: [
    { provide: APP_FILTER, useClass: CustomExceptionFilter },
    { provide: APP_INTERCEPTOR, useClass: LoggerInterceptor },
  ],
})
export class CoreModule implements OnApplicationBootstrap {
  private readonly logger = new Logger(CoreModule.name);

  constructor(@InjectConnection() private readonly connection: Connection) { }

  /**
   * Backfills legacy `name`/`title` fields into `*En` and drops stale unique/text
   * indexes left over from pre-bilingual schemas so inserts never hit `E11000` on `name: null`.
   */
  async onApplicationBootstrap() {
    if (process.env.NODE_ENV === 'test') return;
    const db = this.connection.db;
    if (!db) return;

    const existingCollections = new Set(
      (await db.listCollections({}, { nameOnly: true }).toArray()).map((c) => c.name),
    );

    const targets = [
      {
        collection: 'categories',
        from: 'name',
        to: 'nameEn',
        staleIndexes: ['name_1', 'name_text_nameAr_text'],
      },
      {
        collection: 'subcategories',
        from: 'name',
        to: 'nameEn',
        staleIndexes: ['name_1', 'name_text_nameAr_text'],
      },
      {
        collection: 'brands',
        from: 'name',
        to: 'nameEn',
        staleIndexes: ['name_1', 'name_text_nameAr_text'],
      },
      {
        collection: 'deliveryzones',
        from: 'name',
        to: 'nameEn',
        staleIndexes: ['name_1', 'name_text_nameAr_text'],
      },
      {
        collection: 'products',
        from: 'title',
        to: 'nameEn',
        staleIndexes: ['title_text_titleAr_text_description_text'],
      },
      {
        collection: 'promotions',
        from: 'title',
        to: 'titleEn',
        staleIndexes: ['title_text_titleAr_text_description_text_descriptionAr_text'],
      },
    ];

    let droppedAny = false;
    for (const target of targets) {
      if (!existingCollections.has(target.collection)) continue;
      try {
        const col = db.collection(target.collection);
        await col.updateMany(
          { [target.to]: { $exists: false }, [target.from]: { $exists: true, $ne: null } },
          [{ $set: { [target.to]: `$${target.from}` } }],
        );

        const indexes = await col.indexes();
        const indexNames = new Set(indexes.map((i) => i.name));
        for (const stale of target.staleIndexes) {
          if (indexNames.has(stale)) {
            await col.dropIndex(stale);
            this.logger.log(`Dropped stale index ${stale} on ${target.collection}`);
            droppedAny = true;
          }
        }
      } catch (err: any) {
        this.logger.warn(`Index cleanup skipped for ${target.collection}: ${err.message}`);
      }
    }

    if (droppedAny) {
      await this.connection.syncIndexes();
      this.logger.log('Synced Mongoose indexes after legacy cleanup');
    }
  }
}
