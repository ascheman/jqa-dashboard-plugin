import { describe, it, expect } from "vitest";
import { groupByCategory, type PmdViolation } from "./pmd";

const makeViolation = (ruleSet: string, priority: number): PmdViolation => ({
    fileFqn: "com.example.Foo",
    package: "com.example",
    className: "Foo",
    method: "bar",
    beginLine: 1,
    endLine: 5,
    beginColumn: 1,
    endColumn: 10,
    message: "Test violation",
    ruleSet,
    priority,
    externalInfoUrl: "",
});

describe("groupByCategory", () => {
    it("groups violations by ruleSet", () => {
        const violations = [
            makeViolation("Design", 2),
            makeViolation("Design", 1),
            makeViolation("Code Style", 3),
        ];

        const grouped = groupByCategory(violations);

        expect(Object.keys(grouped)).toHaveLength(2);
        expect(grouped["Design"]).toHaveLength(2);
        expect(grouped["Code Style"]).toHaveLength(1);
    });

    it("sorts by priority within groups", () => {
        const violations = [
            makeViolation("Design", 3),
            makeViolation("Design", 1),
            makeViolation("Design", 2),
        ];

        const grouped = groupByCategory(violations);
        expect(grouped["Design"].map((v) => v.priority)).toEqual([1, 2, 3]);
    });

    it("handles empty array", () => {
        const grouped = groupByCategory([]);
        expect(Object.keys(grouped)).toHaveLength(0);
    });
});
