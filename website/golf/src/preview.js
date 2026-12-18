// Builds preview.html: index.html with CSS, JS and images inlined, so it opens anywhere as one file.
const fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '..');
let h = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
h = h.replace('<link rel="stylesheet" href="styles.css">', '<style>' + fs.readFileSync(path.join(R, 'styles.css'), 'utf8') + '</style>');
h = h.replace('<script src="main.js"></script>', '<script>' + fs.readFileSync(path.join(R, 'main.js'), 'utf8') + '</script>');
const mime = { png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml' };
h = h.replace(/src="assets\/([^"]+\.(png|jpg|svg))"/g, (m, f, ext) => `src="data:${mime[ext]};base64,${fs.readFileSync(path.join(R, 'assets', f)).toString('base64')}"`);
fs.writeFileSync(path.join(R, 'preview.html'), h);
console.log('preview.html', Math.round(h.length / 1024), 'KB');
