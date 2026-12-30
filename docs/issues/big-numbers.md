# Big-number support: migrate game math to break_eternity.js (target: 1e93+)

## Why
Native doubles overflow in multiplier chains (~4e15 coins → 1.5^tokens =
Infinity → NaN propagation → save corruption). Idle players WILL hit this.
Numbers must run to decivigintillion territory (1e93) and far beyond.

## Scope
- [ ] Install break_eternity.js; replace native numbers in ALL coin/currency,
      multiplier, cost-scaling, and production math with Decimal
- [ ] Save schema v2: serialize currencies as {m, e}; write migration v1 → v2
      (plain numbers → Decimal)
- [ ] Display: named tiers (K, M, B, ... vigintillion and beyond) below a
      chosen threshold, scientific notation above it
- [ ] Audit: comparisons, formatting, offline earnings, auto-buy logic

## Constraints
- This issue is representation only — game FEEL stays identical, no rebalance here
- Rebalance to actually reach 1e93 is a separate follow-up issue
- Performance check: tick loop with Decimal math must stay smooth

## Done when
No Infinity/NaN reachable in any currency or multiplier up to 1e300,
old saves migrate cleanly, numbers display with proper names.
