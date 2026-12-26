import { expect, test } from "vitest";
import { splitText } from "./ai";

test("short text stays in one part", () => {
  expect(splitText("hello")).toEqual(["hello"]);
});

test("long text is split into parts the model can read", () => {
  const parts = splitText("word\n".repeat(5000));
  expect(parts.length).toBeGreaterThan(1);
  expect(parts.every((part) => part.length <= 8000)).toBe(true);
});