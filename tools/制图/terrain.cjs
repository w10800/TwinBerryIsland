'use strict';
// 只读取游戏中的岸线和噪声函数，不初始化浏览器或 WebGL。
const {gunzipSync} = require('node:zlib');
const {endianness} = require('node:os');
const fs = require('node:fs');
const path = require('node:path');
const base = path.resolve(__dirname, '../../源码');
const read = name => fs.readFileSync(path.join(base, name + '.js'), 'utf8');
const T = require(path.join(base, 'three.min.js'));
const data = JSON.parse(fs.readFileSync(path.join(base, 'site.json'), 'utf8'));
function section(script, from, to) {
  const i = script.indexOf(from);
  const j = script.indexOf(to, i + from.length);
  if (i < 0 || j <= i) throw Error('请核对游戏源码中用于制图的函数范围 ' + from + ' → ' + to);
  return script.slice(i, j);
}
const before = (script, marker) => section(script, '', marker);
const provinceCode = [
  'const {abs,min,max,hypot,cos,sin,sqrt}=Math,clamp=(x,a,b)=>min(max(x,a),b);',
  before(read('roads100'), 'const Arteries10='),
  read('province'),
  'return surveyIsland9(data)'
].join('\n');
const Province = new Function('T', 'data', provinceCode)(T, data);
const noiseCode = before(read('ridgekit'), ' function phong(') + 'return {hash}})(); return R8;';
const R8 = new Function('T', 'scene', noiseCode)(T, new T.Scene());

// 保存这一版制图所用的原始采样，避免游戏改地形时连带改变印刷地图的底纹。
function grid(name, target) {
  const file = path.join(__dirname, 'data', name + '.gz');
  const bytes = gunzipSync(fs.readFileSync(file));
  if (bytes.length !== target.byteLength) throw Error('制图网格尺寸不匹配 ' + name);
  if (target instanceof Float32Array && endianness() !== 'LE') bytes.swap32();
  new Uint8Array(target.buffer, target.byteOffset, target.byteLength).set(bytes);
  return target;
}
module.exports = {read, section, T, Province, coast:Province.coast, R8, grid};
