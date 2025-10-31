import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';
import { InjectModel } from '@nestjs/mongoose';
import { Upload } from './schemas/upload.schema';
import { Model } from 'mongoose';

@Injectable()
export class UploadService {
  private readonly s3Client: S3Client;
  private bucketName: string;

  constructor(
    private configService: ConfigService,
    @InjectModel(Upload.name) private readonly uploadModel: Model<Upload>
  ) {
    const region = this.configService.get<string>('AWS_S3_REGION')!;
    const accessKeyId = this.configService.get<string>('AWS_ACCESS_KEY_ID')!;
    const secretAccessKey = this.configService.get<string>('AWS_SECRET_ACCESS_KEY')!;

    this.s3Client = new S3Client({
      region,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });

    this.bucketName = this.configService.get<string>('AWS_S3_BUCKET')!;
  }

  async findAll(){
    return await this.uploadModel.find().sort({ createdAt: -1 });
  }
  async uploadFile(file: Express.Multer.File, testUser: string){
    let folder = 'uploads';
    if(file.mimetype === 'application/pdf') folder = 'uploadUserPDF';
    else if(file.mimetype === 'image/jpeg' || file.mimetype === 'image/png') folder = 'uploadUserImage';
    const key = `${folder}/${Date.now()}-${randomUUID()}-${file.originalname}`;

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
    });

    await this.s3Client.send(command);

    const url = `https://${this.bucketName}.s3.${this.configService.get(
        'AWS_S3_REGION',
      )}.amazonaws.com/${key}`;

    const newUpload = await this.uploadModel.create({
      key,
      url,
      mimetype: file.mimetype,
      size: file.size,
      uploadedBy: testUser
    })

    return {
      newUpload
    };
  }

  async deleteFile(key: string){
      const findKey = await this.uploadModel.findOne({ key });
      if(!findKey) throw new NotFoundException('No file found');

      const command = new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      });
      await this.s3Client.send(command);

      await this.uploadModel.findOneAndDelete({ key });
      return {
        message: `Deleted file successfully: ${key}`,
      };
    }
}
