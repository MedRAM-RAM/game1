(function (root) {
  'use strict'

  // -------- level definitions --------
  const levels = Object.freeze({
    1: {
      cols: 9,
      rows: 7,
      end: 9 * 7 - 1, // 62
      traps: Object.freeze({
        5: 'fire',
        11: 'boost',
        15: 'skull',
        19: 'back',
        25: 'boost',
        30: 'fire',
        35: 'back',
        40: 'skull',
        44: 'boost',
        49: 'fire',
        54: 'back',
        58: 'skull'
      })
    },
    2: {
      cols: 10,
      rows: 6,
      end: 10 * 6 - 1, // 59
      traps: Object.freeze({
        3: 'fire',
        8: 'boost',
        14: 'skull',
        20: 'back',
        27: 'boost',
        33: 'fire',
        38: 'back',
        45: 'skull',
        51: 'boost',
        57: 'back'
      })
    },
    3: {
      cols: 8,
      rows: 8,
      end: 8 * 8 - 1, // 63
      traps: Object.freeze({
        2: 'fire',
        7: 'boost',
        13: 'skull',
        18: 'back',
        23: 'boost',
        29: 'fire',
        35: 'back',
        42: 'skull',
        48: 'boost',
        55: 'back'
      })
    },
    4: {
      cols: 11,
      rows: 5,
      end: 11 * 5 - 1, // 54
      traps: Object.freeze({
        4: 'fire',
        9: 'boost',
        17: 'skull',
        22: 'back',
        28: 'boost',
        34: 'fire',
        41: 'back',
        47: 'skull',
        53: 'boost',
        59: 'back'
      })
    }
  })

  // start with level 1
  let currentLevel = 1

  // expose a way to switch level (will be called from UI)
  window.setLevel = function (lvl) {
    if (levels[lvl] !== undefined) {
      currentLevel = lvl
    }
  }

  const cfg = levels[currentLevel]
  const cols = cfg.cols
  const rows = cfg.rows
  const end = cfg.end
  const traps = cfg.traps

  function coordinates(i) {
    const row = Math.floor(i / cols)
    const k = i % cols
    // alternate row direction (odd rows reversed)
    return [row, row % 2 ? k : cols - 1 - k]
  }

  const fresh = () => ({
    pos: [0, 0],
    skip: [false, false],
    turn: 0,
    winner: null,
    last: null
  })

  function play(state, roll) {
    if (!Number.isInteger(roll) || roll < 1 || roll > 6) throw new RangeError('Die must be 1–6')
    if (state.winner !== null || state.skip[state.turn]) throw new Error('Not a playable turn')

    const p = state.turn
    const from = state.pos[p]
    const landed = Math.min(end, from + roll)

    const effect = traps[landed] ?? null
    // effect mapping: boost -> +3, back -> -2, skull -> -4, fire -> extra turn flag
    const delta = { boost: 3, back: -2, skull: -4, fire: 0 }[effect] ?? 0
    const to = Math.max(0, Math.min(end, landed + delta))

    const pos = [...state.pos]
    const skip = [...state.skip]

    pos[p] = to
    if (effect === 'fire') skip[p] = true

    const winner = to === end ? p : null

    let turn = winner === null ? 1 - p : p
    const missed = []

    // skip any player who is currently skipped
    while (winner === null && skip[turn]) {
      missed.push(turn)
      skip[turn] = false
      turn = 1 - turn
    }

    return { pos, skip, turn, winner, last: { p, from, landed, to, roll, effect, missed } }
  }

  const engine = { cols, rows, end, traps, coordinates, fresh, play, setLevel, currentLevel }

  if (typeof module === 'object' && module.exports) module.exports = engine
  else root.DiceRace = engine

})(globalThis)
