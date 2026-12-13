# Story JSON format

The default narrative lives in `source/story.json`.

Top-level fields:

- `schemaVersion`: currently `1`.
- `title`, `intro`: story title and introduction.
- `currencyNote`: explains that displayed euro amounts are fictional game currency.
- `paths`: 2–6 alternative life paths.

Each path has a unique `id`, a `title`, a `description` and exactly five chapters. Every chapter is keyed by its number as a string (`"1"` to `"5"`) and contains:

- `title`: chapter name.
- `place`: where the chapter takes place.
- `story`: the narrative shown to the player.
- `goal`: the chapter objective.
- `tip`: short gameplay advice.
- `reward`: integer euro cents, not real money.

The racing geometry and bot difficulty remain in `source/game.js`; story JSON changes narrative and chapter rewards. Keep all rewards as integer cents to avoid floating-point currency rounding. The game validates imported JSON before saving it locally.
