// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/views/Dashboard/AbstractDashboardComponent.js
// Changes: React Context + hooks instead of class inheritance, neo4j-driver v5

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from "react";
import type { ReactNode } from "react";
import { createNeo4jClient, type Neo4jClient, type Neo4jConfig } from "@/api/neo4j-client";

export type ConnectionStatus = "disconnected" | "connecting" | "connected" | "error";

export interface Settings {
    host: string;
    port: number;
    username: string;
    password: string;
    projectName: string;
    hotspotThreshold: number;
}

interface Neo4jState {
    status: ConnectionStatus;
    settings: Settings;
    error: string | null;
}

type Neo4jAction =
    | { type: "CONNECTING" }
    | { type: "CONNECTED"; settings: Settings }
    | { type: "DISCONNECTED" }
    | { type: "ERROR"; error: string }
    | { type: "UPDATE_SETTINGS"; settings: Settings };

const DEFAULT_SETTINGS: Settings = {
    host: import.meta.env.VITE_NEO4J_HOST ?? "localhost",
    port: Number(import.meta.env.VITE_NEO4J_PORT ?? 7687),
    username: import.meta.env.VITE_NEO4J_USERNAME ?? "neo4j",
    password: import.meta.env.VITE_NEO4J_PASSWORD ?? "neo4j",
    projectName: import.meta.env.VITE_PROJECT_NAME ?? "My project",
    hotspotThreshold: Number(import.meta.env.VITE_HOTSPOT_THRESHOLD ?? 70),
};

const STORAGE_KEY = "jqa-dashboard-settings";

function loadSettings(): Settings {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
        }
    } catch {
        // ignore parse errors
    }
    return DEFAULT_SETTINGS;
}

function saveSettings(settings: Settings): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

function reducer(state: Neo4jState, action: Neo4jAction): Neo4jState {
    switch (action.type) {
        case "CONNECTING":
            return { ...state, status: "connecting", error: null };
        case "CONNECTED":
            return { ...state, status: "connected", settings: action.settings, error: null };
        case "DISCONNECTED":
            return { ...state, status: "disconnected", error: null };
        case "ERROR":
            return { ...state, status: "error", error: action.error };
        case "UPDATE_SETTINGS":
            return { ...state, settings: action.settings };
    }
}

interface Neo4jContextValue {
    status: ConnectionStatus;
    settings: Settings;
    error: string | null;
    connect: (settings: Settings) => Promise<boolean>;
    disconnect: () => Promise<void>;
    runQuery: <T = Record<string, unknown>>(
        query: string,
        params?: Record<string, unknown>,
    ) => Promise<T[]>;
    updateSettings: (settings: Settings) => void;
}

const Neo4jContext = createContext<Neo4jContextValue | null>(null);

export function Neo4jProvider({ children }: { children: ReactNode }) {
    const client = useMemo<Neo4jClient>(() => createNeo4jClient(), []);
    const [state, dispatch] = useReducer(reducer, {
        status: "disconnected",
        settings: loadSettings(),
        error: null,
    });

    const connect = useCallback(
        async (settings: Settings): Promise<boolean> => {
            dispatch({ type: "CONNECTING" });
            try {
                const config: Neo4jConfig = {
                    host: settings.host,
                    port: settings.port,
                    username: settings.username,
                    password: settings.password,
                };
                client.connect(config);
                const ok = await client.verifyConnection();
                if (ok) {
                    saveSettings(settings);
                    dispatch({ type: "CONNECTED", settings });
                    return true;
                } else {
                    dispatch({ type: "ERROR", error: "Could not verify connection" });
                    return false;
                }
            } catch (err) {
                dispatch({
                    type: "ERROR",
                    error: err instanceof Error ? err.message : "Connection failed",
                });
                return false;
            }
        },
        [client],
    );

    const disconnect = useCallback(async () => {
        await client.disconnect();
        dispatch({ type: "DISCONNECTED" });
    }, [client]);

    const runQuery = useCallback(
        async <T = Record<string, unknown>>(
            query: string,
            params?: Record<string, unknown>,
        ): Promise<T[]> => {
            return client.runQuery<T>(query, params);
        },
        [client],
    );

    const updateSettings = useCallback((settings: Settings) => {
        saveSettings(settings);
        dispatch({ type: "UPDATE_SETTINGS", settings });
    }, []);

    // Auto-connect on mount if settings are available
    useEffect(() => {
        const settings = loadSettings();
        if (settings.host && settings.username && settings.password) {
            connect(settings);
        }
        return () => {
            client.disconnect();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const value = useMemo<Neo4jContextValue>(
        () => ({
            status: state.status,
            settings: state.settings,
            error: state.error,
            connect,
            disconnect,
            runQuery,
            updateSettings,
        }),
        [state.status, state.settings, state.error, connect, disconnect, runQuery, updateSettings],
    );

    return <Neo4jContext.Provider value={value}>{children}</Neo4jContext.Provider>;
}

export function useNeo4j(): Neo4jContextValue {
    const context = useContext(Neo4jContext);
    if (!context) {
        throw new Error("useNeo4j must be used within a Neo4jProvider");
    }
    return context;
}
