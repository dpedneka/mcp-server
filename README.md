# Basic MCP Server

This is a basic implementation of a Model Context Protocol (MCP) server using Node.js and Express.

## Features

- Basic MCP endpoints:
  - `/v1/generate` - Text generation endpoint
  - `/v1/embeddings` - Text embeddings endpoint
  - `/health` - Health check endpoint
- CORS enabled
- Environment variable support

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the server:
   ```bash
   node server.js
   ```

The server will start on port 3000 by default (configurable via PORT environment variable).

## API Endpoints

### Generate Text

```http
POST /v1/generate
Content-Type: application/json

{
    "messages": [
        {
            "role": "user",
            "content": "Hello!"
        }
    ],
    "parameters": {}
}
```

### Generate Embeddings

```http
POST /v1/embeddings
Content-Type: application/json

{
    "text": "Sample text for embedding"
}
```

### Health Check

```http
GET /health
```

$htmlContent = Get-Content -Path "d:\Darshan\test\test.html" -Raw; Invoke-WebRequest -Uri "http://localhost:3000/snapshot" -Method Post -Body $htmlContent -ContentType "text/html"
