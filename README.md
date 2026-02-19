# Job Tracker Monorepo

This monorepo contains the following applications and packages:

## Apps

-   `apps/legacy-app`: The original vanilla JS application.
-   `apps/job-tracker-v1`: The first React version of the Job Tracker.
-   `apps/job-tracker-v2`: The enhanced React version with Router and more features.

## Packages

-   `packages/ui`: Shared UI components (Button, Card, Input, etc.).
-   `packages/utils`: Shared utility functions (cn, etc.).
-   `packages/config`: Shared configuration files (Tailwind, ESLint).

## Scripts

-   `npm run dev`: Start all applications in development mode.
-   `npm run build`: Build all applications and packages.
-   `npm run lint`: Lint all applications and packages.

## Development

To add a new dependency:

```bash
npm install <package> --workspace=<workspace-name>
```

Example: `npm install lodash --workspace=job-tracker-v2`
