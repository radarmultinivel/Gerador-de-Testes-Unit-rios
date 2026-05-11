const fs = require('fs');
const path = require('path');

function parseComponent(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const ext = path.extname(filePath);
  const fileName = path.basename(filePath, ext);

  const info = {
    fileName,
    componentName: extractComponentName(content, fileName),
    props: extractProps(content),
    stateVars: extractState(content),
    events: extractEvents(content),
    isDefaultExport: hasDefaultExport(content),
    hasUseState: content.includes('useState'),
    hasUseEffect: content.includes('useEffect'),
    hasUseRef: content.includes('useRef'),
    hasUseContext: content.includes('useContext'),
    isTypeScript: ext === '.tsx'
  };

  return info;
}

function extractComponentName(content, fallbackName) {
  const patterns = [
    /export\s+default\s+function\s+(\w+)/,
    /export\s+default\s+(\w+)/,
    /export\s+function\s+(\w+)/,
    /function\s+(\w+)\s*\(/,
    /const\s+(\w+)\s*=\s*(?:\([^)]*\)|\w+)\s*=>/
  ];

  for (const pattern of patterns) {
    const match = content.match(pattern);
    if (match) {
      const name = match[1];
      if (name.toLowerCase() === 'default') continue;
      if (/^\d/.test(name)) continue;
      return name;
    }
  }

  return fallbackName.replace(/\..+$/, '');
}

function extractProps(content) {
  const props = [];

  const propMatches = [
    ...content.matchAll(/function\s+\w+\s*\(([^)]*)\)/g),
    ...content.matchAll(/const\s+\w+\s*=\s*\(([^)]*)\)\s*=>/g)
  ];

  for (const match of propMatches) {
    const params = match[1].trim();
    if (!params) continue;

    if (!params.startsWith('{')) {
      if (params !== 'props') props.push(params);
      continue;
    }

    const inner = params.slice(1, -1).trim();
    if (!inner) continue;

    const items = inner.split(',').map(s => s.trim()).filter(Boolean);

    for (const item of items) {
      const clean = item.replace(/\s*=\s*[^,]*/g, '').replace(/:.*/g, '').replace(/\s+/g, '');
      if (clean && !clean.startsWith('...')) {
        props.push(clean);
      }
    }
  }

  return [...new Set(props)];
}

function extractState(content) {
  const stateVars = [];
  const regex = /const\s+\[\s*(\w+)\s*,\s*(\w+)\s*\]\s*=\s*useState\s*\(/g;
  let match;

  while ((match = regex.exec(content)) !== null) {
    stateVars.push({
      stateVar: match[1],
      setter: match[2]
    });
  }

  return stateVars;
}

function extractEvents(content) {
  const events = [];
  const eventAttrs = ['onClick', 'onChange', 'onSubmit', 'onMouseEnter', 'onMouseLeave',
    'onKeyDown', 'onKeyUp', 'onFocus', 'onBlur', 'onDoubleClick', 'onContextMenu'];

  const lines = content.split('\n');

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    for (const attr of eventAttrs) {
      if (line.includes(attr + '=') || line.includes(attr + '={')) {
        if (!events.find(e => e.attr === attr)) {
          events.push({ attr, line: i + 1 });
        }
      }
    }
  }

  const handlerPatterns = [
    /const\s+(handle\w+)\s*=\s*(?:\([^)]*\))?\s*=>/g,
    /function\s+(handle\w+)\s*\(/g
  ];

  for (const pattern of handlerPatterns) {
    let match;
    while ((match = pattern.exec(content)) !== null) {
      if (!events.find(e => e.handlerName === match[1])) {
        events.push({ handlerName: match[1] });
      }
    }
  }

  return events;
}

function hasDefaultExport(content) {
  return /export\s+default/.test(content);
}

module.exports = { parseComponent, extractComponentName, extractProps, extractState, extractEvents, hasDefaultExport };
