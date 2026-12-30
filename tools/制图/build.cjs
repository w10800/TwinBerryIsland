'use strict';
process.env.RAYON_NUM_THREADS = '1';
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {mapImage} = require('./map.cjs');
const pages = [
  ['双莓岛总图', () => mapImage().canvas],
  ['中央港与月牙湾', () => mapImage(true).canvas],
  ['澜江与望星湖', require('./shore.cjs')],
  ['林野公园与观鸟径', require('./wild.cjs')]
];
const work = path.join(__dirname, 'work');
const docs = path.resolve(__dirname, '../../docs');
const check = process.argv.includes('--check');

async function draw() {
  fs.mkdirSync(work, {recursive: true});
  for (const [title, render] of pages) {
    const image = await render();
    const data = await image.encode('png');
    const file = title + '.png';
    const output = path.join(work, file);
    fs.writeFileSync(output, data);
    const sha = createHash('sha256').update(data).digest('hex');
    console.log(file, image.width, image.height, sha);
    if (!check) continue;
    const reference = path.join(docs, file);
    if (!fs.existsSync(reference)) {
      console.error('  缺少发布图', file);
      process.exitCode = 1;
    } else if (!data.equals(fs.readFileSync(reference))) {
      console.error('  与发布图不同', file);
      process.exitCode = 1;
    } else {
      console.log('  与发布图逐字节一致');
    }
  }
}
draw().catch(err => {
  console.error(err.message);
  process.exitCode = 1;
});
