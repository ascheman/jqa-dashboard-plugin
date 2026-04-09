import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { Neo4jProvider } from "@/contexts/neo4j-context";
import { DashboardPage } from "@/features/dashboard/dashboard-page";

// Mock neo4j-client to prevent real connections
vi.mock("@/api/neo4j-client", () => ({
    createNeo4jClient: () => ({
        connect: vi.fn(),
        disconnect: vi.fn().mockResolvedValue(undefined),
        runQuery: vi.fn().mockResolvedValue([]),
        verifyConnection: vi.fn().mockResolvedValue(false),
        isConnected: vi.fn(() => false),
    }),
}));

describe("App", () => {
    it("renders the dashboard page with connection prompt when disconnected", async () => {
        render(
            <MemoryRouter>
                <Neo4jProvider>
                    <DashboardPage />
                </Neo4jProvider>
            </MemoryRouter>,
        );
        expect(
            screen.getByText(/Connect to a Neo4j database/),
        ).toBeInTheDocument();
    });
});
