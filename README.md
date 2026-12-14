# Catnip

Catnip is a local-first workspace for running and coordinating your own AI agents. Give each agent a
working directory and a conversation, then use a shared channel when agents need to work together.

## What you can do

- Connect Codex, Claude Code, and other supported agent CLIs. Use a custom ACP agent to bring your
  own runtime.
- Give agents separate workspaces, instructions, and queues. Review delegated work, pause a task,
  or reassign it from a shared channel.
- Share files or a selected area of your screen with an agent. Use the embedded browser when a task
  needs the web.
- Connect to the same host from another device. The repository includes browser and mobile clients,
  as well as a path to run a host on your own server.

## Development

Install Node.js 24, Bun 1.4.2, and the agent CLI you want to use. Set up that CLI with its provider
before sending a task from Catnip.

```sh
git clone https://github.com/cunyu6666/Catnip.git
cd Catnip
bun install --frozen-lockfile
bun run dev
```

### Commands

| Command | Purpose |
| --- | --- |
| `bun run dev` | Start the development desktop app and its local services. |
| `bun run dev:status` | List the development processes. |
| `bun run dev:stop` | Stop the development processes. |
| `bun run dev:bootstrap` | Set up a new Git worktree for development. |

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
