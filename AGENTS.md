# Cover Letter Builder

Use Caveman for concise updates and Ponytail full for minimal complete changes.
Read the applicable skills before work, including investigate-first, lean-build,
surgical-patch, safe-refactor and verify-and-stop where relevant.

For every feature or fix use test-driven development.
1. Red — write the test, observe the intended failure and commit the test.
2. Green — implement the smallest solution, run tests and commit.
3. Refactor — simplify without changing behaviour, retest and commit.
   Use an empty refactor commit if no change is warranted.

Check the diff and working tree. Push the three separate commits together
to origin/main and verify the remote head before starting another cycle.
Never squash, publish failing work or force push. Keep unrelated changes out.
Only the initial test infrastructure is exempt from this cycle.

Use the sibling cv-builder-browser project as a read-only reference.
Keep personal data in the browser. Use fictional test data only.
