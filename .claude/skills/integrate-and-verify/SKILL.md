---
name: integrate-and-verify
description: "Check that agent outputs exist, are consistent with each other, and meet the brief before reporting to the user. Used by Ace after delegation."
---

# Integrate and verify

For each agent result:
1. **Exists**: the files it claims to have written are there (Glob/Read them).
2. **Meets the brief**: each "done when" criterion is satisfied.
3. **Consistent**: no contradictions across outputs, e.g.
   - Sal's house rules = rules used in Kai's engine and Quinn's tests;
   - Iris's tokens = values in the Tailwind theme;
   - Juno's flows cover every story in Paige's backlog.
4. **Builds/tests** (for code): `npm run build` and `npm test` pass — or report the failure output.

If something fails, route it back to the owner with the specific gap. Report to the user
only verified facts; say plainly what is not done.
