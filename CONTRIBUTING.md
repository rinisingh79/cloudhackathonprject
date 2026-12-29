# Contributing to CloudWise

## Local Development

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local` and supply your Neon PostgreSQL URL.
   Never commit `.env` or `.env.local` files.
3. Start the dev server: `npm run dev`

## Testing

Run the built-in Node.js test suite before committing changes:

```bash
npm test
```

Place pure calculation, formatting, and validation helpers in `lib/` with
corresponding tests in `tests/`.
