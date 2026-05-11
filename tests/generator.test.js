const { generateTest } = require('../src/generator');

describe('generateTest', () => {
  test('generates basic test structure for component without props/state', () => {
    const info = {
      fileName: 'Button',
      componentName: 'Button',
      props: [],
      stateVars: [],
      events: [],
      isDefaultExport: true
    };

    const result = generateTest(info);
    expect(result).toContain("import React from 'react'");
    expect(result).toContain("import { render, screen, fireEvent } from '@testing-library/react'");
    expect(result).toContain("import Button from './Button'");
    expect(result).toContain("describe('Button Component'");
    expect(result).toContain("renders without crashing");
    expect(result).toContain("matches snapshot");
  });

  test('generates tests for component with props', () => {
    const info = {
      fileName: 'Button',
      componentName: 'Button',
      props: ['children', 'onClick', 'variant'],
      stateVars: [],
      events: [],
      isDefaultExport: true
    };

    const result = generateTest(info);
    expect(result).toContain("renders children correctly");
    expect(result).toContain("calls onClick handler");
    expect(result).toContain("const handleClick = jest.fn()");
  });

  test('generates tests for component with state', () => {
    const info = {
      fileName: 'Counter',
      componentName: 'Counter',
      props: [],
      stateVars: [{ stateVar: 'count', setter: 'setCount' }],
      events: [],
      isDefaultExport: true
    };

    const result = generateTest(info);
    expect(result).toContain("manages count state correctly");
  });

  test('uses named import for non-default exports', () => {
    const info = {
      fileName: 'Button',
      componentName: 'Button',
      props: [],
      stateVars: [],
      events: [],
      isDefaultExport: false
    };

    const result = generateTest(info);
    expect(result).toContain("import { Button } from './Button'");
  });

  test('generates valid JavaScript syntax', () => {
    const info = {
      fileName: 'MyComponent',
      componentName: 'MyComponent',
      props: ['title', 'onClick', 'children'],
      stateVars: [{ stateVar: 'isOpen', setter: 'setIsOpen' }],
      events: [{ handlerName: 'handleClose' }],
      isDefaultExport: true
    };

    const result = generateTest(info);
    const openBraces = (result.match(/{/g) || []).length;
    const closeBraces = (result.match(/}/g) || []).length;
    expect(openBraces).toBe(closeBraces);

    const openParens = (result.match(/\(/g) || []).length;
    const closeParens = (result.match(/\)/g) || []).length;
    expect(openParens).toBe(closeParens);
  });
});
