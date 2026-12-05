# Repository Guidelines

## Project Structure & Module Organization

This repository is a small Node.js and Express billing application. `server.js` creates the app and mounts API routes. Keep HTTP handlers in `routes/` and business logic in `lib/` (for example, `lib/inventory.js` and `lib/pricing.js`). Browser files live in `public/` (`public/js/` and `public/css/`), architecture notes and diagrams in `docs/`, and the JSON-backed shop data in `data/db.json`. `config.js` holds runtime and shop settings.

## Build, Test, and Development Commands

- `npm install` installs the dependencies recorded in `package-lock.json`.
- `npm start` runs the server at `http://localhost:3000`; set `PORT` to choose another port.
- `npm test` currently exits with “no test specified”; no test framework or build step is configured.

For local API or UI changes, start the server and exercise the affected flow in a browser or with an HTTP client. Avoid editing `node_modules/` or generated temporary data files.

## Coding Style & Naming Conventions

Use the existing CommonJS style (`require`/`module.exports`) and follow nearby code: two-space indentation, semicolons, single-quoted strings, and callback-based functions. Use lower camel case for variables and functions, descriptive filenames in lowercase (such as `reports.js`), and group route endpoints by resource. Keep calculations and persistence logic in `lib/`; keep route handlers focused on request validation and responses.

## Testing Guidelines

There are no automated tests or coverage requirements yet. If adding tests, first introduce a test runner and an `npm test` script, then use descriptive names that identify the behavior under test. Until then, manually verify relevant API and browser flows, especially order totals, inventory updates, and ledger changes when modifying those areas.

## Commit & Pull Request Guidelines

This checkout has no commits to inspect, so no repository-specific commit convention is established. Use a short imperative commit subject that describes the change (for example, `Validate coupon codes`). Pull requests should explain the user-visible change, note important data or configuration effects, and include reproduction or verification steps. Add screenshots for changes to `public/` when they clarify the interface; link related issues when available.

## Security & Configuration Tips

`config.js` contains shop details and an admin key, while `data/db.json` stores application data. Do not commit real secrets or customer data. Keep local credentials in environment-specific configuration, and treat changes to the JSON store schema carefully so existing records remain readable.
