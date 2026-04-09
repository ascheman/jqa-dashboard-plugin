# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Hybrid jQAssistant plugin + standalone dashboard server. The JAR serves as both:
1. **jQA plugin** — provides Cypher concepts for preparing Neo4j data (auto-discovered via `META-INF/jqassistant-plugin.xml`)
2. **Dashboard server** — `java -jar` serves the embedded React SPA

Legacy project: https://github.com/softvis-research/jqa-dashboard. Architecture docs: `docs/arc42/`.

## Build Commands

```bash
./mvnw package              # Full build: npm install → test → build → Java compile → JAR
./mvnw package -DskipTests  # Skip frontend tests
```

### Frontend standalone development

```bash
cd frontend
npm run dev           # Vite dev server on port 3000
npm run test          # Vitest (single run)
npm run test:watch    # Vitest (watch mode)
npm run build         # Production build
npm run lint          # ESLint
npm run format        # Prettier (4-space tabs)
```

### Running the dashboard

```bash
java -jar target/jqa-dashboard-plugin-0.1.0-SNAPSHOT.jar [port]   # Default: port 3000
```

### Sample data (Neo4j with test data)

```bash
docker compose --profile junit up       # JUnit4 data
docker compose --profile petclinic up   # PetClinic data
```

Images from https://github.com/ascheman/jqa-dashboard-sample-data

## Architecture

**Data flow:** Settings UI → localStorage → `Neo4jContext` → `useCypherQuery` hook → feature pages → Nivo/D3 visualizations

### Project structure

- `frontend/` — React 19 + TypeScript + Vite SPA (self-contained, works standalone)
- `src/main/java/` — `DashboardServer.java` (embedded HTTP server, Java 17)
- `src/main/resources/META-INF/` — jQA plugin descriptor + Cypher rules
- `docs/arc42/` — Architecture documentation (AsciiDoc)

### Key frontend abstractions

- **`frontend/src/contexts/neo4j-context.tsx`** — Neo4j connection lifecycle (replaces legacy `AbstractDashboardComponent`)
- **`frontend/src/api/neo4j-client.ts`** — Neo4j driver v5 wrapper
- **`frontend/src/api/queries/*.ts`** — Cypher queries with TypeScript types
- **`frontend/src/hooks/use-cypher-query.ts`** — React hook for query execution
- **`frontend/src/components/cypher-editor/expert-mode.tsx`** — Reusable expert mode component

## Tech Stack

- Maven with frontend-maven-plugin (umbrella build)
- Java 17, jQAssistant 2.9.1
- React 19, TypeScript 6 (strict), Vite 8
- Shadcn/ui + Tailwind CSS 4
- Nivo (charts), CodeMirror 6 (Cypher editor), neo4j-driver v5
- Vitest + @testing-library/react
