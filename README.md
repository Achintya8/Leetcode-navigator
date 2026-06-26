# LeetCode Navigator 🧭

LeetCode Navigator is a full-stack web application that automatically syncs with your GitHub repository of Java LeetCode submissions, provides rich multi-faceted search and tag filtering, and includes interactive playback visualizations for core algorithms and data structures.

---

## Key Features

1. **GitHub Submissions Sync Pipeline**: Automated background sync using Bull queues + Redis caching, running daily at 2 AM UTC or manually triggered. Graceful rate-limit fallback.
2. **Navigation & Filters**: Fuzzy search, multi-select topic chips, difficulty toggle filters, sorting (number, difficulty, sync dates, visits), and lists segmentation.
3. **Monaco Code Viewer**: View your Java code in a read-only instance of Monaco Editor with syntax highlighting, line numbers, and custom typography (JetBrains Mono).
4. **Interactive SVG Visualizations**: Circular Graphs (with Queue/Stack details), Binary Trees (with dynamic coordinate layouts and recursion stacks), Arrays (with index tracking), and Linked Lists (with pointer movements and connection reversals).
5. **Revision Notes & Custom Lists**: Markdown note taking with auto-save updates, list creations, and exports (Markdown / JSON).

---

## Project Structure

```plain
leetcode-navigator/
├── apps/
│   ├── web/                    # Vite + React Frontend Client
│   └── api/                    # Express + Node Backend API Server
├── packages/
│   ├── shared-types/           # Common interfaces and models
│   └── visualization-engine/   # D3.js and SVG visualizer components
├── docker-compose.yml          # Container configuration for MongoDB & Redis
├── .env.example                # Template configuration values
└── package.json                # Workspaces setup root config
```

---

## Prerequisites

- **Node.js**: v18.0.0 or higher
- **NPM**: v9.0.0 or higher
- **Docker & Docker Compose**: To run MongoDB and Redis locally

---

## Setup Instructions

### 1. Clone & Configure Environment
Duplicate the environment template and insert your keys:
```bash
cp .env.example .env
```
Inside `.env`, configure:
- `GITHUB_TOKEN`: A GitHub Personal Access Token (PAT) with repo access.
- `GITHUB_REPO_OWNER`: Your GitHub username.
- `GITHUB_REPO_NAME`: The name of the repository holding your Java solutions.

### 2. Start Local Databases
Run Docker Compose to spin up MongoDB and Redis in the background:
```bash
docker compose up -d
```

### 3. Install Workspace Dependencies
From the project root directory, run:
```bash
npm install
```

### 4. Build Workspace Packages
Compile typescript structures:
```bash
npm run build
```

### 5. Seed the Database
Run the seed script to wipe the database and pre-populate it with standard problems (Linked List Reversal, Two Sum, Inorder Tree Traversal) and their rich animations configs:
```bash
npm run seed
```

### 6. Start Development Servers
Run both backend Express server (port 4000) and frontend Vite application (port 5173) concurrently:
```bash
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## Keyboard Shortcuts

The app includes fast context switching and editing keys:
- <kbd>/</kbd> : Focus search input
- <kbd>s</kbd> : Toggle star status on the open problem
- <kbd>c</kbd> : Switch to Code tab in detail view
- <kbd>v</kbd> : Switch to Visualization tab in detail view
- <kbd>n</kbd> : Switch to Notes tab in detail view
- <kbd>Esc</kbd> : Close open problem detail modal

---

## GitHub Push Event Trigger Sync
To sync solutions in real-time when you push code to GitHub:
1. Go to your solutions GitHub Repository Settings -> Webhooks.
2. Add a Webhook pointing to: `https://<your-deployed-domain>/api/sync/webhook`.
3. Set content type to `application/json`.
4. (Optional) Alternatively, add the provided GHA workflow in `.github/workflows/sync.yml` to trigger the sync webhook automatically on push.
