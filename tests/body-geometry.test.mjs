import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {subdivideBody} from '../src/body-detail.js';
import {regionAt} from '../src/body-regions.js';
test('high detail produces four smooth valid triangles for each original face',()=>{const data=JSON.parse(readFileSync(new URL('../dist/assets/body-human.json',import.meta.url)));const smooth=subdivideBody(data.positions,data.indices);assert.equal(smooth.indices.length,data.indices.length*4);assert.ok(Array.from(smooth.positions).every(Number.isFinite));assert.ok(smooth.indices.every(i=>Number.isInteger(i)&&i>=0&&i<smooth.positions.length/3));});
test('separate navigation landmarks preserve side and front/back',()=>{assert.equal(regionAt(.28,1.05,.05).name,'Left Knee');assert.equal(regionAt(-.28,1.05,.05).name,'Right Knee');assert.equal(regionAt(.9,2.08,.1).baseId,'hand');assert.equal(regionAt(0,2.5,-.2).baseId,'upper-back');assert.equal(regionAt(0,2.1,-.2).baseId,'lower-back');assert.equal(regionAt(0,2.1,.2).baseId,'abdomen');assert.equal(regionAt(0,3.2,.1).baseId,'head');});
