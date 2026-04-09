import { describe, it, expect } from "vitest";
import { buildChordMatrix } from "./dependencies";

describe("buildChordMatrix", () => {
    it("builds a matrix from dependency data", () => {
        const data = [
            { dependent: "com.a", dependency: "com.b", dependencies: 5 },
            { dependent: "com.b", dependency: "com.a", dependencies: 3 },
            { dependent: "com.a", dependency: "com.c", dependencies: 2 },
        ];

        const { matrix, keys } = buildChordMatrix(data);

        expect(keys).toEqual(["com.a", "com.b", "com.c"]);
        expect(matrix[0][1]).toBe(5); // a → b
        expect(matrix[1][0]).toBe(3); // b → a
        expect(matrix[0][2]).toBe(2); // a → c
        expect(matrix[2][0]).toBe(0); // c → a (none)
    });

    it("handles empty data", () => {
        const { matrix, keys } = buildChordMatrix([]);
        expect(keys).toEqual([]);
        expect(matrix).toEqual([]);
    });
});
