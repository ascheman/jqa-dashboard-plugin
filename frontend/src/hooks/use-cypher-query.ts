import { useState, useEffect, useCallback } from "react";
import { useNeo4j } from "@/contexts/neo4j-context";

interface QueryState<T> {
    data: T[] | null;
    loading: boolean;
    error: string | null;
}

export function useCypherQuery<T = Record<string, unknown>>(
    query: string,
    params?: Record<string, unknown>,
) {
    const { runQuery, status } = useNeo4j();
    const [state, setState] = useState<QueryState<T>>({
        data: null,
        loading: false,
        error: null,
    });

    const execute = useCallback(
        async (customQuery?: string) => {
            if (status !== "connected") return;
            setState({ data: null, loading: true, error: null });
            try {
                const results = await runQuery<T>(customQuery ?? query, params);
                setState({ data: results, loading: false, error: null });
            } catch (err) {
                setState({
                    data: null,
                    loading: false,
                    error: err instanceof Error ? err.message : "Query failed",
                });
            }
        },
        [runQuery, query, params, status],
    );

    useEffect(() => {
        if (status === "connected") {
            execute();
        }
    }, [status, execute]);

    return { ...state, refetch: execute };
}
