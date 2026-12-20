import { useEffect, useState } from 'react';
import Board from './Board.jsx';
import Options from './Options.jsx';
import { chooseMove } from './ai.js';
import { emptyBoard, getWinner } from './game.js';

// In "vs computer" mode, the person plays X and the computer plays O.
const HUMAN = 'X';
const COMPUTER = 'O';
const emptyScores = () => ({ X: 0, O: 0, D: 0 });

/**
 * @param {number} aiDelay ms the computer "thinks" before moving (tests pass 0)
 */
export default function App({ aiDelay = 450 }) {
  const [board, setBoard] = useState(emptyBoard);
  const [starter, setStarter] = useState('X');
  const [scores, setScores] = useState(emptyScores);
  const [mode, setMode] = useState('computer'); // 'computer' | 'pvp'
  const [difficulty, setDifficulty] = useState('medium');

  // Derive game state from the board instead of storing it.
  const moves = board.filter(Boolean).length;
  const current = moves % 2 === 0 ? starter : starter === 'X' ? 'O' : 'X';
  const result = getWinner(board);
  const isDraw = !result && moves === 9;
  const over = Boolean(result) || isDraw;
  const vsComputer = mode === 'computer';
  const computerTurn = vsComputer && !over && current === COMPUTER;

  function play(i) {
    if (over || board[i]) return;
    const next = board.slice();
    next[i] = current;
    setBoard(next);

    const nextResult = getWinner(next);
    if (nextResult) {
      setScores((s) => ({ ...s, [nextResult.player]: s[nextResult.player] + 1 }));
    } else if (next.every(Boolean)) {
      setScores((s) => ({ ...s, D: s.D + 1 }));
    }
  }

  // When it's the computer's turn, pick a move after a short pause.
  useEffect(() => {
    if (!computerTurn) return undefined;
    const timer = setTimeout(() => play(chooseMove(board, COMPUTER, difficulty)), aiDelay);
    return () => clearTimeout(timer);
    // play() only reads values that are already dependencies here.
  },[computerTurn, board, difficulty, aiDelay]);

  function newGame() {
    setBoard(emptyBoard());
    setStarter((s) => (s === 'X' ? 'O' : 'X')); // alternate who goes first
  }

  // Changing who you play against starts over, so scores never mix modes.
  function restart(changes) {
    setBoard(emptyBoard());
    setStarter('X');
    setScores(emptyScores());
    if (changes.mode) setMode(changes.mode);
    if (changes.difficulty) setDifficulty(changes.difficulty);
  }

  const names = vsComputer ? { X: 'You', O: 'Computer' } : { X: 'X', O: 'O' };

  let status;
  if (result) {
    if (!vsComputer) status = `${result.player} wins!`;
    else status = result.player === HUMAN ? 'You win!' : 'Computer wins!';
  } else if (isDraw) {
    status = "It's a draw!";
  } else if (computerTurn) {
    status = 'Computer is thinking…';
  } else {
    status = vsComputer ? 'Your turn' : `${current}'s turn`;
  }

  return (
    <main className="app">
      <h1>Tic Tac Toe</h1>
      <Options
        mode={mode}
        difficulty={difficulty}
        onModeChange={(m) => restart({ mode: m })}
        onDifficultyChange={(d) => restart({ difficulty: d })}
      />
      <div className="status" aria-live="polite">{status}</div>
      <Board
        board={board}
        winningLine={result?.line}
        disabled={over || computerTurn}
        onPlay={play}
      />
      <div className="scores">
        <span>{names.X}: <strong>{scores.X}</strong></span>
        <span>Draws: <strong>{scores.D}</strong></span>
        <span>{names.O}: <strong>{scores.O}</strong></span>
      </div>
      <button className="reset" onClick={newGame}>New game</button>
    </main>
  );
}
