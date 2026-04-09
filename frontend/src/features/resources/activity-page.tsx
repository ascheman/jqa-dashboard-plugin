// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/views/Dashboard/ResourceManagement/Activity/Activity.js
// Changes: Functional component, Nivo latest, date-fns for date handling, TanStack later

import { useState, useMemo } from "react";
import { ResponsiveBar } from "@nivo/bar";
import { ResponsiveCalendar } from "@nivo/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCypherQuery } from "@/hooks/use-cypher-query";
import {
    COMMITS_PER_AUTHOR_QUERY,
    FILES_PER_AUTHOR_QUERY,
    COMMITS_TIMESCALE_QUERY,
    LATEST_COMMITS_QUERY,
    type CommitsPerAuthor,
    type FilesPerAuthor,
    type CommitTimescale,
    type LatestCommit,
} from "@/api/queries/activity";

function pad(n: number): string {
    return n.toString().padStart(2, "0");
}

export function ActivityPage() {
    const [startDate, setStartDate] = useState("2000-01-01");
    const [endDate, setEndDate] = useState("2099-12-31");

    const dateParams = useMemo(
        () => ({ startDate, endDate }),
        [startDate, endDate],
    );

    const commits = useCypherQuery<CommitsPerAuthor>(COMMITS_PER_AUTHOR_QUERY, dateParams);
    const files = useCypherQuery<FilesPerAuthor>(FILES_PER_AUTHOR_QUERY, dateParams);
    const timescale = useCypherQuery<CommitTimescale>(COMMITS_TIMESCALE_QUERY);
    const latest = useCypherQuery<LatestCommit>(LATEST_COMMITS_QUERY, dateParams);

    const commitsBarData = (commits.data ?? []).slice(0, 20).map((d) => ({
        author: d.author,
        commits: d.commits,
    }));

    const filesBarData = (files.data ?? []).slice(0, 20).map((d) => ({
        author: d.author,
        files: d.files,
    }));

    const calendarData = (timescale.data ?? []).map((d) => ({
        day: `${d.year}-${pad(d.month)}-${pad(d.day)}`,
        value: d.commits,
    }));

    const calendarFrom = calendarData.length > 0 ? calendarData[0].day : "2020-01-01";
    const calendarTo = calendarData.length > 0 ? calendarData[calendarData.length - 1].day : "2020-12-31";

    return (
        <div>
            <h1 className="mb-4 text-2xl font-bold">Activity</h1>

            <div className="mb-6 flex items-end gap-4">
                <div className="space-y-1">
                    <Label htmlFor="startDate">From</Label>
                    <Input
                        id="startDate"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                </div>
                <div className="space-y-1">
                    <Label htmlFor="endDate">To</Label>
                    <Input
                        id="endDate"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                    />
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base">Commits per Author</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {commitsBarData.length > 0 ? (
                            <div className="h-[400px]">
                                <ResponsiveBar
                                    data={commitsBarData}
                                    keys={["commits"]}
                                    indexBy="author"
                                    layout="horizontal"
                                    margin={{ top: 10, right: 30, bottom: 50, left: 120 }}
                                    padding={0.3}
                                    labelTextColor="var(--color-primary-foreground)"
                                />
                            </div>
                        ) : (
                            <p className="py-4 text-center text-muted-foreground">No data.</p>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base">Files per Author</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {filesBarData.length > 0 ? (
                            <div className="h-[400px]">
                                <ResponsiveBar
                                    data={filesBarData}
                                    keys={["files"]}
                                    indexBy="author"
                                    layout="horizontal"
                                    margin={{ top: 10, right: 30, bottom: 50, left: 120 }}
                                    padding={0.3}
                                    labelTextColor="var(--color-primary-foreground)"
                                />
                            </div>
                        ) : (
                            <p className="py-4 text-center text-muted-foreground">No data.</p>
                        )}
                    </CardContent>
                </Card>

                <Card className="lg:col-span-2">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base">Commits over Time</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {calendarData.length > 0 ? (
                            <div className="h-[200px]">
                                <ResponsiveCalendar
                                    data={calendarData}
                                    from={calendarFrom}
                                    to={calendarTo}
                                    emptyColor="#eeeeee"
                                    colors={["#61cdbb", "#97e3d5", "#e8c1a0", "#f47560"]}
                                    margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
                                    yearSpacing={40}
                                    dayBorderWidth={2}
                                    dayBorderColor="#ffffff"
                                />
                            </div>
                        ) : (
                            <p className="py-4 text-center text-muted-foreground">No data.</p>
                        )}
                    </CardContent>
                </Card>

                <Card className="lg:col-span-2">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base">Latest Commits</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {(latest.data ?? []).length > 0 ? (
                            <div className="overflow-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="px-2 py-1 text-left font-medium">Author</th>
                                            <th className="px-2 py-1 text-left font-medium">Date</th>
                                            <th className="px-2 py-1 text-left font-medium">Message</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {(latest.data ?? []).map((commit, i) => (
                                            <tr key={i} className="border-b last:border-0">
                                                <td className="px-2 py-1">{commit.author}</td>
                                                <td className="px-2 py-1 font-mono text-xs">
                                                    {commit.date}
                                                </td>
                                                <td className="px-2 py-1">{commit.message}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="py-4 text-center text-muted-foreground">No data.</p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
