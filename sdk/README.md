# AI Brain SDK

TypeScript SDK for AI Brain API

## Installation

```bash
npm install ai-brain-sdk
```

or

```bash
yarn add ai-brain-sdk
```

## Usage

### Basic Usage

```typescript
import { createClient, AIBrainClient } from 'ai-brain-sdk';

// Using factory function
const client = createClient({
  apiKey: 'your-api-key',
  baseUrl: 'https://api.example.com',
  timeout: 30000,
});

// Or using class directly
const client = new AIBrainClient({
  apiKey: 'your-api-key',
});

// Make requests
const response = await client.get('/endpoint');
console.log(response.data);

// Post data
const response = await client.post('/endpoint', {
  params: { key: 'value' },
});
```

### Setting API Key Later

```typescript
const client = createClient();
client.setApiKey('your-api-key');
```

## API

### Client Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| apiKey | string | '' | API key for authentication |
| baseUrl | string | 'https://api.example.com' | Base URL for API requests |
| timeout | number | 30000 | Request timeout in milliseconds |

### Methods

- `get<T>(endpoint, options?)` - GET request
- `post<T>(endpoint, options?)` - POST request
- `put<T>(endpoint, options?)` - PUT request
- `delete<T>(endpoint, options?)` - DELETE request

### Response Type

All methods return a `Response<T>` object with:
- `data: T` - Response data
- `status: number` - HTTP status code
- `ok: boolean` - Whether the request was successful

### Error Handling

```typescript
import { ApiError } from 'ai-brain-sdk';

try {
  const response = await client.get('/endpoint');
} catch (error) {
  if (error instanceof ApiError) {
    console.error(`Error ${error.statusCode}:`, error.message);
  }
}
```

## Building

```bash
npm install
npm run build
```

## Publishing to npm

```bash
npm login
npm publish
```

## License

MIT
