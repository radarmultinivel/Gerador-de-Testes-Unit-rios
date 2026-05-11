import React, { useState } from 'react';

function Counter({ initialValue = 0 }) {
  const [count, setCount] = useState(initialValue);

  function handleIncrement() {
    setCount(prev => prev + 1);
  }

  function handleDecrement() {
    setCount(prev => prev - 1);
  }

  function handleReset() {
    setCount(initialValue);
  }

  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
    padding: '20px',
    fontFamily: 'Arial, sans-serif'
  };

  const buttonStyle = {
    padding: '8px 16px',
    margin: '0 4px',
    fontSize: '16px',
    cursor: 'pointer',
    border: '1px solid #ccc',
    borderRadius: '4px',
    backgroundColor: '#f8f9fa'
  };

  return (
    <div style={containerStyle}>
      <h2>Contador</h2>
      <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{count}</p>
      <div>
        <button style={buttonStyle} onClick={handleIncrement}>+</button>
        <button style={buttonStyle} onClick={handleDecrement}>-</button>
        <button style={buttonStyle} onClick={handleReset}>Reset</button>
      </div>
    </div>
  );
}

export default Counter;
