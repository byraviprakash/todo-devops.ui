# Todo DevOps UI

Angular front end for the ToDo API: sign-in, dashboard and todo management.

## Run locally

1. Start the API from the repository root. It listens on `http://localhost:5246`.

   ```bash
   dotnet run --project todo-devops-aspnet.api
   ```

2. Start the UI from this folder, then open `http://localhost:4200`.

   ```bash
   npm ci
   npm start
   ```

The default login is `admin` / `admin`.

## Commands

| Command         | Purpose                                    |
| --------------- | ------------------------------------------ |
| `npm start`     | Development server with the API proxy      |
| `npm test`      | Unit tests (add `-- --watch=false` for CI) |
| `npm run build` | Production build in `dist/`                |

## Structure

```text
src/
  environments/     API base path and placeholder login
  app/
    core/           App-wide code: auth, HTTP errors, page layout and menu
    shared/         Reusable UI: icon, confirmation dialog
    features/       One folder per screen: login, dashboard, todos
```

To add a menu entry, edit `src/app/core/layout/nav-items.ts` and add its route in `src/app/app.routes.ts`.

## API access

The UI calls `/api/to-do` on its own origin. In development, `proxy.conf.json` forwards `/api` requests to
the API with the path unchanged. In production, the web server or ingress must do the same, and must serve
`index.html` for unknown paths so that page links work.

## Docker

Build from this folder. nginx serves the app on port 8080 as a non-root user and forwards `/api` to `API_UPSTREAM`.

```bash
docker build -t todo-devops-aspnet-ui:1.0.0 .

# With the API running locally on port 5246 (Docker Desktop)
docker run --rm -p 8080:8080 -e API_UPSTREAM=host.docker.internal:5246 todo-devops-aspnet-ui:1.0.0
```

Open `http://localhost:8080`. `API_UPSTREAM` is `host:port` without `http://`, and defaults to the Kubernetes
Service, `todo-devops-aspnet-service:80`. The host name must resolve when the container starts, or nginx exits.

## Security

The login is a placeholder checked in the browser. Its credentials are readable in the built
JavaScript, and the API accepts requests from anyone who can reach it. Before exposing this app,
add a login endpoint to the API, require authentication on `/api/to-do`, and call that endpoint from
`AuthService.login`.
