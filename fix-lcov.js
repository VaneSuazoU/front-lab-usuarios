const fs = require('fs');
const path = require('path');

const lcovPath = path.join(__dirname, 'coverage', 'front-lab-usuarios', 'lcov.info');

if (fs.existsSync(lcovPath)) {
  let content = fs.readFileSync(lcovPath, 'utf8');
  // Reemplazar backslashes con forward slashes
  content = content.replace(/SF:([^\n]+)/g, (match, p1) => {
    return 'SF:' + p1.replace(/\\/g, '/');
  });
  fs.writeFileSync(lcovPath, content, 'utf8');
  console.log('✅ lcov.info fixed: backslashes converted to forward slashes');
} else {
  console.error('❌ lcov.info not found');
}
