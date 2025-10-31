import { Module } from '@nestjs/common';
import { UploadService } from './upload.service';
import { UploadController } from './upload.controller';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { MongooseModule } from '@nestjs/mongoose';
import { Upload, UploadSchema } from './schemas/upload.schema';

@Module({
  imports: [
    ThrottlerModule.forRoot([{
      ttl: 60000, // 1 min
      limit: 5
    }]),
    MongooseModule.forFeature([{
      name: Upload.name, schema: UploadSchema
    }])
  ],
  controllers: [UploadController],
  providers: [UploadService, {
    provide: APP_GUARD,
    useClass: ThrottlerGuard
  }],
})
export class UploadModule {}
