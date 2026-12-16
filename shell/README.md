# Orbit portal

Each folder is an independent npm project. Use Node 24. With shell, chat and notes checked out side by side, run these commands from shell.

```sh
npm run install:all
npm run start:all
```

Open [Shell](http://localhost:3000), [Chat](http://localhost:3001) or [Notes](http://localhost:3002). From shell, run `npm test` in another terminal with Chrome installed. Run `npm run build:all` to create all three dist folders. Each app also supports `npm ci`, `npm start` and `npm run build` on its own.

## Environment variables

| Set on | Variable | Local default | Example ECS value |
| --- | --- | --- | --- |
| Shell | CHAT_URL | http://localhost:3001 | https://chat.example.com |
| Shell | NOTES_URL | http://localhost:3002 | https://notes.example.com |
| Chat and Notes | SHELL_URL | http://localhost:3000 | https://portal.example.com |

Use browser-accessible origins without trailing slashes. Edit the .env file in each app and restart the development servers. On a fresh checkout, copy .env.example to .env in each folder. Process environment variables override .env values. Docker excludes local .env files. For example, to run just Shell against deployed remotes, use the following command and allow the local shell origin on those remotes.

```sh
CHAT_URL=https://chat.example.com NOTES_URL=https://notes.example.com npm start
```

Webpack generates config.js at development startup or build time. For ECS, build each Docker image from its own folder with `docker build -t orbit-shell .` (change the image name for each app). Serve port 80 behind your HTTPS load balancer. Set all applicable variables above in each task definition. The official Nginx entrypoint substitutes the variables into Shell's config.js and the remotes' CORS configuration when containers start. Replace tasks to change URLs without rebuilding images. Only use trusted remote origins. Configuration is public.

## Follow a click

Shell loads config.js before React. Its webpack.config.js loads each remoteEntry.js from the configured URL. Webpack negotiates shared React dependencies during startup. Each remote exposes ./App separately from its own standalone bootstrap.

In src/App.jsx, clicking Chat sets #chat and triggers the lazy import of chat/App. Only the main content changes. The same header stays mounted. In Chrome DevTools, filter Network by src_App_jsx during development to see component downloads on first use. Messages and notes use localStorage scoped to the current origin.

## New Relic browser logs

1. In New Relic Browser, create or select a Pro or Pro+SPA application. Enable manual logging and allow info-level events. Review sampling and automatic console collection separately.
2. Save the complete New Relic Browser copy/paste snippet (including script tags) as shell/newrelic.html beside package.json. Only use the official browser snippet. Never put an ingest API key or user key in frontend code.
3. Restart Webpack or rebuild the Docker image. The snippet is ignored by Git, so provision it in the build directory before docker build. For standalone monitoring, supply chat/newrelic.html and notes/newrelic.html in their own builds too. A federated component never loads its standalone HTML.
4. Send a test message and add a note. Query New Relic with the following NRQL.

```sql
SELECT count(*) FROM Log WHERE microfrontend IN ('shell','chat','notes')
FACET microfrontend, message SINCE 30 minutes ago
```

Without a snippet or an existing injected agent, logging is inactive. The Chrome test uses a mock API. These calls record action names, app IDs and known page names only. Other agent features can collect additional telemetry, so review your Browser privacy settings before deployment.

## Shared Logger example

Shell exposes the named Logger class as ./Logger in remoteEntry.js. A consumer with Shell registered under the remote name shell can use this code.

```js
const { Logger } = await import("shell/Logger");
const logger = new Logger("reports");
logger.info("report.opened");
```

The portal already owns the class, so it passes app-specific instances to Chat and Notes through the logger prop. This avoids a reverse dependency on Shell during startup. Standalone apps use their local logging fallback. Without New Relic, the Shell logger writes to the browser console. Run npm test to check the actual container export and the app events.
