import './Dice.css';

const Dice = ({ isRolling, result }) => {
  const diceFaces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
  
  return (
    <div className="dice-container">
      <div className={`dice ${isRolling ? 'rolling' : ''}`}>
        <span className="dice-face">
          {result ? diceFaces[result - 1] : '🎲'}
        </span>
      </div>
      {result && !isRolling && (
        <p className="dice-result-text">Résultat : {result}</p>
      )}
    </div>
  );
};

export default Dice;