# S3 Mini Backend

A local S3-like backend service built with NestJS and DB2 integration.

## Features

- File upload
- File download
- File deletion
- File listing
- File metadata storage in DB2
- Local file storage

## Getting Started

1. Install dependencies:
```bash
pnpm install
```

2. Create a `.env` file with your configuration:
```env
BASE_URL="emisor"
NODE_ENV=local
DATABASE_CONNECTION_STRING="DRIVER={IBM i Access ODBC Driver};UID=your_user;PWD=your_password;SYSTEM=your_system;"
PROJECT_NAME="sistema-bepsa-s3"
PROJECT_DESCRIPTION="S3 Service with DB2 Integration"
PROJECT_VERSION=1.0
PORT=3001
SEQ_ENABLED=false
SEQ_URL=xxx
```

3. Start the development server:
```bash
pnpm start:dev
```

## API Endpoints

- `POST /files/upload` - Upload a file
- `GET /files/:id` - Download a file
- `GET /files/:id/view` - View a file
- `DELETE /files/:id` - Delete a file
- `GET /files` - List all files
