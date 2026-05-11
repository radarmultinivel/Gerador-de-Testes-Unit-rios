const { parseComponent, extractComponentName, extractProps, extractState, extractEvents, hasDefaultExport } = require('../src/parser');
const fs = require('fs');
const path = require('path');

describe('extractComponentName', () => {
  test('extracts name from function declaration', () => {
    const code = 'function Button({ children }) { return <button>{children}</button>; }';
    expect(extractComponentName(code, '')).toBe('Button');
  });

  test('extracts name from export default function', () => {
    const code = 'export default function Button({ children }) { return <button>{children}</button>; }';
    expect(extractComponentName(code, '')).toBe('Button');
  });

  test('extracts name from const arrow function', () => {
    const code = 'const Button = ({ children }) => { return <button>{children}</button>; };';
    expect(extractComponentName(code, '')).toBe('Button');
  });

  test('falls back to filename when no match', () => {
    const code = 'export default 42;';
    expect(extractComponentName(code, 'MyComponent')).toBe('MyComponent');
  });
});

describe('extractProps', () => {
  test('extracts destructured props from function component', () => {
    const code = 'function Button({ children, onClick, variant }) { return <button>{children}</button>; }';
    const props = extractProps(code);
    expect(props).toContain('children');
    expect(props).toContain('onClick');
    expect(props).toContain('variant');
  });

  test('extracts props with default values', () => {
    const code = 'function Button({ children, variant = "primary" }) { return <button>{children}</button>; }';
    const props = extractProps(code);
    expect(props).toContain('children');
    expect(props).toContain('variant');
  });

  test('extracts props from const arrow function', () => {
    const code = 'const Button = ({ children, onClick }) => { return <button>{children}</button>; };';
    const props = extractProps(code);
    expect(props).toContain('children');
    expect(props).toContain('onClick');
  });

  test('returns empty array when no destructured props', () => {
    const code = 'function Button(props) { return <button>{props.children}</button>; }';
    const props = extractProps(code);
    expect(Array.isArray(props)).toBe(true);
  });
});

describe('extractState', () => {
  test('extracts useState variables', () => {
    const code = `
      function Counter() {
        const [count, setCount] = useState(0);
        const [name, setName] = useState('');
        return <div>{count}</div>;
      }
    `;
    const state = extractState(code);
    expect(state).toHaveLength(2);
    expect(state[0]).toEqual({ stateVar: 'count', setter: 'setCount' });
    expect(state[1]).toEqual({ stateVar: 'name', setter: 'setName' });
  });

  test('returns empty array when no useState', () => {
    const code = 'function Static() { return <div>static</div>; }';
    expect(extractState(code)).toEqual([]);
  });
});

describe('extractEvents', () => {
  test('detects event attributes in JSX', () => {
    const code = '<button onClick={handleClick}>Click</button>';
    const events = extractEvents(code);
    expect(events.some(e => e.attr === 'onClick')).toBe(true);
  });

  test('detects multiple event types', () => {
    const code = '<input onChange={handleChange} onFocus={handleFocus} />';
    const events = extractEvents(code);
    expect(events.some(e => e.attr === 'onChange')).toBe(true);
    expect(events.some(e => e.attr === 'onFocus')).toBe(true);
  });

  test('detects handler function declarations', () => {
    const code = `
      function Component() {
        const handleClick = () => {};
        function handleSubmit() {}
        return <button onClick={handleClick}>Click</button>;
      }
    `;
    const events = extractEvents(code);
    expect(events.some(e => e.handlerName === 'handleClick')).toBe(true);
    expect(events.some(e => e.handlerName === 'handleSubmit')).toBe(true);
  });
});

describe('hasDefaultExport', () => {
  test('returns true when default export exists', () => {
    expect(hasDefaultExport('export default Button')).toBe(true);
    expect(hasDefaultExport('export default function Button() {}')).toBe(true);
  });

  test('returns false when no default export', () => {
    expect(hasDefaultExport('export const Button = () => {}')).toBe(false);
    expect(hasDefaultExport('const Button = () => {}')).toBe(false);
  });
});

describe('parseComponent (integration)', () => {
  const testDir = path.join(__dirname, '..', '__temp_test__');

  beforeEach(() => {
    if (!fs.existsSync(testDir)) fs.mkdirSync(testDir, { recursive: true });
  });

  afterEach(() => {
    fs.rmSync(testDir, { recursive: true, force: true });
  });

  test('parses a complete component file', () => {
    const filePath = path.join(testDir, 'Counter.jsx');
    fs.writeFileSync(filePath, `
import React, { useState } from 'react';

function Counter({ initialValue = 0, step = 1 }) {
  const [count, setCount] = useState(initialValue);

  function handleIncrement() {
    setCount(prev => prev + step);
  }

  return (
    <div>
      <p>{count}</p>
      <button onClick={handleIncrement}>+</button>
    </div>
  );
}

export default Counter;
    `);

    const info = parseComponent(filePath);
    expect(info.componentName).toBe('Counter');
    expect(info.props).toContain('initialValue');
    expect(info.props).toContain('step');
    expect(info.stateVars).toHaveLength(1);
    expect(info.stateVars[0].stateVar).toBe('count');
    expect(info.events.length).toBeGreaterThan(0);
    expect(info.isDefaultExport).toBe(true);
  });
});
