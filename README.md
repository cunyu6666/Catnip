# Catnip

Catnip is a local-first workspace for running and coordinating your own AI agents. Give each agent a
working directory and a conversation, then use a shared channel when agents need to work together.

## What you can do

- Set one OpenAI-compatible Chat Completions base URL, API key, and model in Server settings.
  All agents on that host use the same connection. A connection test sends a billable request.
- Give agents separate workspaces, instructions, and queues. Review delegated work, pause a task,
  or reassign it from a shared channel.
- Share files or a selected area of your screen with an agent. Use the embedded browser when a task
  needs the web.
- Connect to the same host from another device. The repository includes browser and mobile clients,
  as well as a path to run a host on your own server.

## Development

Install Node.js 24 and Bun 1.4.2. For local development, install the Catui SDK next to the host
worker. The SDK runs in a separate process. It needs no CLI login or ACP server.

```sh
git clone https://github.com/cunyu6666/Catnip.git
cd Catnip
bun install --frozen-lockfile
npm install --prefix runtime/catui --no-save --ignore-scripts catui-agent@1.2.34
bun run dev
```

In the setup screen, save your base URL (for example, `https://api.openai.com/v1`), model ID,
and key. The host encrypts the connection. A new address requires a new key. Changes apply on the
next turn. Only owners and admins can edit a remote connection. Update the host for remote setup.

The desktop package contains the worker only. For a private build, install the SDK under
`resources/runtime/catui/node_modules` beside the worker. The SDK uses GPL-3.0. Distribution
of a combined package requires a license review.

### Commands

| Command | Purpose |
| --- | --- |
| `bun run dev` | Start the development desktop app and its local services. |
| `bun run dev:status` | List the development processes. |
| `bun run dev:stop` | Stop the development processes. |
| `bun run dev:bootstrap` | Set up a new Git worktree for development. |
| `bun run scripts/catui-e2e.ts` | Check the SDK with a local model simulator and temporary keys. |

See the [architecture guide](docs/ARCHITECTURE.md) for the desktop, clients, and shared packages.
The [self-hosting guide](docs/self-hosted-server.md) explains the host setup.

## Access and data

Agents can read and write files, run commands, and use the network. Review the permission level for
each agent before you start a task. Full access allows actions with the host user's permissions
without individual approval.

Workspace data lives on the host. Model providers receive the inputs needed to run tasks, and agents
can use network services when a task calls for them.

## License

Catnip is available under the [PolyForm Noncommercial License 1.0.0](LICENSE). See [NOTICE](NOTICE)
for upstream and third-party attribution.
