# Working on Council Bot ’86

- Read the relevant section of [the handoff](docs/implementation_spec.md) and play [V12](prototypes/v12.html) before changing a game. Keep V12 available for side-by-side comparison.
- Follow [the milestone plan](docs/plan.md). Wait for review of the architecture and sequence before starting desktop gameplay development. Ask before changing routes, timings, turn order, difficulty or puzzle rules.
- Finish one playable change at a time. Exercise it through the menu in a desktop browser. For progress changes, also lose a turn and reload. Describe what you actually tried.
- Keep pixel art, animation and music original and local. Use plain browser APIs unless a dependency solves a specific agreed problem.
- Keep names, private clue text, chat history and personal project links in the ignored .local/ directory. Review the staged diff before publishing.
