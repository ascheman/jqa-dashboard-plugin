// Ported from: Expert mode feature across all legacy dashboard views
// Changes: Extracted into reusable component, React hooks, Shadcn UI

import { useState, useCallback } from "react";
import { Eye, EyeOff, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CypherEditor } from "./cypher-editor";

interface ExpertModeProps {
    /** Storage key for persisting custom queries */
    storageKey: string;
    /** The default/original Cypher query */
    originalQuery: string;
    /** Called when the user executes a (possibly modified) query */
    onExecute: (query: string) => void;
}

function loadQuery(storageKey: string, fallback: string): string {
    try {
        return localStorage.getItem(`expert_${storageKey}`) ?? fallback;
    } catch {
        return fallback;
    }
}

function saveQuery(storageKey: string, query: string): void {
    try {
        localStorage.setItem(`expert_${storageKey}`, query);
    } catch {
        // ignore storage errors
    }
}

function clearQuery(storageKey: string): void {
    try {
        localStorage.removeItem(`expert_${storageKey}`);
    } catch {
        // ignore
    }
}

export function ExpertModeToggle({ onClick, isOpen }: { onClick: () => void; isOpen: boolean }) {
    return (
        <Button variant="ghost" size="icon" onClick={onClick} title="Toggle expert mode">
            {isOpen ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </Button>
    );
}

export function ExpertModePanel({ storageKey, originalQuery, onExecute }: ExpertModeProps) {
    const [query, setQuery] = useState(() => loadQuery(storageKey, originalQuery));

    const handleSend = useCallback(() => {
        saveQuery(storageKey, query);
        onExecute(query);
    }, [storageKey, query, onExecute]);

    const handleReset = useCallback(() => {
        clearQuery(storageKey);
        setQuery(originalQuery);
        onExecute(originalQuery);
    }, [storageKey, originalQuery, onExecute]);

    return (
        <div className="space-y-3 rounded-md border bg-muted/30 p-4">
            <CypherEditor value={query} onChange={setQuery} minHeight="80px" />
            <div className="flex gap-2">
                <Button size="sm" onClick={handleSend}>
                    <Play className="mr-1 h-3 w-3" />
                    Send
                </Button>
                <Button size="sm" variant="outline" onClick={handleReset}>
                    <RotateCcw className="mr-1 h-3 w-3" />
                    Reset
                </Button>
            </div>
        </div>
    );
}

export function useExpertMode() {
    const [isOpen, setIsOpen] = useState(false);
    const toggle = useCallback(() => setIsOpen((prev) => !prev), []);
    return { isOpen, toggle };
}
