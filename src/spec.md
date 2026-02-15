# Specification

## Summary
**Goal:** Let users save, load, and manage multiple named “Magic Book” spell configurations tied to their identity.

**Planned changes:**
- Add backend persistence for multiple named spell configurations per user (by caller Principal), storing power pool and exactly 30 spell slots (name + cost), with stable-state upgrade safety.
- Expose backend methods to save (with overwrite handling), list, load, and delete named configurations, ensuring users can only access their own data and handling anonymous callers safely.
- Add SpellCalculatorPage UI controls to save the current state under a name and to list/load/delete saved configurations, including overwrite confirmation and React Query loading/error states.
- Add sign-in/sign-out affordance via the existing Internet Identity integration, and prompt users to sign in (or clearly indicate anonymous behavior) when saving while not authenticated.

**User-visible outcome:** Users can sign in, save the current spell calculator as a named “Magic Book”, see their saved books, load one to restore all fields, and delete unwanted saved configurations without refreshing the page.
