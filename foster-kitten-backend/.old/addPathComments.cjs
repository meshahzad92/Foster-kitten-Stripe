const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, 'src'); // Adjust if you want to sweep from project root

const allowedExtensions = ['.ts', '.tsx', '.js', '.jsx'];
const ignoredDirs = ['node_modules', '.git', 'dist', 'build'];

function walk(dir, callback) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      if (!ignoredDirs.includes(entry.name)) {
        walk(fullPath, callback);
      }
    } else if (allowedExtensions.includes(path.extname(entry.name))) {
      callback(fullPath);
    }
  });
}

function updateFileHeader(filePath) {
  const relativePath = path.relative(process.cwd(), filePath);
  const fileName = path.basename(filePath);
  const fileDir = path.dirname(relativePath).replace(/\\/g, '/');

  const header = `/**\n * File: ${fileName}\n * Path: ${fileDir}\n */\n\n`;

  const contents = fs.readFileSync(filePath, 'utf-8');

  const regex = /^\/\*\*[\s\S]*?\*\/\n*/;
  const hasExistingHeader = regex.test(contents);
  const strippedContents = hasExistingHeader ? contents.replace(regex, '') : contents;

  const newContents = header + strippedContents;

  fs.writeFileSync(filePath, newContents);
  console.log(`Updated: ${relativePath}`);
}

walk(projectRoot, updateFileHeader);