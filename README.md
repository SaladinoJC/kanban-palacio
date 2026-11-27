# Kanban Palacio

A full-stack task board for organizing office work through shared boards, task assignments, deadlines, and recurring tasks. Designed to run on a Windows computer and be accessed by other computers on the same local network.

## Features

- Boards and configurable columns with drag-and-drop task organization.
- Task descriptions, assignees, and due dates.
- Recurring tasks with configurable monthly intervals.
- Activity history for tracking changes.
- Username/password authentication; accounts are created from the command line.

## Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, dnd-kit |
| Backend | Node.js, Express, TypeScript, JWT, bcrypt |
| Database | SQLite, Prisma, versioned migrations |
| Scheduling | node-cron |
| Local deployment | Windows, PM2 |

## Project structure

- `packages/client`: React application and board interface.
- `packages/server`: REST API, authentication, recurring-task scheduler, and Prisma schema.
- `docs/SETUP.md`: office deployment and operation instructions, in Spanish.

## Local development

Requires Node.js 20 or later and npm. From the repository root:

```sh
npm install
```

Provide `DATABASE_URL` to Prisma and the backend (for example, `file:./dev.db`), and a locally generated `JWT_SECRET` to the backend. Set these environment variables in the terminals that run the relevant commands.

```sh
npm run prisma:generate --workspace=packages/server
npm run prisma:deploy --workspace=packages/server
npm run add-user --workspace=packages/server -- demo YOUR_LOCAL_PASSWORD "Demo User"
```

Start the backend and frontend in separate terminals:

```sh
npm run dev:server
```

```sh
npm run dev:client
```

Open the address printed by Vite. The API listens on port 8080 by default.

## Office deployment

See the [installation guide](docs/SETUP.md) for Windows/PM2 installation, network access, user creation, and database backups.
