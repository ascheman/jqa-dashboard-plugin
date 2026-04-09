// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/views/Dashboard/AbstractDashboardComponent.js
// Changes: Converted to TypeScript, neo4j-driver v5 API, proper session lifecycle

import neo4j, { type Driver, type Record as Neo4jRecord, type QueryResult } from "neo4j-driver";

export interface Neo4jConfig {
    host: string;
    port: number;
    username: string;
    password: string;
}

export interface Neo4jClient {
    connect(config: Neo4jConfig): void;
    disconnect(): Promise<void>;
    runQuery<T = Record<string, unknown>>(
        query: string,
        params?: Record<string, unknown>,
    ): Promise<T[]>;
    verifyConnection(): Promise<boolean>;
    isConnected(): boolean;
}

function recordToObject(record: Neo4jRecord): Record<string, unknown> {
    const obj: Record<string, unknown> = {};
    for (const key of record.keys) {
        if (typeof key === "string") {
            const value = record.get(key);
            obj[key] = toNativeValue(value);
        }
    }
    return obj;
}

function toNativeValue(value: unknown): unknown {
    if (value === null || value === undefined) {
        return value;
    }
    if (neo4j.isInt(value)) {
        return value.toNumber();
    }
    if (Array.isArray(value)) {
        return value.map(toNativeValue);
    }
    if (typeof value === "object" && value !== null && "properties" in value) {
        // Neo4j Node or Relationship
        const node = value as { properties: Record<string, unknown> };
        const result: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(node.properties)) {
            result[k] = toNativeValue(v);
        }
        return result;
    }
    return value;
}

export function createNeo4jClient(): Neo4jClient {
    let driver: Driver | null = null;

    return {
        connect(config: Neo4jConfig): void {
            if (driver) {
                driver.close().catch(() => {});
            }
            const uri = `bolt://${config.host}:${config.port}`;
            driver = neo4j.driver(uri, neo4j.auth.basic(config.username, config.password));
        },

        async disconnect(): Promise<void> {
            if (driver) {
                await driver.close();
                driver = null;
            }
        },

        async runQuery<T = Record<string, unknown>>(
            query: string,
            params?: Record<string, unknown>,
        ): Promise<T[]> {
            if (!driver) {
                throw new Error("Not connected to Neo4j. Call connect() first.");
            }
            const session = driver.session();
            try {
                const result: QueryResult = await session.run(query, params);
                return result.records.map((record) => recordToObject(record) as T);
            } finally {
                await session.close();
            }
        },

        async verifyConnection(): Promise<boolean> {
            if (!driver) {
                return false;
            }
            const session = driver.session();
            try {
                await session.run("RETURN 1 AS n");
                return true;
            } catch {
                return false;
            } finally {
                await session.close();
            }
        },

        isConnected(): boolean {
            return driver !== null;
        },
    };
}
