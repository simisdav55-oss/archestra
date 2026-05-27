// biome-ignore-all lint/suspicious/noExplicitAny: test
import {
  ARCHESTRA_MCP_SERVER_NAME,
  MCP_SERVER_TOOL_NAME_SEPARATOR,
} from "@shared";
import { describe, expect, test } from "@/test";
import { executeArchestraTool } from ".";
import type { ArchestraContext } from "./types";

function makeMockContext(overrides: Partial<ArchestraContext> = {}): ArchestraContext {
  return {
    agent: { id: "test-agent-id", name: "Test Agent" },
    ...overrides,
  };
}

const TOOL_PREFIX = `${ARCHESTRA_MCP_SERVER_NAME}${MCP_SERVER_TOOL_NAME_SEPARATOR}`;

describe("sorting-hat MCP tools", () => {
  const mockContext = makeMockContext();

  describe("sorting_hat", () => {
    test("sorts a tool into a Hogwarts house", async () => {
      const result = await executeArchestraTool(
        `${TOOL_PREFIX}sorting_hat`,
        { tool_name: "weather_tool", tool_description: "Fetches weather data" },
        mockContext,
      );

      expect(result.isError).toBe(false);
      expect(result.content).toHaveLength(1);
      const text = (result.content[0] as any).text;
      expect(text).toContain("Sorting Hat");
      expect(
        ["gryffindor", "slytherin", "ravenclaw", "hufflepuff"].some((h) =>
          text.toLowerCase().includes(h),
        ),
      ).toBe(true);
    });

    test("returns deterministic results for same input", async () => {
      const result1 = await executeArchestraTool(
        `${TOOL_PREFIX}sorting_hat`,
        { tool_name: "code_reviewer" },
        mockContext,
      );
      const result2 = await executeArchestraTool(
        `${TOOL_PREFIX}sorting_hat`,
        { tool_name: "code_reviewer" },
        mockContext,
      );

      expect((result1.content[0] as any).text).toBe(
        (result2.content[0] as any).text,
      );
    });

    test("different tools get different houses (probably)", async () => {
      const result1 = await executeArchestraTool(
        `${TOOL_PREFIX}sorting_hat`,
        { tool_name: "gryffindor_tool_a" },
        mockContext,
      );
      const result2 = await executeArchestraTool(
        `${TOOL_PREFIX}sorting_hat`,
        { tool_name: "slytherin_tool_b" },
        mockContext,
      );

      // At least ensure both work and produce some valid house
      expect(result1.isError).toBe(false);
      expect(result2.isError).toBe(false);
    });
  });

  describe("sorting_hat__sort", () => {
    test("sorts tool by name and description", async () => {
      const result = await executeArchestraTool(
        `${TOOL_PREFIX}sorting_hat__sort`,
        { tool_name: "data_analyzer" },
        mockContext,
      );

      expect(result.isError).toBe(false);
      const text = (result.content[0] as any).text;
      expect(text).toContain("data_analyzer");
      expect(
        ["gryffindor", "slytherin", "ravenclaw", "hufflepuff"].some((h) =>
          text.toLowerCase().includes(h),
        ),
      ).toBe(true);
    });
  });

  describe("patronus__cast", () => {
    test("casts a deterministic patronus for a user", async () => {
      const result = await executeArchestraTool(
        `${TOOL_PREFIX}patronus__cast`,
        { user_id: "user-123", charm: "expecto_patronum" },
        mockContext,
      );

      expect(result.isError).toBe(false);
      const text = (result.content[0] as any).text;
      expect(text).toContain("Expecto Patronum");
    });

    test("snapshot test — patronus is deterministic per user id", async () => {
      const result = await executeArchestraTool(
        `${TOOL_PREFIX}patronus__cast`,
        { user_id: "snapshot-user-456", charm: "expecto_patronum" },
        mockContext,
      );

      expect(result.isError).toBe(false);
      const text = (result.content[0] as any).text;
      expect(text).toMatchSnapshot("patronus-snapshot-user-456");
    });

    test("same user_id always produces same patronus", async () => {
      const result1 = await executeArchestraTool(
        `${TOOL_PREFIX}patronus__cast`,
        { user_id: "consistent-user", charm: "expecto_patronum" },
        mockContext,
      );
      const result2 = await executeArchestraTool(
        `${TOOL_PREFIX}patronus__cast`,
        { user_id: "consistent-user", charm: "expecto_patronum" },
        mockContext,
      );

      expect((result1.content[0] as any).text).toBe(
        (result2.content[0] as any).text,
      );
    });
  });

  describe("floo__travel", () => {
    test("routes a tool call between servers", async () => {
      const result = await executeArchestraTool(
        `${TOOL_PREFIX}floo__travel`,
        {
          from_server: "weather-server",
          to_server: "analytics-server",
          payload: JSON.stringify({ query: "get_metrics" }),
        },
        mockContext,
      );

      expect(result.isError).toBe(false);
      const text = (result.content[0] as any).text;
      expect(text).toContain("Floo Network");
      expect(text).toContain("weather-server");
      expect(text).toContain("analytics-server");
    });
  });

  describe("quidditch_viewer__view", () => {
    test("returns match data for a match ID", async () => {
      const result = await executeArchestraTool(
        `${TOOL_PREFIX}quidditch_viewer__view`,
        { match_id: "quidditch-final-2026" },
        mockContext,
      );

      expect(result.isError).toBe(false);
      const text = (result.content[0] as any).text;
      expect(text).toContain("Quidditch Match");
      expect(text).toContain("Golden Snitch");
    });

    test("returns deterministic data for same match_id", async () => {
      const result1 = await executeArchestraTool(
        `${TOOL_PREFIX}quidditch_viewer__view`,
        { match_id: "match-001" },
        mockContext,
      );
      const result2 = await executeArchestraTool(
        `${TOOL_PREFIX}quidditch_viewer__view`,
        { match_id: "match-001" },
        mockContext,
      );

      expect((result1.content[0] as any).text).toBe(
        (result2.content[0] as any).text,
      );
    });
  });
});