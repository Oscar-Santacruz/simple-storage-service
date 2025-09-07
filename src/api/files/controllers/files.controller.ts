import { Controller, Get, Post, Put, Delete, Head, Param, Query, UseInterceptors, UploadedFile, Res, HttpStatus, StreamableFile, Header } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiConsumes, ApiBody, ApiResponse, ApiOperation, ApiParam, ApiQuery } from '@nestjs/swagger';
import { Response } from 'express';
import { diskStorage } from 'multer';
import { join, parse, dirname, basename } from 'path';
import { format } from 'date-fns';
import { createReadStream, existsSync, mkdirSync, unlinkSync, statSync, readdirSync } from 'fs';
import { ConfigService } from '@nestjs/config';

@ApiTags('files')
@Controller('files')
export class FilesController {
  constructor(private configService: ConfigService) {}

  // === S3-like endpoints (recomendados) ===

  @Put(':bucket/:key(*)')
  @ApiOperation({ summary: 'Subir o reemplazar un archivo (S3-like)' })
  @ApiConsumes('multipart/form-data')
  @ApiParam({ name: 'bucket', description: 'Bucket lógico (primer segmento)', example: 'media' })
  @ApiParam({ name: 'key', description: 'Clave completa del objeto dentro del bucket', example: 'images/photo.png' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const bucket = req.params.bucket as string;
          const key = req.params.key as string;
          const dir = dirname(key);
          const uploadPath = join(process.cwd(), 'uploads', bucket, dir);

          if (!existsSync(uploadPath)) {
            mkdirSync(uploadPath, { recursive: true });
          }

          cb(null, uploadPath);
        },
        filename: (req, file, cb) => {
          const key = req.params.key as string;
          cb(null, basename(key));
        },
      }),
    }),
  )
  async putObject(
    @Param('bucket') bucket: string,
    @Param('key') key: string,
    @UploadedFile() file: Express.Multer.File,
    @Res() res: Response,
  ) {
    if (!file) {
      return res.status(HttpStatus.BAD_REQUEST).json({ message: 'No file uploaded' });
    }
    const storedKey = [bucket, key].join('/').replace(/\\/g, '/');
    return res.status(HttpStatus.CREATED).json({ key: storedKey });
  }

  @Get(':bucket/:key(*)')
  @ApiOperation({ summary: 'Obtener un archivo (inline o descarga por query)' })
  @ApiParam({ name: 'bucket', example: 'media' })
  @ApiParam({ name: 'key', example: 'images/photo.png' })
  @ApiQuery({ name: 'download', required: false, description: 'Si está presente, fuerza descarga' })
  async getObject(
    @Param('bucket') bucket: string,
    @Param('key') key: string,
    @Query('download') download: string | undefined,
    @Res() res: Response,
  ) {
    const filePath = join(process.cwd(), 'uploads', bucket, key);
    if (!existsSync(filePath)) {
      return res.status(HttpStatus.NOT_FOUND).json({ message: 'File not found' });
    }
    if (download != null) {
      res.setHeader('Content-Disposition', `attachment; filename="${basename(key)}"`);
    }
    return res.sendFile(filePath);
  }

  @Head(':bucket/:key(*)')
  @ApiOperation({ summary: 'Obtener metadatos de un archivo (HEAD)' })
  @ApiParam({ name: 'bucket', example: 'media' })
  @ApiParam({ name: 'key', example: 'images/photo.png' })
  async headObject(
    @Param('bucket') bucket: string,
    @Param('key') key: string,
    @Res() res: Response,
  ) {
    const filePath = join(process.cwd(), 'uploads', bucket, key);
    if (!existsSync(filePath)) {
      return res.status(HttpStatus.NOT_FOUND).json();
    }
    const stats = statSync(filePath);
    res.setHeader('Content-Length', stats.size.toString());
    // Content-Type: dejar a Express resolver según extensión si deseas
    return res.status(HttpStatus.OK).send();
  }

  @Delete(':bucket/:key(*)')
  @ApiOperation({ summary: 'Eliminar un archivo' })
  @ApiParam({ name: 'bucket', example: 'media' })
  @ApiParam({ name: 'key', example: 'images/photo.png' })
  async deleteObject(
    @Param('bucket') bucket: string,
    @Param('key') key: string,
    @Res() res: Response,
  ) {
    const filePath = join(process.cwd(), 'uploads', bucket, key);
    if (!existsSync(filePath)) {
      return res.status(HttpStatus.NOT_FOUND).json({ message: 'File not found' });
    }
    try {
      unlinkSync(filePath);
      return res.status(HttpStatus.NO_CONTENT).send();
    } catch (error: any) {
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: 'Error deleting file', error: error.message });
    }
  }

  @Get(':bucket')
  @ApiOperation({ summary: 'Listar archivos de un bucket (simple, con prefix)' })
  @ApiParam({ name: 'bucket', example: 'media' })
  @ApiQuery({ name: 'prefix', required: false, description: 'Prefijo a filtrar (p. ej., images/)' })
  async listObjects(
    @Param('bucket') bucket: string,
    @Query('prefix') prefix = '',
    @Res() res: Response,
  ) {
    const basePath = join(process.cwd(), 'uploads', bucket);
    if (!existsSync(basePath)) {
      return res.status(HttpStatus.OK).json({ keys: [] });
    }
    const keys: string[] = [];
    const walk = (dir: string, rel: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const abs = join(dir, entry.name);
        const relPath = rel ? `${rel}/${entry.name}` : entry.name;
        if (entry.isDirectory()) {
          walk(abs, relPath);
        } else {
          if (!prefix || relPath.startsWith(prefix)) {
            keys.push(relPath.replace(/\\/g, '/'));
          }
        }
      }
    };
    walk(basePath, '');
    return res.status(HttpStatus.OK).json({ keys });
  }
}
