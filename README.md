# kanban-board-app

This is a full-stack web application that allows users to create kanban boards. It was inspired by this [challenge](https://www.frontendmentor.io/challenges/kanban-task-management-web-app-wgQLt-HlbB) by Frontend Mentor.

<img src="cover-photo.png" alt="Header image" width="500" height="500">

You can try it [here](https://kanban-board-app-ui.vercel.app/).

## Features

- **Drag and Drop Interface**: Users can drag their tasks across different columns on their boards.
- **Multiple Boards**: Users can create as many boards as they want.
- **All Private Boards**: The user who creates the board will be only one who will be able to interact with it.

## Core Technologies

- **Front End**: Next.js, Tailwind CSS, shadcn/ui, dnd-kit
- **Back End**: ASP.NET Core, Microsoft SQL Server

## Installation

### Prerequisites

In order to run this project locally, you must have the following installed/set up:

- [Node.js](https://nodejs.org/en)
- pnpm (`npm install -g pnpm`)
- [.NET installation](https://learn.microsoft.com/en-us/dotnet/core/install/)

### Project Setup Instructions

1. Clone the repository

```bash
git clone https://github.com/tmatth11/kanban-board-app.git
```

2. Navigate to the project's root directory

```bash
cd kanban-manager-app
```

### API Setup Instructions

1. Navigate to the API directory

```bash
cd KanbanBoardAppApi
```

2. Apply database migrations

```bash
dotnet ef database update
```

3. Start the API

```bash
dotnet run
```

### UI Setup Instructions

1. Navigate to the UI directory

```bash
cd ../kanban-board-app-ui
```

2. Create an `.env.local` file.

3. Copy these contents to that file and assign your API URL to the `API_URL` environment variable.

```bash
API_URL=
```

3. Start the UI

```bash
pnpm dev
```