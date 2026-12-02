# Sunpatch Hollow

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/honoka-citle/sunpatch-hollow/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/honoka-citle/sunpatch-hollow/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Sunpatch Hollow** is a complete, original gardening game that plays
offline in a desktop browser from its own static files. You keep twenty
soil beds through one 21-day year — Spring, Summer and Autumn, seven
days each on the season calendar — and try to earn 220 coins before
the year ends.

- **Beds at every stage** — fresh seeds, sprouts, young plants, budding
  crops and gold READY harvests, each crop drawn recognisably at every
  stage, with a moisture meter under every bed.
- **Water carries** — soil moisture is spent overnight and carried
  between days: a bed watered today grows tonight, a dry bed waits.
  Rain sometimes soaks the whole hollow; weeds creep into empty beds.
- **Six crops, six schedules** — Pipkin Radish in 2 days, Sunberry in
  3, Ember Pepper and Moonbean in 4, Honeymaize in 5, Cloudmelon in 6.
  Fast crops pay small and soon; slow crops pay big and late.
- **Season choices** — every crop has a favourite season, shown with a
  star in the seed inventory, and selling its harvest in that season
  pays a 1.5x bonus. Plant now for this season, or hold seeds for the
  next one?
- **Inventories on screen** — a seed inventory you buy from (B) and a
  harvest basket you sell from (S), beside the season calendar.
- **The watering can in hand** — choose the WATER tool and the gardener
  stands at your chosen bed with the can tipped over it.

This repository is an entry to the [make.fun](https://make.fun) bounty
[Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200).

## Play it

    node serve.ts
    # then open http://localhost:8080 in a desktop browser

No build step, no dependencies and no network: `game/index.html` and
the ES modules under `game/src/` are the whole game.

## Controls

- Mouse click — use the tool in hand on a bed; click panels to choose
  seeds, tools, buy, sell and end the day
- 1–6 — choose a seed (and the planting tool)
- Q / W / E — plant / watering can / harvest tools
- B — buy one seed of the chosen crop
- S — sell everything in the harvest basket
- N — end the day: watered beds grow overnight

## Hand in

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output folder and writes `dossier.json` with
the vendored `vendor/makefun-game.ts` library, exactly as the bounty
kit prescribes.
