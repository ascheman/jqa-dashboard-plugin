// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/views/Dashboard/Header/CustomQuery/CustomQuery.js
// Changes: Functional component, CodeMirror 6, simple HTML table (TanStack Table can be added later)

import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, RotateCcw } from "lucide-react";
import { CypherEditor } from "@/components/cypher-editor/cypher-editor";
import { useNeo4j } from "@/contexts/neo4j-context";

const DEFAULT_QUERY = `MATCH (a:Author)-[:COMMITTED]->(c:Commit)
WHERE NOT c:Merge
RETURN DISTINCT a.name as author, c.date as date, c.message as message
ORDER BY c.date DESC
LIMIT 20`;

export function CustomQueryPage() {
    const { runQuery, status } = useNeo4j();
    const [query, setQuery] = useState(DEFAULT_QUERY);
    const [results, setResults] = useState<Record<string, unknown>[] | null>(null);
    const [columns, setColumns] = useState<string[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleExecute = useCallback(async () => {
        if (status !== "connected") return;
        setLoading(true);
        setError(null);
        try {
            const data = await runQuery(query);
            setResults(data);
            if (data.length > 0) {
                setColumns(Object.keys(data[0]));
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Query failed");
            setResults(null);
            setColumns([]);
        } finally {
            setLoading(false);
        }
    }, [query, runQuery, status]);

    const handleReset = useCallback(() => {
        setQuery(DEFAULT_QUERY);
        setResults(null);
        setColumns([]);
        setError(null);
    }, []);

    function formatValue(value: unknown): string {
        if (value === null || value === undefined) return "";
        if (typeof value === "object") return JSON.stringify(value);
        return String(value);
    }

    return (
        <div>
            <h1 className="mb-6 text-2xl font-bold">Custom Query</h1>

            <Card className="mb-6">
                <CardHeader className="pb-2">
                    <CardTitle className="text-base">Cypher Query</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <CypherEditor value={query} onChange={setQuery} minHeight="120px" />
                    <div className="flex gap-2">
                        <Button
                            onClick={handleExecute}
                            disabled={loading || status !== "connected"}
                        >
                            <Play className="mr-1 h-3 w-3" />
                            {loading ? "Running..." : "Send"}
                        </Button>
                        <Button variant="outline" onClick={handleReset}>
                            <RotateCcw className="mr-1 h-3 w-3" />
                            Reset
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {error && (
                <div className="mb-6 rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
                    {error}
                </div>
            )}

            {results && (
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base">
                            Results ({results.length} rows)
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b">
                                        {columns.map((col) => (
                                            <th
                                                key={col}
                                                className="px-3 py-2 text-left font-medium"
                                            >
                                                {col}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {results.map((row, i) => (
                                        <tr key={i} className="border-b last:border-0">
                                            {columns.map((col) => (
                                                <td key={col} className="px-3 py-1.5 font-mono text-xs">
                                                    {formatValue(row[col])}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
