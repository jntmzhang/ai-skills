# Starter `SKILL.md` Template

Copy this minimal progressive-disclosure skeleton when creating a new skill in `skills/<skill-name>/SKILL.md`:

```markdown
---
name: my-skill-name
description: >-
  Concise summary of what this skill accomplishes and the exact user intents or scenarios
  where the agent should activate it.
---

# My Skill Title

One-sentence goal statement.

## Workflow

1. **Inspect Context**: Identify required inputs or target directories.
2. **Execute Deterministic Helper**:
   ```bash
   node <path-to-this-skill>/scripts/helper.mjs <target>
   ```
3. **Verify Output**: Confirm expected artifacts or exit code `0` before reporting completion.
```
