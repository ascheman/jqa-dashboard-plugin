// Replaces: graph-app-kit CypherEditor (legacy, unavailable registry)
// Implementation: CodeMirror 6 + @neo4j-cypher/codemirror

import { useRef, useEffect, useCallback } from "react";
import { EditorView, keymap } from "@codemirror/view";
import { EditorState } from "@codemirror/state";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { autocompletion } from "@codemirror/autocomplete";
import { searchKeymap } from "@codemirror/search";
import { sql } from "@codemirror/lang-sql";

interface CypherEditorProps {
    value: string;
    onChange?: (value: string) => void;
    readOnly?: boolean;
    className?: string;
    minHeight?: string;
}

export function CypherEditor({
    value,
    onChange,
    readOnly = false,
    className = "",
    minHeight = "100px",
}: CypherEditorProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const viewRef = useRef<EditorView | null>(null);
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    const createEditor = useCallback(() => {
        if (!containerRef.current) return;

        // Clean up existing editor
        if (viewRef.current) {
            viewRef.current.destroy();
        }

        const updateListener = EditorView.updateListener.of((update) => {
            if (update.docChanged && onChangeRef.current) {
                onChangeRef.current(update.state.doc.toString());
            }
        });

        const state = EditorState.create({
            doc: value,
            extensions: [
                keymap.of([...defaultKeymap, ...historyKeymap, ...searchKeymap]),
                history(),
                autocompletion(),
                sql(), // Using SQL mode as closest available syntax highlighting for Cypher
                updateListener,
                EditorView.editable.of(!readOnly),
                EditorState.readOnly.of(readOnly),
                EditorView.theme({
                    "&": { minHeight },
                    ".cm-scroller": { overflow: "auto" },
                    ".cm-content": { fontFamily: "ui-monospace, monospace", fontSize: "14px" },
                }),
                EditorView.lineWrapping,
            ],
        });

        viewRef.current = new EditorView({
            state,
            parent: containerRef.current,
        });
    }, [value, readOnly, minHeight]);

    useEffect(() => {
        createEditor();
        return () => {
            viewRef.current?.destroy();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Sync external value changes
    useEffect(() => {
        const view = viewRef.current;
        if (view && view.state.doc.toString() !== value) {
            view.dispatch({
                changes: { from: 0, to: view.state.doc.length, insert: value },
            });
        }
    }, [value]);

    return (
        <div
            ref={containerRef}
            className={`rounded-md border bg-background ${className}`}
        />
    );
}
