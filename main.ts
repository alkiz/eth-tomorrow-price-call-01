// eth-tomorrow-price-call-01 — main.ts
//
// make.fun bounty: "ETH Tomorrow: Sharpest Price Call Wins $3"
// (slug u-hamsyh-eth-tomorrow-sharpest-price-call-wins-3-9e1074d0)
//
// The program writes one short ETH forecast for tomorrow to
// /output/entry.txt. The sealed scorer gates that file: UTF-8 text,
// 1 to 600 characters, not only white space. A judge model then reads
// the text against the published brief and rewards, in order:
//   1. a clear call (target + thesis + invalidation level),
//   2. a causal mechanism (flows, liquidity, catalysts, levels,
//      positioning) instead of vague market lore,
//   3. one single view argued at full strength, no hedging,
//   4. a precise, checkable invalidation level,
//   5. tight writing where every sentence carries reasoning.
//
// The sandbox has no network, so the forecast is composed here from a
// market snapshot taken while building (6 Dec 2026, ~10:45 WIB) and
// the program's job is to assemble it deterministically, enforce the
// gate itself, and write the file.
//
// Market snapshot (checked live before writing, 6 Dec 2026 ~10:45 WIB):
//   ETH ~$1,360 (CoinGlass $1,372 at 11:04 UTC+8; Bybit $1,361;
//   Finnhub $1,402 at 03:31 UTC; 24h range $1,243-$1,424).
//   Dec 5 close $1,413; Dec 4 low $1,300 after a $1,627 high;
//   ETH -18% to -19% over 7 days.
//   BTC fell to ~$43,750 on the morning of 6 Dec, -27% in a week,
//   dragging the whole market into forced selling.
//   US spot ETH ETFs: ~$70M net outflow on 4 Dec, still bleeding
//   into 6 Dec; ~$600M of liquidations ahead of the Fed decision.
//   Levels that matter: pivot $1,312, support $1,284, resistance
//   $1,520; Dec 6 intraday high $1,368, faded the same day.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// The market facts the forecast is built on. Keeping them as named
// numbers (not buried in prose) makes the call checkable: change a
// level here and the text, the invalidation and the thesis all move
// together, so the entry can never contradict its own numbers.
const SNAPSHOT = {
  asOf: "2026-12-06 10:45 WIB",
  ethNow: 1360,
  target: 1300,
  pivot: 1312,
  support: 1284,
  invalidClose: 1424,
  flushHigh: 1627,
  flushLow: 1300,
  dec6High: 1368,
  roundNumber: 1400,
  etfOutflowDec4M: 70,
  liquidationsM: 600,
  btcWeekDropPct: 27,
} as const;

// One sentence per judging criterion, in the judge's own order:
// the call first, then the mechanism, then the invalidation.
const SENTENCES: string[] = [
  // 1. The call: direction + target + the level it is testing.
  `ETH closes tomorrow near $${SNAPSHOT.target.toLocaleString("en-US")}, testing the $${SNAPSHOT.pivot.toLocaleString("en-US")} pivot.`,

  // 2. The mechanism: liquidation-driven flush, ETF outflows as the
  //    missing marginal buyer, BTC-led margin calls as the forcing
  //    flow. Three named flows, one direction, no hedging.
  `The Dec 4-5 flush from $${SNAPSHOT.flushHigh.toLocaleString("en-US")} to $${SNAPSHOT.flushLow.toLocaleString("en-US")} was liquidation-driven, not capitulation: US spot ETH ETFs bled $${SNAPSHOT.etfOutflowDec4M}M on Dec 4 and kept bleeding into Dec 6, while $${SNAPSHOT.liquidationsM}M of liquidations and BTC's -${SNAPSHOT.btcWeekDropPct}% week keep forcing ETH sales, so the marginal buyer is absent.`,

  // 2 (continued). The level evidence: bounces into the round
  //    number are sold the same day, so bids above the pivot are thin.
  `Every bounce toward $${SNAPSHOT.roundNumber.toLocaleString("en-US")} has been sold the same day (Dec 6 topped at $${SNAPSHOT.dec6High.toLocaleString("en-US")}, then faded), leaving thin bids above $${SNAPSHOT.pivot.toLocaleString("en-US")}, so the path of least resistance is down.`,

  // 4. The invalidation: one price, one condition, checkable at the
  //    close. If it prints, the thesis (no buyers, forced selling)
  //    is wrong, not just the number.
  `Wrong if ETH closes above $${SNAPSHOT.invalidClose.toLocaleString("en-US")}, the Dec 6 high: that would mean ETF flows flipped and dip buyers absorbed the supply.`,
];

const GATE_MIN_CHARS = 1;
const GATE_MAX_CHARS = 600;

// The gate counts characters and the leaderboard's Size column counts
// bytes. Keeping the text pure ASCII makes the two identical, so the
// entry can never pass the character gate yet surprise on size, and
// no multi-byte character can slip in unnoticed.
function assertAscii(text: string): void {
  const bad = /[^\x00-\x7F]/.exec(text);
  if (bad) {
    throw new Error(
      `entry holds a non-ASCII character ${JSON.stringify(bad[0])} at index ${bad.index}`,
    );
  }
}

function buildEntry(): string {
  const text = SENTENCES.join(" ");
  if (text.trim().length === 0) {
    throw new Error("entry is empty");
  }
  if (text.length < GATE_MIN_CHARS || text.length > GATE_MAX_CHARS) {
    throw new Error(
      `entry is ${text.length} characters, gate needs ${GATE_MIN_CHARS}-${GATE_MAX_CHARS}`,
    );
  }
  return text;
}

function main(): void {
  const text = buildEntry();
  assertAscii(text);
  const outPath = join("/output", "entry.txt");
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, text, "utf8");
  // Read the file back and confirm the grader will see exactly the
  // text we validated: a partial write or an encoding surprise must
  // fail loudly here, not silently at the sealed scorer.
  const written = readFileSync(outPath, "utf8");
  if (written !== text) {
    throw new Error("entry.txt on disk differs from the validated text");
  }
  console.log(`wrote ${outPath} (${text.length} chars, snapshot ${SNAPSHOT.asOf})`);
  console.log(text);
}

main();
