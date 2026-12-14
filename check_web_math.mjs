import fs from 'node:fs';
import assert from 'node:assert/strict';
import {compute} from './website/math.mjs';
const data=JSON.parse(fs.readFileSync('website/study.json'));
for(const c of data.analysis.cases){const s=data.cohort.settings.find(s=>s.id===c.setting),r=compute(+c.base,+c.interaction,+s.base_se,+s.interaction_se,+(s.correlation||0));for(const [a,b] of [[r.mean,c.covariance_aware.mean],[r.variance,c.covariance_aware.variance],[r.fullLow,c.covariance_aware.low],[r.fullHigh,c.covariance_aware.high],[r.translatedLow,c.translated.low],[r.translatedHigh,c.translated.high]])assert.ok(Math.abs(a-b)<1e-12);const original=data.analysis.settings.find(s=>s.id===c.setting);assert.ok(Math.abs(r.coverage-original.gaussian_coverage_translated)<1e-10);}
for(const args of [[0,0,-1,.1,0],[0,0,.1,.1,1.1],[0,0,0,0,0],[NaN,0,.1,.1,0]])assert.throws(()=>compute(...args));
console.log('All468 web contrasts/coverage match frozen Python results;4 invalid-input fixtures rejected');
