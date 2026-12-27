import assert from 'node:assert/strict'
import { week, lesson, moves, help, valid, solved } from '../mistpine/lessons.mjs'

// Try every legal prefix, including routes where the learner must backtrack.
let visited = 0
function checkHints(board, path = []) {
  visited++
  assert(valid(board, path))
  if (solved(board, path)) return true
  const options = board.type === 'weave' ? moves(board, path)
    : board.type === 'echo' ? [board.seq[path.length]]
    : board.values.flatMap((_, i) => path.includes(i) ? [] : [i])
  const choices = options.filter(i => checkHints(board, path.concat(i)))
  const hint = help(board, path)
  assert(choices.length ? choices.includes(hint) : hint === -1,
    JSON.stringify({ board, path, choices, hint }))
  return choices.length > 0
}

for (const [day, course] of week.entries()) {
  for (const step of course.steps.keys()) {
    assert(checkHints(lesson(day, step)), course.title)
  }
}
console.log('首周题目均可完成，提示与可行走法一致。检查路径节点', visited)
