import { describe, it, expect, vi, beforeEach } from "vitest";
import { createNeo4jClient, type Neo4jConfig } from "./neo4j-client";

// Mock neo4j-driver
const mockClose = vi.fn().mockResolvedValue(undefined);
const mockRun = vi.fn();
const mockSessionClose = vi.fn().mockResolvedValue(undefined);
const mockSession = { run: mockRun, close: mockSessionClose };
const mockDriver = {
    session: vi.fn(() => mockSession),
    close: mockClose,
};

vi.mock("neo4j-driver", () => {
    const mockNeo4j = {
        default: {
            driver: vi.fn(() => mockDriver),
            auth: {
                basic: vi.fn((user: string, pass: string) => ({ principal: user, credentials: pass })),
            },
            isInt: vi.fn(() => false),
        },
    };
    return mockNeo4j;
});

const testConfig: Neo4jConfig = {
    host: "localhost",
    port: 7687,
    username: "neo4j",
    password: "test-password",
};

describe("createNeo4jClient", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("creates a client that is initially not connected", () => {
        const client = createNeo4jClient();
        expect(client.isConnected()).toBe(false);
    });

    it("connects to Neo4j", () => {
        const client = createNeo4jClient();
        client.connect(testConfig);
        expect(client.isConnected()).toBe(true);
    });

    it("disconnects from Neo4j", async () => {
        const client = createNeo4jClient();
        client.connect(testConfig);
        await client.disconnect();
        expect(client.isConnected()).toBe(false);
        expect(mockClose).toHaveBeenCalled();
    });

    it("throws when running a query without connection", async () => {
        const client = createNeo4jClient();
        await expect(client.runQuery("RETURN 1")).rejects.toThrow("Not connected");
    });

    it("runs a query and returns results", async () => {
        const mockRecord = {
            keys: ["name", "count"],
            get: vi.fn((key: string) => {
                if (key === "name") return "test";
                if (key === "count") return 42;
                return null;
            }),
        };
        mockRun.mockResolvedValueOnce({ records: [mockRecord] });

        const client = createNeo4jClient();
        client.connect(testConfig);
        const results = await client.runQuery("MATCH (n) RETURN n.name AS name, count(n) AS count");

        expect(results).toEqual([{ name: "test", count: 42 }]);
        expect(mockSessionClose).toHaveBeenCalled();
    });

    it("closes session even when query fails", async () => {
        mockRun.mockRejectedValueOnce(new Error("Query failed"));

        const client = createNeo4jClient();
        client.connect(testConfig);
        await expect(client.runQuery("INVALID QUERY")).rejects.toThrow("Query failed");
        expect(mockSessionClose).toHaveBeenCalled();
    });

    it("verifies connection successfully", async () => {
        mockRun.mockResolvedValueOnce({ records: [] });

        const client = createNeo4jClient();
        client.connect(testConfig);
        const result = await client.verifyConnection();

        expect(result).toBe(true);
    });

    it("returns false when verification fails", async () => {
        mockRun.mockRejectedValueOnce(new Error("Connection refused"));

        const client = createNeo4jClient();
        client.connect(testConfig);
        const result = await client.verifyConnection();

        expect(result).toBe(false);
    });

    it("returns false when verifying without connection", async () => {
        const client = createNeo4jClient();
        const result = await client.verifyConnection();
        expect(result).toBe(false);
    });
});
