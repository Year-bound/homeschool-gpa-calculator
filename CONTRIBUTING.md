# Contributing

Thanks for helping. Issues and pull requests are welcome.

## Run it

Node 20 or newer.

```sh
npm install
npm run dev        # local dev server
npm test           # unit tests (Vitest)
npm run lint       # ESLint
npm run typecheck  # TypeScript
npm run build      # production build in dist/
npm run format     # Prettier
```

## Pull requests

1. Fork the repo and make a branch.
2. Keep the GPA maths in `src/lib/` and add or update tests for any change to it.
3. Make sure `npm run lint && npm run typecheck && npm test && npm run build` passes.
4. Open a pull request that says what changed and why.

The tool must keep running entirely in the browser: no servers, no analytics, no tracking.
