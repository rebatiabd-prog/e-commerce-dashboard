const fs = require('fs');
const path = require('path');

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.isFile() && (entry.name.endsWith('.js') || entry.name.endsWith('.ts'))) {
      try {
        const text = fs.readFileSync(full, 'utf8');
        if (text.includes('Direct IP access is not allowed')) {
          console.log('FOUND IN:', full);
        }
      } catch (e) {}
    }
  }
}

walk('node_modules/next');
