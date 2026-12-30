<div align="center">

<img src="frontend/public/logo.svg" alt="SOVRANO" width="96" height="96" />

# SOVRANO

### Personal Intelligence System

**Intelligenza senza compromessi.**

[![License: Apache 2.0](https://img.shields.io/badge/license-Apache--2.0-15803d?style=flat-square)](LICENSE)
[![Built on Libre WebUI](https://img.shields.io/badge/built%20on-Libre%20WebUI-2563eb?style=flat-square)](https://github.com/libre-webui/libre-webui)
[![Node.js 22.22+](https://img.shields.io/badge/node-%3E%3D22.22-339933?style=flat-square)](https://nodejs.org)

SOVRANO is a private, customizable AI workspace built on Libre WebUI, designed for local and cloud intelligence, autonomy, and privacy.

**Customized by Christopher Chanquet** · © 2026 Christopher Chanquet — SOVRANO.

</div>

---

## Overview

SOVRANO is a self-hosted personal intelligence workspace for people who want
control over their models, data, providers, and interface. It keeps the
architecture, design, and functionality of Libre WebUI while applying the
SOVRANO institutional identity.

Use local models through [Ollama](https://ollama.com), connect the providers you
choose, search your own documents, create interactive artifacts, and give
model-driven tasks an isolated workspace with files, tools, a terminal, and a
live preview.

SOVRANO is not a hosted AI service and does not require a cloud account for
local inference. It runs on your machine, server, or cluster.

## Features

| Area                    | Available functionality                                                                                                                                     |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Chat**                | Streaming conversations, prompt queueing, multi-model comparison, chat forking, context meter, and undoable conversation compaction                         |
| **Local inference**     | Ollama and Ollama Cloud support, with no required cloud account                                                                                             |
| **Provider plugins**    | Chat, image, video, embedding, and speech providers through an extensible plugin layer, including custom OpenAI-compatible endpoints                        |
| **Knowledge**           | Chat with PDF, Office, Markdown, HTML, code, and CSV documents using hybrid retrieval with cited sources and optional embeddings                            |
| **Web search**          | Optional self-hosted SearXNG search for chats and Work tasks                                                                                                |
| **Artifacts**           | Generate and preview HTML, SVG, JSON, code, and multi-file projects                                                                                         |
| **Workspaces**          | Persistent, task-scoped Work environments with files, terminal, diffs, Git, previews, and approvals                                                         |
| **Work Computer**       | Optional watchable virtual desktop with a browser, audio, mouse and keyboard takeover for sign-ins, and demonstrated task playbooks                         |
| **Channels**            | Public, private, and direct-message team conversations with threads, reactions, files, and `@model` mentions                                                |
| **Calendar**            | Multiple shareable calendars with recurrence, reminders, ICS import/export, and encryption at rest                                                          |
| **Automations**         | Scheduled AI runs delivered as normal chat sessions                                                                                                         |
| **Notifications**       | Durable in-app inbox with live delivery, Web Push, email notifications, and signed outbound webhooks                                                        |
| **Notes**               | Notebook with revision history, attachments, sharing, and reversible AI edits                                                                               |
| **Personas**            | Reusable assistant profiles with their own prompts, models, and memory                                                                                      |
| **Media generation**    | Image generation and editing, video generation, persistent gallery, and retention controls                                                                  |
| **Voice**               | Speech-to-text dictation, text-to-speech playback, and hands-free voice mode                                                                                |
| **Agents**              | Embedded Strands agent engine and optional installed agent CLIs, both controlled by administrator policy                                                    |
| **Sharing**             | One access-grant model for chats, notes, knowledge, personas, prompts, skills, and calendars                                                                |
| **Accounts and access** | Local accounts, roles, groups, scoped API tokens, sessions, optional Cloudflare Turnstile, OAuth (GitHub and Hugging Face), and generic OIDC single sign-on |
| **Public API**          | OpenAI-compatible `/v1` endpoints authenticated with scoped API tokens                                                                                      |
| **Evaluations**         | Feedback with topic tags, blind arena matches with an Elo leaderboard, and reproducible evaluation runs                                                     |
| **Monitoring**          | System diagnostics, usage analytics with tariffs and budgets, optional OpenTelemetry export, and an admin-facing audit log                                  |
| **Interface**           | Tabs, full-text search across chats, notes, and documents, light and dark themes, and 25 locales including Arabic RTL                                       |
| **Deployment**          | Source install, Docker Compose, Kubernetes/Helm, and a PostgreSQL/S3/Redis team profile                                                                     |

Some features are optional and require additional configuration:

- **Work** requires a reachable Docker daemon or Kubernetes runtime. It is
  disabled for regular users by default and never executes commands directly
  on the host as a fallback.
- **Work Computer** requires the dedicated sandbox image and Docker runtime.
- **Web search** requires a configured SearXNG endpoint.
- **External providers** require the corresponding API key.
- **Agent CLIs** require the selected CLI to be installed and configured on the
  server.
- **Strands** is off by default and must be enabled by an administrator.

## Technologies

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS 4, Zustand, TanStack
  Query, React Router, i18next, Three.js, xterm.js, and Chart.js.
- **Backend:** Node.js 22.22+, TypeScript, Express 5, WebSocket (`ws`), SQLite
  (`better-sqlite3`), PostgreSQL (`pg` with pgvector in the team profile),
  Redis, S3-compatible storage, bcrypt, JWT sessions, and AES-256-GCM
  application-layer encryption.
- **AI and agents:** Ollama, provider plugins, Strands Agents SDK/harness, and
  the Model Context Protocol (MCP) SDK.
- **Runtime isolation:** Docker containers and Kubernetes Pods for Work tasks
  and previews.
- **Quality and tooling:** ESLint, Prettier, Node.js test runner, and
  Playwright end-to-end tests.

## Requirements

| Requirement | Minimum  | Recommended                         |
| ----------- | -------- | ----------------------------------- |
| Node.js     | 22.22+   | Latest LTS                          |
| npm         | Included | Current version bundled with Node   |
| RAM         | 8 GB     | 16 GB+                              |
| Disk        | 5 GB     | 20 GB+ for models                   |
| GPU         | Optional | 8 GB+ VRAM for fast local inference |
| Ollama      | Optional | Required for local models           |
| Docker      | Optional | Required for Work and Work Computer |

Cloud providers only need the relevant API key. Chat, documents, artifacts, and
provider-backed features do not require Docker. Work requires Docker on the
machine running the backend, with permission for the backend process to use the
Docker daemon.

## Running SOVRANO

### 1. Clone the repository

```bash
git clone https://github.com/ROD8Rodrigues/SOVRANO.git
cd SOVRANO
```

### 2. Install dependencies

```bash
npm install
```

The root workspace installs both `frontend` and `backend` dependencies and
rebuilds the native SQLite dependency for the backend.

### 3. Configure the environment

Create the local backend environment file from the placeholder example:

```bash
cp backend/.env.example backend/.env
```

On PowerShell:

```powershell
Copy-Item backend\.env.example backend\.env
```

Edit `backend/.env` as needed. The backend loads `backend/.env` automatically;
a root `.env` is used only as a lower-priority fallback. The file examples use
placeholders and safe defaults. Do not commit real credentials or place them in
`frontend/.env`, because `VITE_*` values are exposed to the browser.

### 4. Run in development

```bash
npm run dev
```

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend API: [http://localhost:3001](http://localhost:3001)

The first account created on a fresh installation becomes the administrator.
Later public registration remains closed while `ENABLE_SIGNUP=false`, which is
the default. There is no cloud account requirement.

### 5. Build and run in production locally

Build the frontend and backend:

```bash
npm run build
```

For a local production server, set the production values in `backend/.env`:

```dotenv
NODE_ENV=production
SERVE_FRONTEND=true
PORT=8080
DATA_DIR=./data
CORS_ORIGIN=http://localhost:8080
BASE_URL=http://localhost:8080
ENABLE_SIGNUP=false

# Generate strong random values before starting. Do not use these placeholders.
JWT_SECRET=CHANGE_ME
ENCRYPTION_KEY=CHANGE_ME
```

Generate secrets with a cryptographically secure source, for example:

```bash
openssl rand -hex 64
```

Set `JWT_SECRET` to at least 32 random characters and `ENCRYPTION_KEY` to
exactly 64 hexadecimal characters. Then start the compiled server:

```bash
npm start
```

Open [http://localhost:8080](http://localhost:8080). The production backend
serves the compiled frontend from `frontend/dist`.

### 6. Docker (optional)

The repository includes a production `Dockerfile` and Compose profiles. To use
the customized SOVRANO code in Docker, build the local image with the tag
referenced by the repository Compose file first:

```bash
docker build -t librewebui/libre-webui:latest .
docker compose up -d
```

Open [http://localhost:8080](http://localhost:8080). The default Compose stack
bundles Ollama and binds the web interface to host loopback by default.

For an existing Ollama installation, use
`docker compose -f docker-compose.external-ollama.yml up -d`. GPU overrides and
other deployment profiles are documented in [`docs/23-DOCKER.md`](docs/23-DOCKER.md).

> **Work security warning:** the default Compose stack mounts
> `/var/run/docker.sock` so Work tasks can create sibling containers. A process
> with access to that socket has root-equivalent control of the Docker host.
> Remove the socket mount if Work is not needed, or use the socket-proxy or
> Kubernetes deployment for stronger isolation.

## Ollama configuration

Ollama is the default local-inference path.

Model weights are installed separately and are not part of this Git
repository. Use Ollama to pull models or to import a compatible GGUF. For
Hugging Face catalog browsing and compatible `hf.co/...` pulls, see the
[Hugging Face Hub guide](docs/29-HUGGINGFACE_HUB.md).

1. Install [Ollama](https://ollama.com).
2. Start Ollama. The default API address is `http://localhost:11434`.
3. Pull a chat model:

   ```bash
   ollama pull gemma4:12b
   ```

4. For semantic document search, also pull an embedding model:

   ```bash
   ollama pull nomic-embed-text
   ```

5. Confirm the backend points to Ollama:

   ```dotenv
   OLLAMA_BASE_URL=http://localhost:11434
   ```

   Use `http://host.docker.internal:11434` or the external host address when
   Ollama runs outside the backend's network. The repository Compose stack
   already points to `http://ollama:11434`.

Optional Ollama settings:

```dotenv
OLLAMA_TIMEOUT=300000
OLLAMA_LONG_OPERATION_TIMEOUT=900000
OLLAMA_MAX_CONTEXT=32768
```

Restart the backend after changing environment values. You can also browse and
pull installed Ollama models from the Model Manager in the interface. Ollama
remains private to the Compose network unless an explicit host override is
used; do not expose an unauthenticated Ollama port to untrusted networks.

## External providers and OpenAI

External providers are optional. Provider availability is defined by the
bundled manifests in [`plugins/`](plugins), and model catalogs can be refreshed
from the interface.

### Configure through the interface

1. Sign in as an administrator or user.
2. Open **Settings → Connections** for the quick OpenAI-compatible connection
   flow, or **Settings → Plugins** for the full provider workspace.
3. Select the provider, activate it, and supply the API key.
4. For a custom OpenAI-compatible service, set its base URL and optional API
   key when creating the connection.
5. Refresh models and choose a model in Chat or Work.

Per-user credentials are stored server-side in encrypted, user-scoped settings.
Environment keys act as deployment-wide defaults for bundled provider
definitions; imported or custom routes require a credential stored by the
account.

### Configure through environment variables

Add keys to `backend/.env` and restart the backend:

```dotenv
OPENAI_API_KEY=replace-with-your-openai-api-key
```

The OpenAI provider also supports an OpenAI-compatible base URL, Chat
Completions or Responses API modes, and image or speech endpoints through its
provider settings.

Supported environment keys include:

```dotenv
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
GEMINI_API_KEY=
GROQ_API_KEY=
MISTRAL_API_KEY=
DEEPSEEK_API_KEY=
META_API_KEY=
MODAL_PROXY_TOKEN=
BASETEN_API_KEY=
AWS_BEARER_TOKEN_BEDROCK=
OPENROUTER_API_KEY=
KIMI_API_KEY=
GITHUB_API_KEY=
HUGGINGFACE_API_KEY=
ELEVENLABS_API_KEY=
COMFYUI_API_KEY=
```

Bundled provider support includes Ollama and Ollama Cloud, OpenAI, Anthropic,
Google Gemini, Groq, Mistral, DeepSeek, Meta, Modal, Baseten, Amazon Bedrock,
OpenRouter, Hugging Face, GitHub Models, Moonshot AI/Kimi Code, ComfyUI,
ElevenLabs, Qwen3-TTS, Kyutai TTS, MLX LM, llama.cpp, and OpenAI-compatible
services.

> When you use a remote provider, that provider receives the requests you send
> to it, including prompts, documents, and tool results where applicable. Remote
> calls may incur provider costs. Local-first does not mean remote inference is
> invisible.

## Environment variables

The complete reference is in
[`docs/26-ENVIRONMENT_VARIABLES.md`](docs/26-ENVIRONMENT_VARIABLES.md) and the
placeholder templates are [`backend/.env.example`](backend/.env.example) and
[`frontend/.env.example`](frontend/.env.example).

### Core backend variables

| Variable                        | Default                       | Purpose                                                                 |
| ------------------------------- | ----------------------------- | ----------------------------------------------------------------------- |
| `NODE_ENV`                      | `development`                 | Runtime mode                                                            |
| `PORT`                          | `3001` dev, `8080` production | Backend HTTP port                                                       |
| `WEBUI_HOST`                    | loopback; `0.0.0.0` in Docker | HTTP listen address                                                     |
| `SERVE_FRONTEND`                | unset                         | Serves the built frontend from the backend when `true`                  |
| `CORS_ORIGIN`                   | local dev origins             | Comma-separated exact browser origins; set it for a public hostname     |
| `BASE_URL`                      | `http://localhost:3001`       | Public base URL used for OAuth callbacks and related links              |
| `DATA_DIR`                      | `backend/data`                | Persistent data directory                                               |
| `PLUGINS_DIR`                   | `$DATA_DIR/plugins`           | Writable directory for installed or customized plugins                  |
| `ENABLE_SIGNUP`                 | `false`                       | Allows public registration after the first administrator is created     |
| `SINGLE_USER_MODE`              | `false`                       | Runs the workspace in single-user mode when `true`                      |
| `JWT_SECRET`                    | generated in `DATA_DIR`       | Signs sessions; at least 32 random characters, required in team mode    |
| `JWT_EXPIRES_IN`                | `7d`                          | Absolute session lifetime, at most `90d`                                |
| `ENCRYPTION_KEY`                | auto-generated                | 64-character hexadecimal key for encrypted application values           |
| `OLLAMA_BASE_URL`               | `http://localhost:11434`      | Ollama API base URL                                                     |
| `OLLAMA_TIMEOUT`                | `300000`                      | Standard Ollama request timeout in milliseconds                         |
| `OLLAMA_LONG_OPERATION_TIMEOUT` | `900000`                      | Timeout for long operations such as model pulling                       |
| `OLLAMA_MAX_CONTEXT`            | `32768`                       | Maximum model context adopted automatically                             |
| `LOG_LEVEL`                     | `info`                        | Backend log level                                                       |
| `LOG_FORMAT`                    | `text`                        | `json` enables structured logs with redaction                           |
| `OTEL_EXPORTER_OTLP_ENDPOINT`   | unset                         | Opt-in OTLP/HTTP telemetry export; unset means no telemetry is exported |
| `LIBRE_STRANDS_ACCESS`          | unset (admin setting, off)    | `disabled`, `admins`, or `all-users`; any other value locks Strands off |

### Optional frontend variables

Set these in `frontend/.env` only when overriding development defaults:

| Variable            | Purpose                                                     |
| ------------------- | ----------------------------------------------------------- |
| `VITE_API_BASE_URL` | API base URL; defaults to the Vite dev proxy or same origin |
| `VITE_WS_BASE_URL`  | Absolute `ws:`/`wss:` base for Chat and Work WebSockets     |
| `VITE_BACKEND_URL`  | Backend URL used by some authentication helpers             |
| `VITE_API_TIMEOUT`  | Frontend API timeout in milliseconds                        |
| `VITE_DEMO_MODE`    | Enables demo-mode mocks when `true`                         |
| `VITE_APP_VERSION`  | Displayed application version                               |

Never place secrets in frontend variables.

## Security and privacy

SOVRANO inherits Libre WebUI's local-first privacy model and adds the SOVRANO
visual identity without changing authentication, storage, or integrations.

- **No application telemetry by default.** SOVRANO ships without analytics
  telemetry. OpenTelemetry export is opt-in through `OTEL_EXPORTER_OTLP_ENDPOINT`.
- **Local data stays local unless you choose a remote provider.** With Ollama,
  prompts and responses remain on the infrastructure where Ollama runs. With a
  remote provider, the request is sent to that provider.
- **Accounts and sessions.** Local accounts, roles, groups, bcrypt password
  hashing, JWT sessions, scoped API tokens, rate limits, session revocation,
  and an admin-facing audit log are available. Optional Cloudflare Turnstile,
  GitHub and Hugging Face OAuth, generic OIDC, MFA, and passkeys are supported.
- **Encryption at rest for sensitive values.** AES-256-GCM encrypts sensitive
  application values. This is application-layer encryption, not full-disk or
  end-to-end encryption.
- **Storage options.** SQLite is the default solo profile. The team profile uses
  PostgreSQL, S3-compatible blob storage, pgvector, Redis, and an external
  worker.
- **First administrator bootstrap.** On an empty database the first local
  account becomes administrator. Protect the initial setup route until it is
  complete, then keep public signup disabled unless required.
- **Runtime isolation.** Work containers are not virtual machines and have
  outbound network access by design. With the default Docker socket mount,
  every administrator is effectively a host administrator. Review the
  [Work security documentation](docs/33-WORKSPACES.md) before enabling Work for
  untrusted users.

For production deployments:

1. Use HTTPS through a trusted reverse proxy.
2. Set stable, strong `JWT_SECRET` and `ENCRYPTION_KEY` values.
3. Persist `DATA_DIR` and back up the database and encryption key together.
4. Restrict `WEBUI_HOST`, `CORS_ORIGIN`, and firewall access to the exact
   trusted network or proxy.
5. Keep `ENABLE_SIGNUP=false` unless public registration is explicitly needed.
6. Review Work, Docker socket, and sandbox permissions before enabling them.
7. Never commit `.env`, runtime databases, logs, or credentials. The
   repository ignores local environment files, runtime data, local databases,
   logs, dependencies, and build outputs. Tracked environment files contain only
   empty values or placeholders.

See [`SECURITY.md`](SECURITY.md) and the local deployment documentation in
[`docs/`](docs) for further details.

## License and attributions

SOVRANO is a customized distribution of **Libre WebUI** and is distributed
under the **Apache License 2.0**. The original [`LICENSE`](LICENSE) is preserved
without modification.

Customization notice:

```text
© 2026 Christopher Chanquet — SOVRANO.
```

Original project attribution:

```text
Libre WebUI
Copyright © 2025–present Kroonen AI, Inc. and Libre WebUI contributors
Licensed under the Apache License, Version 2.0.
```

SOVRANO customizations are identified separately from the original Libre WebUI
project. Christopher Chanquet is responsible for the SOVRANO customizations and
branding; authorship of the original Libre WebUI code remains with Kroonen AI,
Inc. and the Libre WebUI contributors. The original source code headers,
license notices, and third-party dependency licenses are preserved. See
[`NOTICE`](NOTICE) for the customization and upstream attribution notice and
[`CONTRIBUTORS.md`](CONTRIBUTORS.md) for the original contributor list.

Third-party libraries and services remain subject to their respective licenses
and terms. Docker image names, environment variable prefixes, storage keys, and
other internal identifiers retained for compatibility are not claims of
ownership over the original project.

## Credits and upstream links

- **SOVRANO customization:** Christopher Chanquet.
- **Original project:** [Libre WebUI](https://github.com/libre-webui/libre-webui)
- **Upstream documentation:** [docs.librewebui.org](https://docs.librewebui.org)
- **Upstream contributors:** [`CONTRIBUTORS.md`](CONTRIBUTORS.md)
- **Local documentation:** [`docs/`](docs), including
  [Quick Start](docs/01-QUICK_START.md), [Docker](docs/23-DOCKER.md),
  [Work](docs/33-WORKSPACES.md), and
  [Environment Variables](docs/26-ENVIRONMENT_VARIABLES.md).

For upstream security reports, follow the process described in
[`SECURITY.md`](SECURITY.md).

---

<div align="center">

**SOVRANO — Personal Intelligence System**

_Intelligenza senza compromessi._

© 2026 Christopher Chanquet — SOVRANO.

Original Libre WebUI © Kroonen AI, Inc. and contributors — Apache License 2.0.

</div>
