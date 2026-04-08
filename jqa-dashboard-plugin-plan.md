# jqa-dashboard-plugin — Next Steps Plan

## Goal

Single hybrid JAR that serves as both a jQAssistant plugin (rules) and a standalone dashboard server (`java -jar`). Sample data lives in a separate repository.

## Repository Layout

### 1. `jqa-dashboard-plugin` (this repo)

```
jqa-dashboard-plugin/
├── pom.xml                              # Maven umbrella, frontend-maven-plugin
├── .mvn/wrapper/                        # Maven wrapper
├── frontend/                            # React/Vite SPA (self-contained)
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig*.json
│   ├── src/                             # TypeScript/React source
│   ├── e2e/                             # Playwright tests (future)
│   └── ...                              # Everything from jqa-dashboard-next
├── src/main/
│   ├── java/net/aschemann/jqassistant/plugins/dashboard/
│   │   └── DashboardServer.java         # SimpleFileServer (Java 21), ~30 lines
│   └── resources/
│       └── META-INF/
│           ├── jqassistant-plugin.xml   # jQA plugin descriptor
│           └── jqassistant-rules/
│               └── dashboard.xml        # Cypher concepts
├── .github/workflows/
│   ├── build.yml                        # CI: npm test + mvnw verify
│   └── deploy-snapshot.yml              # Snapshot to GitHub Packages
├── CLAUDE.md
├── README.adoc
└── .gitignore
```

### 2. `jqa-dashboard-sample-data` (separate repo)

Self-contained: data, Docker images, and compose — everything needed to run the dashboard with sample data.

```
jqa-dashboard-sample-data/
├── junit/
│   ├── junit.dump                       # Neo4j 5 format, ~26 MB
│   └── Dockerfile                       # Neo4j 5 + dump, auth=none
├── petclinic/
│   ├── petclinic.dump                   # Neo4j 5 format, ~36 MB
│   └── Dockerfile                       # Neo4j 5 + dump, auth=none
├── docker-compose.yml                   # Neo4j (profiles: junit, petclinic) + dashboard
└── README.adoc                          # Full usage instructions
```

The plugin repo has **no Docker, no compose, no data** — just a note in the README:
> To run the dashboard with predefined sample data, see https://github.com/ascheman/jqa-dashboard-sample-data

## Build Pipeline (Maven)

```
mvnw package
```

| Phase | Plugin | Action |
|---|---|---|
| `generate-resources` | frontend-maven-plugin | Install Node 22 + npm (local to `frontend/node/`) |
| `generate-resources` | frontend-maven-plugin | `npm install` in `frontend/` |
| `generate-resources` | frontend-maven-plugin | `npm run test` in `frontend/` |
| `generate-resources` | frontend-maven-plugin | `npm run build` in `frontend/` → `frontend/dist/` |
| `process-resources` | maven-resources-plugin | Copy `frontend/dist/` → `target/classes/static/` |
| `compile` | maven-compiler-plugin | Compile `DashboardServer.java` (Java 21) |
| `test` | maven-surefire-plugin | Java unit tests (if any) |
| `package` | maven-jar-plugin | JAR with `Main-Class` manifest entry |

### Frontend standalone development

```bash
cd frontend
npm run dev          # Vite dev server on port 3000
npm run test:watch   # Vitest in watch mode
```

Works independently against any running Neo4j instance — no Maven needed for FE development.

## Usage Modes

### As jQAssistant plugin

Add to project's `.jqassistant.yml` or Maven dependency:

```xml
<dependency>
    <groupId>net.aschemann.jqassistant.plugins</groupId>
    <artifactId>jqa-dashboard-plugin</artifactId>
    <version>0.1.0-SNAPSHOT</version>
</dependency>
```

jQA auto-discovers `META-INF/jqassistant-plugin.xml`, applies dashboard concepts during `analyze`.

### As standalone dashboard server

```bash
java -jar jqa-dashboard-plugin-0.1.0-SNAPSHOT.jar [port]
```

Starts HTTP server on port 3000 (default), serves the React SPA. Connect to any Neo4j instance via the Settings UI.

### With sample data (development/demo)

See https://github.com/ascheman/jqa-dashboard-sample-data for pre-built Neo4j images with sample data.

```bash
# Clone and start sample data
git clone git@github.com:ascheman/jqa-dashboard-sample-data.git
cd jqa-dashboard-sample-data
docker compose --profile junit up

# In another terminal: start dashboard
java -jar /path/to/jqa-dashboard-plugin-0.1.0-SNAPSHOT.jar
# or: cd /path/to/jqa-dashboard-plugin/frontend && npm run dev
```

## CI/CD (GitHub Actions)

### `build.yml` (on push + PR)

1. Checkout
2. Setup JDK 21 (Temurin)
3. `./mvnw verify` (runs full pipeline: npm install → npm test → npm build → Java compile → Java test → package)
4. Publish test results (JUnit + Vitest)

### `deploy-snapshot.yml` (on push to main)

1. Same as build
2. `./mvnw deploy` to GitHub Packages (activated by `github` profile when `GITHUB_TOKEN` is set)

## Migration Steps (from current state)

Starting point: `jqa-dashboard-next/` already has a `.git` with full history. We restructure it in place and rename/move it.

### Step 1: Create `jqa-dashboard-sample-data` repo
- [ ] Create repo `ascheman/jqa-dashboard-sample-data` on GitHub
- [ ] Move dumps + Dockerfiles from `jqa-dashboard-next/data/junit/` and `data/petclinic/`
- [ ] Add docker-compose.yml with junit/petclinic profiles
- [ ] Add README.adoc with usage instructions
- [ ] Push

### Step 2: Restructure `jqa-dashboard-next` → `jqa-dashboard-plugin`
All work happens inside the existing `jqa-dashboard-next/` repo (preserving git history):
- [ ] `git mv` frontend files into `frontend/` subdirectory (src/, vite.config.ts, package.json, tsconfig*, etc.)
- [ ] Add `pom.xml` at root (modeled after jqa-eclipse-osgi-plugin)
  - groupId: `net.aschemann.jqassistant.plugins`
  - Java 21, jQA 2.9.1
  - frontend-maven-plugin pointing to `frontend/`
  - GitHub Packages profile for snapshots
- [ ] Add Maven wrapper (`mvnw`)
- [ ] Create `src/main/java/.../DashboardServer.java` (SimpleFileServer, Java 21)
- [ ] Create `src/main/resources/META-INF/jqassistant-plugin.xml`
- [ ] Move `data/jqassistant/dashboard.xml` → `src/main/resources/META-INF/jqassistant-rules/dashboard.xml`
- [ ] Remove `data/`, `docker-compose.yml`, `Dockerfile`, `nginx.conf`, `.dockerignore` (all Docker/data moves to data repo)
- [ ] Add `.github/workflows/build.yml` and `deploy-snapshot.yml`
- [ ] Verify: `cd frontend && npm run dev` still works standalone
- [ ] Verify: `./mvnw package` produces working JAR
- [ ] Verify: `java -jar target/*.jar` serves dashboard
- [ ] Verify: JAR works as jQA plugin
- [ ] Rename repo: `git remote set-url origin git@github.com:ascheman/jqa-dashboard-plugin.git`
- [ ] Push (history preserved)

### Step 3: Move to `jqa-aschemann/`
- [ ] Move folder from `jqassistant/jqassistant/jqa-dashboard-next/` to `jqassistant/jqa-aschemann/jqa-dashboard-plugin/`
- [ ] Update arc42 docs for new project structure
- [ ] Update CLAUDE.md
- [ ] Update references in legacy `jqa-dashboard` README
