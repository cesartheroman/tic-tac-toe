export default function Board({ board, winningLine, disabled, onPlay }) {
  return (
    <div className="board">
      {board.map((value, i) => {
        const classes = ['cell'];
        if (value) classes.push(value.toLowerCase());
        if (winningLine?.includes(i)) classes.push('win');
        return (
          <button
            key={i}
            className={classes.join(' ')}
            aria-label={`Cell ${i + 1}${value ? `, ${value}` : ''}`}
            disabled={disabled || Boolean(value)}
            onClick={() => onPlay(i)}
          >
            {value}
          </button>
        );
      })}
    </div>
  );
}
