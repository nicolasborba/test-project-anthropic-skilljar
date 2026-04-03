import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolCallBadge } from "../ToolCallBadge";

afterEach(() => {
  cleanup();
});

// --- str_replace_editor ---

test("shows 'Creating' label for str_replace_editor create command", () => {
  render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "1",
        toolName: "str_replace_editor",
        args: { command: "create", path: "/components/Button.tsx" },
        state: "result",
        result: "Success",
      }}
    />
  );
  expect(screen.getByText("Creating Button.tsx")).toBeDefined();
});

test("shows 'Editing' label for str_replace_editor str_replace command", () => {
  render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "2",
        toolName: "str_replace_editor",
        args: { command: "str_replace", path: "/App.tsx" },
        state: "result",
        result: "Success",
      }}
    />
  );
  expect(screen.getByText("Editing App.tsx")).toBeDefined();
});

test("shows 'Editing' label for str_replace_editor insert command", () => {
  render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "3",
        toolName: "str_replace_editor",
        args: { command: "insert", path: "/App.tsx" },
        state: "result",
        result: "Success",
      }}
    />
  );
  expect(screen.getByText("Editing App.tsx")).toBeDefined();
});

test("shows 'Reading' label for str_replace_editor view command", () => {
  render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "4",
        toolName: "str_replace_editor",
        args: { command: "view", path: "/utils/helpers.ts" },
        state: "result",
        result: "file contents",
      }}
    />
  );
  expect(screen.getByText("Reading helpers.ts")).toBeDefined();
});

test("shows 'Undoing edit' label for str_replace_editor undo_edit command", () => {
  render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "5",
        toolName: "str_replace_editor",
        args: { command: "undo_edit", path: "/App.tsx" },
        state: "call",
      }}
    />
  );
  expect(screen.getByText("Undoing edit in App.tsx")).toBeDefined();
});

// --- file_manager ---

test("shows 'Renaming' label with old and new filename for file_manager rename", () => {
  render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "6",
        toolName: "file_manager",
        args: { command: "rename", path: "/OldName.tsx", new_path: "/NewName.tsx" },
        state: "result",
        result: { success: true },
      }}
    />
  );
  expect(screen.getByText("Renaming OldName.tsx → NewName.tsx")).toBeDefined();
});

test("shows 'Deleting' label for file_manager delete command", () => {
  render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "7",
        toolName: "file_manager",
        args: { command: "delete", path: "/components/Unused.tsx" },
        state: "result",
        result: { success: true },
      }}
    />
  );
  expect(screen.getByText("Deleting Unused.tsx")).toBeDefined();
});

// --- fallback ---

test("falls back to raw tool name when path is missing", () => {
  render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "8",
        toolName: "str_replace_editor",
        args: {},
        state: "result",
        result: "Success",
      }}
    />
  );
  expect(screen.getByText("str_replace_editor")).toBeDefined();
});

test("falls back to raw tool name for unknown tool", () => {
  render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "9",
        toolName: "unknown_tool",
        args: {},
        state: "result",
        result: "done",
      }}
    />
  );
  expect(screen.getByText("unknown_tool")).toBeDefined();
});

// --- state indicators ---

test("shows green dot when tool call is complete", () => {
  const { container } = render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "10",
        toolName: "str_replace_editor",
        args: { command: "create", path: "/Button.tsx" },
        state: "result",
        result: "Success",
      }}
    />
  );
  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
});

test("shows spinner when tool call is in progress", () => {
  const { container } = render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "11",
        toolName: "str_replace_editor",
        args: { command: "create", path: "/Button.tsx" },
        state: "call",
      }}
    />
  );
  expect(container.querySelector(".animate-spin")).toBeDefined();
});
