# Three-view two-phase Rubik's Cube solver

A deterministic Node 22 entry for `rubiks-cube-solver-01-run-20261129`.

`main.ts` builds the MIT-licensed two-phase pruning tables once, then searches each input cube in the identity, +90° x and +90° z orientations. Each search is cut off after a fixed two million nodes (never by wall clock); the shortest move sequence that replays to the solved cube is written to `solution.txt`.

Run locally:

```sh
MAKEFUN_INPUT_DIR=/input MAKEFUN_OUTPUT_DIR=/output node main.ts
```

The cubie model, two-phase search, license and notice come from make.fun's two-phase 1.0.0 baseline in the competition kit.
