import { Controller, Get, Post, Param, UseInterceptors, UploadedFile, Res, HttpStatus, StreamableFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiConsumes, ApiBody, ApiResponse } from '@nestjs/swagger';
import { Response } from 'express';
import { diskStorage } from 'multer';
import { join, parse } from 'path';
import { format } from 'date-fns';
import { createReadStream, existsSync, mkdirSync } from 'fs';
import { ConfigService } from '@nestjs/config';

@ApiTags('files')
@Controller('files')
export class FilesController {
  constructor(private configService: ConfigService) {}

  @Post('upload/*')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const path = req.params[0]; // Obtiene el path de la URL
          const uploadPath = join(process.cwd(), 'uploads', path);
          
          // Crear directorio si no existe
          if (!existsSync(uploadPath)) {
            mkdirSync(uploadPath, { recursive: true });
          }
          
          cb(null, uploadPath);
        },
        filename: (req, file, cb) => {
          const { name, ext } = parse(file.originalname);
          const timestamp = format(new Date(), 'yyyyMMdd_HHmmss_SSS');
          cb(null, `${name}_${timestamp}${ext}`);
        },
      }),
    }),
  )
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Param('0') path: string,
    @Res() res: Response,
  ) {
    if (!file) {
      return res.status(HttpStatus.BAD_REQUEST).json({
        message: 'No file uploaded',
      });
    }

    // Construir la ruta relativa para la respuesta
    const relativePath = join(path, file.filename).replace(/\\/g, '/');

    return res.status(HttpStatus.OK).json({
      path: relativePath,
    });
  }

  @Get('*')
  async getFile(@Param('0') path: string): Promise<StreamableFile> {
    const filePath = join(process.cwd(), 'uploads', path);
    
    if (!existsSync(filePath)) {
      throw new Error('File not found');
    }

    const file = createReadStream(filePath);
    return new StreamableFile(file);
  }
}
