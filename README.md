# Simple Storage Service (S3‑like)

## Descripción

Simple Storage Service es una API REST inspirada en Amazon S3 para gestión de archivos en entornos locales o auto‑gestionados. Provee operaciones básicas de almacenamiento con una interfaz simple y extensible, adecuada para múltiples industrias y casos de uso.

Nota de seguridad: no subas archivos que contengan información sensible o datos personales sin aplicar cifrado y controles de acceso adecuados.

### Características Principales

- Almacenamiento local de archivos
- Sistema de organización por carpetas dinámicas
- Operaciones CRUD completas (Crear, Leer, Actualizar, Eliminar)
- Soporte para múltiples tipos de archivos
- Nombrado automático de archivos con timestamps
- Fácil integración con aplicaciones existentes

### Sistema de Carpetas

El servicio permite organizar los archivos en carpetas según su propósito o categoría. La ruta de la carpeta se especifica en la URL al momento de subir el archivo.

Ejemplos de carpetas comunes:

```
/media         # Imágenes, vídeos, audio
/invoices      # Facturas y comprobantes
/reports       # Reportes y exportaciones
/users         # Archivos por usuario
/temp          # Archivos temporales
```

Por ejemplo, para subir un archivo a la carpeta "media":

```
POST /api/files/upload/media
```

El archivo se almacenará automáticamente en:

```
uploads/media/archivo_YYYYMMDD_HHMMSS_SSS.extension
```

Donde:

- YYYY: año
- MM: mes
- DD: día
- HH: hora
- MM: minutos
- SS: segundos
- SSS: milisegundos

## Requisitos del Sistema

### Desarrollo Local

- Node.js >= 16
- pnpm

### Docker

- Docker >= 20.10.0
- Docker Compose >= 2.0.0

## Instalación

### Desarrollo Local

1. Instalar dependencias:

```bash
pnpm install
```

2. Configurar variables de entorno en `.env`:

```env
NODE_ENV=local
PORT=3000
UPLOADS_PATH=./uploads
```

### Docker

1. Construir y ejecutar con Docker Compose:

```bash
docker-compose up -d
```

2. Para ver los logs:

```bash
docker-compose logs -f
```

3. Para detener:

```bash
docker-compose down
```

Los archivos subidos se almacenarán en un volumen Docker llamado `storage_data`.

## Uso

### Iniciar el servidor

#### Desarrollo Local

```bash
# Modo desarrollo
pnpm run start:dev

# Modo producción
pnpm run start:prod
```

#### Docker

```bash
# Iniciar servicios
docker-compose up -d

# Detener servicios
docker-compose down
```

### Endpoints

1. **Subir archivo**
   - POST `/api/files/upload/*`
   - Ejemplo: `/api/files/upload/media`

2. **Visualizar archivo**
   - GET `/api/files/view/*`
   - Ejemplo: `/api/files/view/media/archivo.png`

3. **Descargar archivo**
   - GET `/api/files/download/*`
   - Ejemplo: `/api/files/download/media/archivo.png`

4. **Eliminar archivo**
   - DELETE `/api/files/delete/*`
   - Ejemplo: `/api/files/delete/media/archivo.png`

5. **Actualizar archivo**
   - PUT `/api/files/update/*`
   - Ejemplo: `/api/files/update/media/archivo.png`

### Documentación

La documentación completa de la API está disponible en Swagger:

```
http://localhost:3000/swagger
```

## Ejemplos de Implementación

### JavaScript (Axios)

```javascript
// Instalación: npm install axios
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

const baseUrl = 'http://localhost:3000/api/files';

// Subir archivo a una carpeta específica
async function uploadFile(folder, filePath) {
  const formData = new FormData();
  formData.append('file', fs.createReadStream(filePath));

  try {
    const response = await axios.post(`${baseUrl}/upload/${folder}`, formData, {
      headers: {
        ...formData.getHeaders()
      }
    });
    console.log('Archivo subido:', response.data);
  } catch (error) {
    console.error('Error al subir:', error);
  }
}

// Ver archivo de una carpeta específica
async function viewFile(folder, filename) {
  try {
    const response = await axios.get(`${baseUrl}/view/${folder}/${filename}`, {
      responseType: 'arraybuffer'
    });
    // Puedes convertir response.data a Blob o guardarlo
    console.log('Archivo recibido:', response.headers['content-type']);
  } catch (error) {
    console.error('Error al ver:', error);
  }
}

// Descargar archivo de una carpeta específica
async function downloadFile(folder, filename) {
  try {
    const response = await axios.get(`${baseUrl}/download/${folder}/${filename}`, {
      responseType: 'stream'
    });
    response.data.pipe(fs.createWriteStream(`./${filename}`));
  } catch (error) {
    console.error('Error al descargar:', error);
  }
}

// Eliminar archivo de una carpeta específica
async function deleteFile(folder, filename) {
  try {
    const response = await axios.delete(`${baseUrl}/delete/${folder}/${filename}`);
    console.log('Archivo eliminado:', response.data);
  } catch (error) {
    console.error('Error al eliminar:', error);
  }
}
```

