import { FeltPianoPlayer } from "../vendor/papercraft/lib/paper-music.js"

const SCORE = {
  bpm: 72,
  gain: 0.4,
  seed: 11,
  bars: [
    { chord: [62, 66, 69], bass: [[0, 50], [2, 57]], melody: [[0.5, 74], [1.5, 76], [2.5, 74], [3.5, 69]] },
    { chord: [64, 67, 71], bass: [[0, 52], [2, 59]], melody: [[0, 76], [1, 79], [2.5, 76], [3.5, 71]] },
    { chord: [57, 62, 66], bass: [[0, 45], [2, 57]], melody: [[0.5, 69], [1.5, 66], [3, 62]] },
    { chord: [59, 62, 67], bass: [[0, 47], [2, 55]], melody: [[0, 71], [1.5, 67], [2.5, 74], [3.5, 67]] },
  ],
}

let player = null

export function paperMusic() {
  if (!player) player = new FeltPianoPlayer(SCORE)
  return player
}
