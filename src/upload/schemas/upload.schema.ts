import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";
@Schema({timestamps: true})
export class Upload extends Document {
    @Prop({required: true})
    key: string;

    @Prop({ required: true })
    url: string; // URL để truy cập file

    @Prop({ required: true })
    mimetype: string; // loại file (pdf, image, ...)

    @Prop({ default: 0 })
    size: number; // dung lượng file

    @Prop({ default: null })
    uploadedBy?: string; // id hoặc email của user upload (nếu có)

}

export const UploadSchema = SchemaFactory.createForClass(Upload);
