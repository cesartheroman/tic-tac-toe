import { useState } from 'react';
import Board from './Board.jsx';
import { emptyBoard, getWinner } from './game.js';

export default function App() {
  const [board, setBoard] = useState(emptyBoard);
  const [starter, setStarter] = useState('X');
  const [scores, setScores] = useState({ X: 0, O: 0, D: 0 });

  // Derive game state from the board instead of storing it.
  const moves = board.filter(Boolean).length;
  const current = moves % 2 === 0 ? starter : starter === 'X' ? 'O' : 'X';
  const result = getWinner(board);
  const isDraw = !result && moves === 9;
  const over = Boolean(result) || isDraw;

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

  function newGame() {
    setBoard(emptyBoard());
    setStarter((s) => (s === 'X' ? 'O' : 'X')); // alternate who goes first
  }

  let status;
  if (result) status = `${result.player} wins!`;
  else if (isDraw) status = "It's a draw!";
  else status = `${current}'s turn`;

  return (
    <main className="app">
      <h1>Tic Tac Toe</h1>
      <div className="status" aria-live="polite">{status}</div>
      <Board board={board} winningLine={result?.line} disabled={over} onPlay={play} />
      <div className="scores">
        <span>X: <strong>{scores.X}</strong></span>
        <span>Draws: <strong>{scores.D}</strong></span>
        <span>O: <strong>{scores.O}</strong></span>
      </div>
      <button className="reset" onClick={newGame}>New game</button>
    </main>
  );
}
