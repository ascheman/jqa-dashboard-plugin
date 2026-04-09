// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/views/Dashboard/Header/Settings/Settings.js
// Changes: Functional component, useNeo4j hook, Shadcn UI, Tailwind

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useNeo4j, type Settings } from "@/contexts/neo4j-context";

export function SettingsPage() {
    const { settings, connect, status, error } = useNeo4j();
    const [form, setForm] = useState<Settings>(settings);
    const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
        null,
    );

    function handleChange(field: keyof Settings, value: string) {
        setForm((prev) => ({
            ...prev,
            [field]: field === "port" || field === "hotspotThreshold" ? Number(value) : value,
        }));
    }

    async function handleSave() {
        setFeedback(null);
        const ok = await connect(form);
        if (ok) {
            setFeedback({ type: "success", message: "Connection successful!" });
        } else {
            setFeedback({
                type: "error",
                message: error ?? "Could not connect to Neo4j.",
            });
        }
    }

    function handleReset() {
        const defaults: Settings = {
            host: import.meta.env.VITE_NEO4J_HOST ?? "localhost",
            port: Number(import.meta.env.VITE_NEO4J_PORT ?? 7687),
            username: import.meta.env.VITE_NEO4J_USERNAME ?? "neo4j",
            password: import.meta.env.VITE_NEO4J_PASSWORD ?? "neo4j",
            projectName: import.meta.env.VITE_PROJECT_NAME ?? "My project",
            hotspotThreshold: Number(import.meta.env.VITE_HOTSPOT_THRESHOLD ?? 70),
        };
        setForm(defaults);
        setFeedback(null);
    }

    return (
        <div className="mx-auto max-w-2xl space-y-6">
            <h1 className="text-2xl font-bold">Settings</h1>

            {feedback && (
                <div
                    className={`rounded-md p-3 text-sm ${
                        feedback.type === "success"
                            ? "bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-200"
                            : "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200"
                    }`}
                >
                    {feedback.message}
                </div>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>Database Connection</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="host">Host</Label>
                            <Input
                                id="host"
                                value={form.host}
                                onChange={(e) => handleChange("host", e.target.value)}
                                placeholder="localhost"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="port">Port</Label>
                            <Input
                                id="port"
                                type="number"
                                value={form.port}
                                onChange={(e) => handleChange("port", e.target.value)}
                                placeholder="7687"
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="username">Username</Label>
                            <Input
                                id="username"
                                value={form.username}
                                onChange={(e) => handleChange("username", e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                value={form.password}
                                onChange={(e) => handleChange("password", e.target.value)}
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Project</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="projectName">Project Name</Label>
                        <Input
                            id="projectName"
                            value={form.projectName}
                            onChange={(e) => handleChange("projectName", e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="hotspotThreshold">Hotspot Threshold (%)</Label>
                        <Input
                            id="hotspotThreshold"
                            type="number"
                            min={1}
                            max={100}
                            value={form.hotspotThreshold}
                            onChange={(e) => handleChange("hotspotThreshold", e.target.value)}
                        />
                        <p className="text-xs text-muted-foreground">
                            Types with commits &ge; threshold% of max commits are flagged as
                            hotspots.
                        </p>
                    </div>
                </CardContent>
            </Card>

            <div className="flex gap-3">
                <Button onClick={handleSave} disabled={status === "connecting"}>
                    {status === "connecting" ? "Connecting..." : "Save & Connect"}
                </Button>
                <Button variant="outline" onClick={handleReset}>
                    Reset to Defaults
                </Button>
            </div>
        </div>
    );
}
