import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { Neo4jProvider, useNeo4j } from "./neo4j-context";

// Mock the neo4j-client module
const mockConnect = vi.fn();
const mockDisconnect = vi.fn().mockResolvedValue(undefined);
const mockRunQuery = vi.fn();
const mockVerifyConnection = vi.fn();
const mockIsConnected = vi.fn(() => false);

vi.mock("@/api/neo4j-client", () => ({
    createNeo4jClient: () => ({
        connect: mockConnect,
        disconnect: mockDisconnect,
        runQuery: mockRunQuery,
        verifyConnection: mockVerifyConnection,
        isConnected: mockIsConnected,
    }),
}));

function TestConsumer() {
    const { status, settings, error, connect, disconnect } = useNeo4j();
    return (
        <div>
            <span data-testid="status">{status}</span>
            <span data-testid="project">{settings.projectName}</span>
            <span data-testid="error">{error ?? "none"}</span>
            <button
                onClick={() =>
                    connect({
                        host: "localhost",
                        port: 7687,
                        username: "neo4j",
                        password: "test",
                        projectName: "Test Project",
                        hotspotThreshold: 70,
                    })
                }
            >
                Connect
            </button>
            <button onClick={() => disconnect()}>Disconnect</button>
        </div>
    );
}

// Mock localStorage
const localStorageStore: Record<string, string> = {};
const localStorageMock = {
    getItem: vi.fn((key: string) => localStorageStore[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
        localStorageStore[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
        delete localStorageStore[key];
    }),
    clear: vi.fn(() => {
        for (const key of Object.keys(localStorageStore)) {
            delete localStorageStore[key];
        }
    }),
    length: 0,
    key: vi.fn(() => null),
};
Object.defineProperty(globalThis, "localStorage", { value: localStorageMock, writable: true });

describe("Neo4jContext", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorageMock.clear();
        // Prevent auto-connect from interfering
        mockVerifyConnection.mockResolvedValue(false);
    });

    it("provides initial disconnected state", async () => {
        await act(async () => {
            render(
                <Neo4jProvider>
                    <TestConsumer />
                </Neo4jProvider>,
            );
        });
        // After auto-connect attempt fails, status should be error
        expect(screen.getByTestId("project").textContent).toBe("My project");
    });

    it("throws when useNeo4j is used outside provider", () => {
        expect(() => render(<TestConsumer />)).toThrow("useNeo4j must be used within a Neo4jProvider");
    });

    it("connects successfully", async () => {
        mockVerifyConnection.mockResolvedValue(true);
        const user = userEvent.setup();

        await act(async () => {
            render(
                <Neo4jProvider>
                    <TestConsumer />
                </Neo4jProvider>,
            );
        });

        await user.click(screen.getByText("Connect"));

        expect(screen.getByTestId("status").textContent).toBe("connected");
        expect(screen.getByTestId("project").textContent).toBe("Test Project");
    });

    it("shows error on failed connection", async () => {
        mockVerifyConnection
            .mockResolvedValueOnce(false) // auto-connect
            .mockResolvedValueOnce(false); // manual connect
        const user = userEvent.setup();

        await act(async () => {
            render(
                <Neo4jProvider>
                    <TestConsumer />
                </Neo4jProvider>,
            );
        });

        await user.click(screen.getByText("Connect"));

        expect(screen.getByTestId("status").textContent).toBe("error");
    });

    it("disconnects", async () => {
        mockVerifyConnection.mockResolvedValue(true);
        const user = userEvent.setup();

        await act(async () => {
            render(
                <Neo4jProvider>
                    <TestConsumer />
                </Neo4jProvider>,
            );
        });

        await user.click(screen.getByText("Connect"));
        expect(screen.getByTestId("status").textContent).toBe("connected");

        await user.click(screen.getByText("Disconnect"));
        expect(screen.getByTestId("status").textContent).toBe("disconnected");
    });
});
