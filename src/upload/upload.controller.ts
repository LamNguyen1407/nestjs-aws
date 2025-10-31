import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFile, ParseFilePipe, BadRequestException } from '@nestjs/common';
import { UploadService } from './upload.service';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}


  @Get()
  async findAll() {
    return await this.uploadService.findAll();
  }

  @Post()
  @UseInterceptors(FileInterceptor('file', {
    limits: {
      fileSize: 1024 * 1024 * 20}, // 20MB
      fileFilter: (req, file, cb) => {
        const allowedMimes = ['image/jpeg', 'image/png','application/pdf'];
        if (allowedMimes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(
            new Error(
              'Invalid file type! Only JPG, PNG, and PDF files are allowed.',
            ),
            false,
          );
        }
      }
  }))
  async uploadFile(@UploadedFile() file: Express.Multer.File){
    if(!file) {
      throw new BadRequestException('No file uploaded or file type not allowed or file size too large');
    }
    return await this.uploadService.uploadFile(file, 'testUser');
  }

  @Delete()
  async deleteFile(@Body() { key }: { key: string }) {
    return await this.uploadService.deleteFile(key);
  }

  
}
