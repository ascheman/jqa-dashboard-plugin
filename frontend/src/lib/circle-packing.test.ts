import { describe, it, expect } from "vitest";
import { buildHierarchy, getLeafNodes } from "./circle-packing";

describe("buildHierarchy", () => {
    it("builds a tree from flat FQN data", () => {
        const data = [
            { fqn: "com.example.Foo", commits: 10, complexity: 5, loc: 100 },
            { fqn: "com.example.Bar", commits: 3, complexity: 2, loc: 50 },
            { fqn: "org.other.Baz", commits: 1, complexity: 1, loc: 20 },
        ];

        const tree = buildHierarchy("MyProject", data);

        expect(tree.name).toBe("MyProject");
        expect(tree.children).toHaveLength(2); // com, org

        const com = tree.children.find((c) => c.shortName === "com")!;
        expect(com.children).toHaveLength(1); // example

        const example = com.children[0];
        expect(example.children).toHaveLength(2); // Foo, Bar

        const foo = example.children.find((c) => c.shortName === "Foo")!;
        expect(foo.commits).toBe(10);
        expect(foo.loc).toBe(100);
    });

    it("handles empty data", () => {
        const tree = buildHierarchy("Root", []);
        expect(tree.children).toHaveLength(0);
    });
});

describe("getLeafNodes", () => {
    it("returns only leaf nodes", () => {
        const data = [
            { fqn: "com.a.X", commits: 1, complexity: 1, loc: 10 },
            { fqn: "com.a.Y", commits: 2, complexity: 2, loc: 20 },
        ];

        const tree = buildHierarchy("Root", data);
        const leaves = getLeafNodes(tree);

        expect(leaves).toHaveLength(2);
        expect(leaves.map((l) => l.shortName).sort()).toEqual(["X", "Y"]);
    });
});
