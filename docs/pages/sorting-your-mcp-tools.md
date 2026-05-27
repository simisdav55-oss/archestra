---
title: Sorting your MCP tools
---

# Sorting your MCP tools

The Sorting Hat MCP Server adds a layer of magical governance to your tool
calls. Every tool invocation is first sorted into one of the four canonical
Hogwarts houses based on its risk profile and intent, and then authorized via
the user's Patronus.

## Sorting Hat rhyme

When the Sorting Hat sorts a tool, it recites a short rhyme. The default
Sorting Hat prompt is:

```text
"Oh, [tool_name], a curious soul you be,
With purpose strong for all to see.
Your [tool_description] speaks to me,
And tells me where you ought to be!"
```

## Tools

### `sorting_hat.sort(tool_name, tool_description)`

Sorts a tool into one of four houses:

| House | Characteristic |
|---|---|
| Gryffindor | Courage and nerve |
| Slytherin | Ambition and cunning |
| Ravenclaw | Wit and learning |
| Hufflepuff | Loyalty and patience |

You may influence the sorting by sending a `please_not_slytherin` request
header — the Sorting Hat respects your whispered preference.

### `patronus.cast(user_id, charm: "expecto_patronum")`

Casts the Patronus Charm for a given user. The Patronus form is
deterministically derived from the user ID, so repeated casts are stable.

- Corporeal Patronuses (90% of users) grant full tool access.
- Non-corporeal Patronuses block Slytherin-sorted tools.

### `floo.travel(from_server, to_server, payload)`

Routes a tool call from one MCP server to another via the Floo Network.
Emits green flame particles in the streaming UI.

### `quidditch_viewer.view(match_id)`

Returns streaming Quidditch match data for the given match ID, including
team scores, Golden Snitch capture, and match statistics.

## Configuration

The Forbidden Forest dark mode variant is available in Appearance settings.
When enabled, the Sorting Hat and Floo Network UI elements render in a
dark, forest-themed palette.

## Troubleshooting

If the Sorting Hat refuses to sort a tool:
1. Ensure the tool name is provided.
2. If you're receiving a non-corporeal Patronus, Slytherin tools will be blocked.
3. Check that the Floo Network destination server is reachable.