### Java (OkHttp)

```java
// Agregar a pom.xml:
// <dependency>
//     <groupId>com.squareup.okhttp3</groupId>
//     <artifactId>okhttp</artifactId>
//     <version>4.9.1</version>
// </dependency>

import okhttp3.*;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;

public class StorageServiceClient {
    private final OkHttpClient client = new OkHttpClient();
    private final String baseUrl = "http://localhost:3000/api/files";

    // Subir archivo a una carpeta específica
    public void uploadFile(String folder, File file) throws IOException {
        RequestBody requestBody = new MultipartBody.Builder()
            .setType(MultipartBody.FORM)
            .addFormDataPart("file", file.getName(),
                RequestBody.create(file, MediaType.parse("application/octet-stream")))
            .build();

        Request request = new Request.Builder()
            .url(baseUrl + "/upload/" + folder)
            .post(requestBody)
            .build();

        try (Response response = client.newCall(request).execute()) {
            if (!response.isSuccessful()) throw new IOException("Error: " + response);
            System.out.println("Archivo subido: " + response.body().string());
        }
    }

    // Ver archivo de una carpeta específica
    public void viewFile(String folder, String filename) throws IOException {
        Request request = new Request.Builder()
            .url(baseUrl + "/view/" + folder + "/" + filename)
            .build();

        try (Response response = client.newCall(request).execute()) {
            if (!response.isSuccessful()) throw new IOException("Error: " + response);
            // Puedes procesar response.body().bytes() según necesites
            System.out.println("Archivo recibido: " + response.header("Content-Type"));
        }
    }

    // Descargar archivo de una carpeta específica
    public void downloadFile(String folder, String filename) throws IOException {
        Request request = new Request.Builder()
            .url(baseUrl + "/download/" + folder + "/" + filename)
            .build();

        try (Response response = client.newCall(request).execute()) {
            if (!response.isSuccessful()) throw new IOException("Error: " + response);
            
            File downloadedFile = new File("./" + filename);
            try (FileOutputStream fos = new FileOutputStream(downloadedFile)) {
                fos.write(response.body().bytes());
            }
            System.out.println("Archivo descargado: " + downloadedFile.getAbsolutePath());
        }
    }

    // Eliminar archivo de una carpeta específica
    public void deleteFile(String folder, String filename) throws IOException {
        Request request = new Request.Builder()
            .url(baseUrl + "/delete/" + folder + "/" + filename)
            .delete()
            .build();

        try (Response response = client.newCall(request).execute()) {
            if (!response.isSuccessful()) throw new IOException("Error: " + response);
            System.out.println("Archivo eliminado: " + response.body().string());
        }
    }
}
```

### Ejemplos de Uso

#### JavaScript

```javascript
// Subir archivo a diferentes carpetas
await uploadFile('invoices', './invoice.pdf');
await uploadFile('reports', './report.xlsx');
await uploadFile('media', './image.jpg');

// Ver archivo
await viewFile('invoices', 'invoice_20250107_123456_789.pdf');

// Descargar archivo
await downloadFile('reports', 'report_20250107_123456_789.xlsx');

// Eliminar archivo
await deleteFile('media', 'image_20250107_123456_789.jpg');
```

#### Java

```java
StorageServiceClient client = new StorageServiceClient();

// Subir archivos a diferentes carpetas
client.uploadFile("invoices", new File("./invoice.pdf"));
client.uploadFile("reports", new File("./report.xlsx"));
client.uploadFile("media", new File("./image.jpg"));

// Ver archivo
client.viewFile("invoices", "invoice_20250107_123456_789.pdf");

// Descargar archivo
client.downloadFile("reports", "report_20250107_123456_789.xlsx");

// Eliminar archivo
client.deleteFile("media", "image_20250107_123456_789.jpg");
```

## Estructura de Directorios

```
.
├── src/
│   ├── api/
│   │   └── files/          # Controladores y módulos para el manejo de archivos
│   ├── core/
│   │   └── config/         # Configuración de la aplicación
│   └── main.ts            # Punto de entrada de la aplicación
├── uploads/               # Directorio donde se almacenan los archivos
├── Dockerfile            # Configuración para construir la imagen Docker
├── docker-compose.yml    # Configuración para despliegue con Docker Compose
└── .env                  # Variables de entorno
