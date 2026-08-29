# N-Queens Search Lab

An interactive educational game for learning how Depth-First Search and Breadth-First Search explore the N-Queens state space.

![N-Queens Search Lab desktop preview](./desktop.png)

## Features

- Playable 4×4 through 8×8 N-Queens boards
- Beginner, intermediate, and expert difficulty modes
- Undo, redo, hints, challenges, conflict detection, and live statistics
- Animated DFS backtracking and BFS queue exploration
- Interactive search tree with pan, zoom, and state inspection
- Animated stack and queue visualizations
- Step-by-step explanations, highlighted pseudocode, and state details
- Live BFS versus DFS comparison
- Guided beginner tutorial
- Responsive, accessible interface with reduced-motion support

## Tech stack

- Next.js App Router
- React and TypeScript
- Tailwind CSS
- Framer Motion
- Lucide React
- Vitest

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Quality checks

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

For browser interaction and responsive-layout checks, start the production server first:

```bash
npm run build
npm run start
npm run test:browser
```

## What it demonstrates

The project turns each partial board configuration into a search node. Safe queen placements create edges to child states, DFS follows one branch with a stack and backtracks from dead ends, while BFS explores each depth with a queue and a larger frontier.
