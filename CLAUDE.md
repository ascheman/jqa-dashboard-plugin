# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Modern rebuild of the jQAssistant Dashboard — a web-based visualization tool for software analysis data stored in Neo4j. The legacy project is at `../jqa-dashboard` for reference. See `docs/arc42/` for architecture documentation.

## Build & Development Commands

```bash
npm run dev           # Dev server on port 3000
npm run build         # TypeScript check + Vite production build
npm run test          # Vitest (single run)
npm run test:watch    # Vitest (watch mode)
npm run test:coverage # Vitest with coverage
npm run lint          # ESLint
npm run format        # Prettier (4-space tabs)
npm run typecheck     # TypeScript strict check (no emit)
```

## Tech Stack

- **Vite 8** + **React 19** + **TypeScript 6** (strict)
- **Shadcn/ui** + **Tailwind CSS 4** + **Radix UI** for components
- **Nivo** for charts (bar, pie, chord, radar, calendar, treemap)
- **CodeMirror 6** with SQL mode for Cypher editor
- **Neo4j driver v5** (Bolt protocol)
- **Vitest** + **@testing-library/react** for tests
- **React Router v7** with lazy loading

## Architecture

**Data flow:** Settings UI → localStorage → `Neo4jContext` → `useCypherQuery` hook → feature pages → Nivo/D3 visualizations

### Key Abstractions

- **`src/contexts/neo4j-context.tsx`** — React Context managing Neo4j connection lifecycle, credentials persistence, and connection state. Replaces legacy `AbstractDashboardComponent`.
- **`src/api/neo4j-client.ts`** — Neo4j driver v5 wrapper with proper session lifecycle (open per query, close after).
- **`src/api/queries/*.ts`** — Cypher query definitions with TypeScript types, organized by feature domain. Ported verbatim from legacy `src/api/models/*.js`.
- **`src/hooks/use-cypher-query.ts`** — React hook for executing Cypher queries with loading/error state.
- **`src/components/cypher-editor/expert-mode.tsx`** — Reusable expert mode component (toggle, edit query, send/reset) used across all dashboard views.
- **`src/lib/circle-packing.ts`** — Builds hierarchical tree from flat FQN data (ported from legacy `CirclePacking.js`).

### Feature Pages

Each feature is in `src/features/<domain>/` with its page component. All views support expert mode for query customization.

| Route | Feature |
|---|---|
| `/dashboard` | Overview metric cards with plugin detection |
| `/architecture/structure` | Package tree + detail panel |
| `/architecture/file-types` | Pie chart (Nivo) |
| `/architecture/dependencies` | Chord diagram (Nivo) |
| `/resource-management/activity` | Bar charts + calendar heatmap + commits table |
| `/resource-management/knowledge-distribution` | Stacked bar chart |
| `/risk-management/hotspots` | Hotspot list with commit-frequency coloring |
| `/quality-management/static-code-analysis/pmd` | Radar chart + violation cards |
| `/quality-management/test-coverage` | Coverage treemap |
| `/settings` | Neo4j connection config |
| `/custom-query` | Ad-hoc Cypher execution |

## Environment Variables

Configured in `.env` (see `.env.example`):
- `VITE_NEO4J_HOST`, `VITE_NEO4J_PORT`, `VITE_NEO4J_USERNAME`, `VITE_NEO4J_PASSWORD`
- `VITE_PROJECT_NAME`, `VITE_HOTSPOT_THRESHOLD`

## Docker

```bash
docker compose up       # App (port 3000) + Neo4j 5 (ports 7474, 7687)
docker build -t jqa .   # Standalone image (Node 22 → nginx)
```

## Legacy Traceability

Ported files include a header comment documenting the source, e.g.:
```typescript
// Ported from: ../jqa-dashboard/src/api/models/Dashboard.js
// Changes: TypeScript, neo4j-driver v5 API
```
