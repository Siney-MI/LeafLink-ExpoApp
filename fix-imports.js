const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      results.push(file);
    }
  });
  return results;
}

const files = walk('C:\\Studium\\BHT\\Semester_5\\Project\\leaflink\\src\\components\\ui');
let count = 0;
files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  if (content.includes("import { cssInterop } from 'nativewind';")) {
    content = content.replace(/import\s+\{\s*cssInterop\s*\}\s+from\s+'nativewind';/g, "import { cssInterop } from 'react-native-css-interop';");
    fs.writeFileSync(file, content, 'utf8');
    count++;
  }
});
console.log(`Updated ${count} files.`);
