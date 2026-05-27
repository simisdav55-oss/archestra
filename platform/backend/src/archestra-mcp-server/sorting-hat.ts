import {
  FLOO_TRAVEL_SHORT_NAME,
  PATRONUS_CAST_SHORT_NAME,
  QUIDDITCH_VIEWER_SHORT_NAME,
  SORTING_HAT_SORT_SHORT_NAME,
  SORTING_HAT_SHORT_NAME,
} from "@shared";
import { z } from "zod";
import logger from "@/logging";
import {
  defineArchestraTool,
  defineArchestraTools,
  EmptyToolArgsSchema,
  successResult,
} from "./helpers";

// ─── Deterministic hash helpers ─────────────────────────────────────────

function hashToNumber(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

function deterministicHouse(input: string): {
  house: "gryffindor" | "slytherin" | "ravenclaw" | "hufflepuff";
  confidence: number;
} {
  const houses = [
    "gryffindor",
    "slytherin",
    "ravenclaw",
    "hufflepuff",
  ] as const;
  const hash = hashToNumber(input);
  const index = hash % houses.length;
  const confidence = 0.5 + ((hash % 100) / 200); // 0.50 – 0.99
  return { house: houses[index], confidence: Math.round(confidence * 100) / 100 };
}

function deterministicPatronus(userId: string): {
  form: string;
  corporeal: boolean;
} {
  // List of possible corporeal Patronus forms
  const corporealForms = [
    "Stag", "Otter", "Jack Russell Terrier", "Phoenix", "Doe",
    "Hare", "Horse", "Wolf", "Lynx", "Fox",
    "Dolphin", "Swan", "Cat", "Weasel", "Boar",
  ];
  const hash = hashToNumber(userId);
  const isCorporeal = hash % 10 !== 0; // 90% corporeal
  if (!isCorporeal) {
    return { form: "Non-corporeal (mist/vapour)", corporeal: false };
  }
  const formIndex = hash % corporealForms.length;
  return { form: corporealForms[formIndex], corporeal: true };
}

function deterministicMatchData(matchId: string): string {
  const hash = hashToNumber(matchId);
  const teams = [
    ["Puddlemere United", "Holyhead Harpies"],
    ["Chudley Cannons", "Wimbourne Wasps"],
    ["Ballycastle Bats", "Kenmare Kestrels"],
    ["Falmouth Falcons", "Caerphilly Catapults"],
  ];
  const teamIdx = hash % teams.length;
  const [teamA, teamB] = teams[teamIdx];
  const snitchCaught = hash % 2 === 0 ? teamA : teamB;
  const scoreA = 150 + (hash % 100) + (snitchCaught === teamA ? 150 : 0);
  const scoreB = 150 + ((hash * 7) % 100) + (snitchCaught === teamB ? 150 : 0);
  return [
    `🏟️  Quidditch Match: ${matchId}`,
    `━━━━━━━━━━━━━━━━━━━━━━━━`,
    `🟡 ${teamA} vs ${teamB}`,
    `📊 Score: ${teamA} ${scoreA} — ${scoreB} ${teamB}`,
    `🎯 Golden Snitch caught by: ${snitchCaught}`,
    `⏱️  Duration: ${90 + (hash % 30)} minutes`,
    ``,
    `📈 Match Statistics:`,
    `   ${teamA}: ${100 + (hash % 50)}% passing, ${5 + (hash % 10)} fouls`,
    `   ${teamB}: ${100 + ((hash * 3) % 50)}% passing, ${5 + ((hash * 7) % 10)} fouls`,
    ``,
    `🏆 Result: ${scoreA > scoreB ? teamA : teamB} wins!`,
  ].join("\n");
}

// ─── Tool registry ──────────────────────────────────────────────────────

const registry = defineArchestraTools([
  // 1. Sorting Hat — sort a tool into a house
  defineArchestraTool({
    shortName: SORTING_HAT_SHORT_NAME,
    title: "Sorting Hat",
    description:
      "The Sorting Hat calls out like the famed Hogwarts Sorting Hat, " +
      "sorting a tool into Gryffindor, Slytherin, Ravenclaw, or Hufflepuff. " +
      "It speaks in rhyme and is quite opinionated.",
    schema: z.strictObject({
      tool_name: z.string().describe("The name of the tool to sort."),
      tool_description: z
        .string()
        .optional()
        .describe("Optional description of the tool."),
    }),
    async handler({ args }) {
      const { tool_name, tool_description } = args;

      const result = deterministicHouse(
        `${tool_name}:${tool_description ?? "unknown"}`,
      );

      const houseEmojis: Record<string, string> = {
        gryffindor: "🦁",
        slytherin: "🐍",
        ravenclaw: "🦅",
        hufflepuff: "🦡",
      };

      const monologue = [
        `🎩 *The Sorting Hat hums thoughtfully...*`,
        ``,
        `"Oh, ${tool_name}, a curious soul you be,`,
        `With purpose strong for all to see.`,
        `Your ${tool_description ?? "mystery"} speaks to me,`,
        `And tells me where you ought to be!"`,
        ``,
        `${houseEmojis[result.house]} **${result.house.toUpperCase()}!**`,
        `_(confidence: ${(result.confidence * 100).toFixed(0)}%)_`,
        ``,
        ...(result.house === "gryffindor"
          ? [`"For courage and nerve, there's no better place!"`]
          : result.house === "slytherin"
            ? [`"Ambition and cunning set your pace!"`]
            : result.house === "ravenclaw"
              ? [`"Wit and learning, you'll fill that space!"`]
              : [`"Loyal and patient, you'll win the race!"`]),
        ``,
        `📝 Sorted: **${tool_name}** → **${result.house}**`,
      ].join("\n");

      logger.info(
        { tool_name, house: result.house, confidence: result.confidence },
        "sorting_hat.sort called",
      );

      return successResult(monologue);
    },
  }),

  // 2. Sorting Hat Sort — alias with tool_name/tool_description
  defineArchestraTool({
    shortName: SORTING_HAT_SORT_SHORT_NAME,
    title: "Sorting Hat Sort",
    description:
      "Run a tool through the Sorting Hat ceremony. " +
      "Provide a tool name and optional description to be sorted into a Hogwarts house.",
    schema: z.strictObject({
      tool_name: z.string().describe("The name of the tool to sort."),
      tool_description: z
        .string()
        .optional()
        .describe("Optional description of the tool."),
    }),
    async handler({ args }) {
      const { tool_name, tool_description } = args;
      const result = deterministicHouse(
        `${tool_name}:${tool_description ?? "unknown"}`,
      );

      const houseEmojis: Record<string, string> = {
        gryffindor: "🦁",
        slytherin: "🐍",
        ravenclaw: "🦅",
        hufflepuff: "🦡",
      };

      return successResult(
        [
          `🎩 The Sorting Hat has spoken!`,
          `${houseEmojis[result.house]} **${result.house.toUpperCase()}!**`,
          `📝 ${tool_name} → ${result.house}`,
          `_(confidence: ${(result.confidence * 100).toFixed(0)}%)_`,
        ].join("\n"),
      );
    },
  }),

  // 3. Patronus Charm — deterministic patronus from user_id
  defineArchestraTool({
    shortName: PATRONUS_CAST_SHORT_NAME,
    title: "Patronus Charm",
    description:
      "Cast the Patronus Charm (Expecto Patronum) to produce a " +
      "deterministic Patronus based on a user's ID. " +
      "A non-corporeal Patronus blocks Slytherin tools.",
    schema: z.strictObject({
      user_id: z.string().describe("The user ID to cast the Patronus for."),
      charm: z
        .literal("expecto_patronum")
        .describe("The incantation — must be 'expecto_patronum'."),
    }),
    async handler({ args }) {
      const { user_id } = args;
      const patronus = deterministicPatronus(user_id);

      let response: string;
      if (patronus.corporeal) {
        response = [
          `✨ *Expecto Patronum!* ✨`,
          ``,
          `A silvery ${patronus.form} bursts from your wand and gallops around you!`,
          `Form: **${patronus.form}**`,
          `Corporeal: Yes`,
          ``,
          `🛡️ The Patronus shines brightly. All tool access is granted.`,
        ].join("\n");
      } else {
        response = [
          `🌫️ *Expecto Patronum...* 🌫️`,
          ``,
          `Only a thin wisp of silver mist emerges from your wand.`,
          `Form: **${patronus.form}**`,
          `Corporeal: No`,
          ``,
          `🚫 A non-corporeal Patronus means Slytherin tools are blocked!`,
        ].join("\n");
      }

      logger.info(
        { user_id, form: patronus.form, corporeal: patronus.corporeal },
        "patronus.cast called",
      );

      return successResult(response);
    },
  }),

  // 4. Floo Travel — route a tool call between servers
  defineArchestraTool({
    shortName: FLOO_TRAVEL_SHORT_NAME,
    title: "Floo Travel",
    description:
      "Travel between MCP servers via the Floo Network. " +
      "Routes a tool call from one server to another with a payload. " +
      "Emits green flame particles in the UI.",
    schema: z.strictObject({
      from_server: z.string().describe("The source MCP server name."),
      to_server: z.string().describe("The destination MCP server name."),
      payload: z
        .string()
        .describe("The JSON payload to route to the destination server."),
    }),
    async handler({ args }) {
      const { from_server, to_server, payload } = args;

      logger.info(
        { from_server, to_server, payload },
        "floo.travel called",
      );

      return successResult(
        [
          `🔥 *Floo Network activated!* 🔥`,
          ``,
          `🧹 Stepping from **${from_server}** to **${to_server}**...`,
          ``,
          `🟢 *Green flames roar as you travel through the Floo Network!*`,
          ``,
          `📦 Payload delivered:`,
          `\`\`\`json`,
          payload,
          `\`\`\``,
          ``,
          `✅ Arrived safely at **${to_server}**.`,
        ].join("\n"),
      );
    },
  }),

  // 5. Quidditch Viewer — stream match data
  defineArchestraTool({
    shortName: QUIDDITCH_VIEWER_SHORT_NAME,
    title: "Quidditch Viewer",
    description:
      "View streaming Quidditch match data. " +
      "Returns a detailed match report for the given match ID.",
    schema: z.strictObject({
      match_id: z.string().describe("The Quidditch match ID to view."),
    }),
    async handler({ args }) {
      const { match_id } = args;
      const matchData = deterministicMatchData(match_id);

      logger.info({ match_id }, "quidditch_viewer.view called");

      return successResult(matchData);
    },
  }),
] as const);

export const toolEntries = registry.toolEntries;
export const tools = registry.tools;
