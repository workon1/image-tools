<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project map and verification

- Start with `README.md` and `docs/DEVELOPMENT.md`; retain `docs/site-audit.md` as dated audit evidence rather than a second current status file.
- Preserve browser-only image processing. No image uploads, account services, telemetry, ads or consent changes as incidental tooling work.
- Processing lives in `lib/imageRender.ts`, `lib/imageCompression.ts`, `lib/imageInspection.ts` and `tools/`; selection and memory lifecycle live in `hooks/`.
- Use `npm run test:fast` only as a utility smoke check. Changes to processing, shared configuration or dependencies require relevant regression checks; releases require `npm run release-check` and configured browser verification.
- Tests, examples and screenshots must use synthetic or owned images. Never log or transmit filenames, image contents or private metadata to analytics.
- Keep existing npm/lockfile and framework-version documentation constraints. No deployment is implied by a local verification command.
