const MODES = [
  ['computer', 'vs Computer'],
  ['pvp', '2 players'],
];

const LEVELS = [
  ['easy', 'Easy'],
  ['medium', 'Medium'],
  ['hard', 'Hard'],
];

/** A row of radio buttons styled as a segmented control. */
function Segmented({ name, label, options, value, onChange }) {
  return (
    <fieldset className="segmented">
      <legend>{label}</legend>
      {options.map(([id, text]) => (
        <label key={id} className={value === id ? 'on' : ''}>
          <input
            type="radio"
            name={name}
            value={id}
            checked={value === id}
            onChange={() => onChange(id)}
          />
          {text}
        </label>
      ))}
    </fieldset>
  );
}

export default function Options({ mode, difficulty, onModeChange, onDifficultyChange }) {
  return (
    <div className="options">
      <Segmented name="mode" label="Opponent" options={MODES} value={mode} onChange={onModeChange} />
      {mode === 'computer' && (
        <Segmented
          name="difficulty"
          label="Difficulty"
          options={LEVELS}
          value={difficulty}
          onChange={onDifficultyChange}
        />
      )}
    </div>
  );
}
