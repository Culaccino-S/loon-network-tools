const fs = require('node:fs');
process.chdir(__dirname);
const page = fs.readFileSync('page.html','utf8');
const handler = fs.readFileSync('handler.js','utf8');
if (page.includes(String.fromCharCode(96)) || page.includes('$'+'{')) throw Error("Unexpected template interpolation");
const code=handler.replace('__PAGE__',()=> 'String.raw'+String.fromCharCode(96)+page+String.fromCharCode(96));
new Function(code);
new Function(page.split('<script>')[1].split('</script>')[0]);
fs.writeFileSync('LoonBoardV7.js',code);
