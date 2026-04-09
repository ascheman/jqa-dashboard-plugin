import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { ExpertModeToggle, ExpertModePanel, useExpertMode } from "./expert-mode";

// Mock CypherEditor since CodeMirror doesn't work well in jsdom
vi.mock("./cypher-editor", () => ({
    CypherEditor: ({
        value,
        onChange,
    }: {
        value: string;
        onChange?: (v: string) => void;
    }) => (
        <textarea
            data-testid="cypher-editor"
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
        />
    ),
}));

// Mock localStorage
const store: Record<string, string> = {};
const localStorageMock = {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
        store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
        delete store[key];
    }),
    clear: vi.fn(),
    length: 0,
    key: vi.fn(() => null),
};
Object.defineProperty(globalThis, "localStorage", { value: localStorageMock, writable: true });

function UseExpertModeTest() {
    const { isOpen, toggle } = useExpertMode();
    return (
        <div>
            <span data-testid="state">{isOpen ? "open" : "closed"}</span>
            <button onClick={toggle}>Toggle</button>
        </div>
    );
}

describe("ExpertModeToggle", () => {
    it("renders toggle button", () => {
        const onClick = vi.fn();
        render(<ExpertModeToggle onClick={onClick} isOpen={false} />);
        const button = screen.getByTitle("Toggle expert mode");
        expect(button).toBeInTheDocument();
    });

    it("calls onClick when clicked", async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();
        render(<ExpertModeToggle onClick={onClick} isOpen={false} />);
        await user.click(screen.getByTitle("Toggle expert mode"));
        expect(onClick).toHaveBeenCalledOnce();
    });
});

describe("ExpertModePanel", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        for (const key of Object.keys(store)) {
            delete store[key];
        }
    });

    it("renders with original query", () => {
        const onExecute = vi.fn();
        render(
            <ExpertModePanel
                storageKey="test"
                originalQuery="MATCH (n) RETURN n"
                onExecute={onExecute}
            />,
        );
        expect(screen.getByTestId("cypher-editor")).toHaveValue("MATCH (n) RETURN n");
    });

    it("executes query on Send", async () => {
        const user = userEvent.setup();
        const onExecute = vi.fn();
        render(
            <ExpertModePanel
                storageKey="test"
                originalQuery="MATCH (n) RETURN n"
                onExecute={onExecute}
            />,
        );
        await user.click(screen.getByText("Send"));
        expect(onExecute).toHaveBeenCalledWith("MATCH (n) RETURN n");
    });

    it("resets to original query on Reset", async () => {
        const user = userEvent.setup();
        const onExecute = vi.fn();
        store["expert_test"] = "CUSTOM QUERY";
        render(
            <ExpertModePanel
                storageKey="test"
                originalQuery="MATCH (n) RETURN n"
                onExecute={onExecute}
            />,
        );

        await user.click(screen.getByText("Reset"));
        expect(onExecute).toHaveBeenCalledWith("MATCH (n) RETURN n");
        expect(screen.getByTestId("cypher-editor")).toHaveValue("MATCH (n) RETURN n");
    });

    it("saves custom query to localStorage on Send", async () => {
        const user = userEvent.setup();
        const onExecute = vi.fn();
        render(
            <ExpertModePanel
                storageKey="test"
                originalQuery="MATCH (n) RETURN n"
                onExecute={onExecute}
            />,
        );

        const editor = screen.getByTestId("cypher-editor");
        await user.clear(editor);
        await user.type(editor, "RETURN 42");
        await user.click(screen.getByText("Send"));

        expect(localStorageMock.setItem).toHaveBeenCalledWith("expert_test", "RETURN 42");
        expect(onExecute).toHaveBeenCalledWith("RETURN 42");
    });
});

describe("useExpertMode", () => {
    it("toggles open state", async () => {
        const user = userEvent.setup();
        render(<UseExpertModeTest />);

        expect(screen.getByTestId("state").textContent).toBe("closed");
        await user.click(screen.getByText("Toggle"));
        expect(screen.getByTestId("state").textContent).toBe("open");
        await user.click(screen.getByText("Toggle"));
        expect(screen.getByTestId("state").textContent).toBe("closed");
    });
});
