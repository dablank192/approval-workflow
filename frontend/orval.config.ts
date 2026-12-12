import { defineConfig } from 'orval';

export default defineConfig({
  approvalWorkflow: {
    input: {
      target: process.env.OPENAPI_URL ?? 'https://localhost:7267/openapi/v1.json',
    },
    output: {
      mode: 'tags-split',
      target: './src/api/generated/endpoints.ts',
      schemas: './src/api/generated/model',
      client: 'react-query',
      httpClient: 'fetch',
      clean: true,
      override: {
        query: {
          signal: false,
        },
        fetch: {
          includeHttpResponseReturnType: false,
        },
        mutator: {
          path: './src/api/http-client.ts',
          name: 'customFetch',
        },
      },
    },
  },
});
