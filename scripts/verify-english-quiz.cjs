
const fs = require('fs');
const path = require('path');

// Inline minimal copies by evaluating transpiled-ish require via Function from source is hard with ESM.
// Instead duplicate critical tests against JSON directly.
const bank = JSON.parse(fs.readFileSync('src/data/english-quiz/question-bank.json','utf8'));
const questions = bank.questions;
const passages = bank.passages;
const byId = new Map(questions.map(q => [q.id, q]));

function normalize(s) {
  return String(s||'').toLowerCase().replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/[.,!?;:，。！？；：、]/g,' ').replace(/\s+/g,' ').trim();
}
function answerMode(q) {
  if (q.type === 'writing' || q.type === 'reading-answer') return 'self';
  if (q.answer === 'T' || q.answer === 'F') return 'judge';
  if (q.options && q.options.length >= 2) {
    if (typeof q.answer === 'string' && q.options.some(o => o.key === q.answer)) return 'choice';
    if (typeof q.answer === 'string' && q.options.some(o => o.text === q.answer)) return 'choice';
  }
  return 'fill';
}
function checkFill(q, input) {
  if (Array.isArray(q.answer)) {
    if (q.type === 'reading-order') {
      return String(input||'').toUpperCase().replace(/[^A-Z]/g,'') === q.answer.join('').toUpperCase();
    }
    const parts = String(input||'').split(/[\s,;，；/]+/).filter(Boolean).map(normalize);
    const want = q.answer.map(normalize);
    return parts.length === want.length && parts.every((p,i)=>p===want[i]);
  }
  return String(q.answer||'').split('/').some(alt => normalize(input) === normalize(alt));
}

const modes = {};
for (const q of questions) {
  const m = answerMode(q);
  modes[m] = (modes[m]||0)+1;
}
console.log('modes', modes);

// sample grade
const choice = questions.find(q => answerMode(q)==='choice');
const judge = questions.find(q => answerMode(q)==='judge');
const fill = questions.find(q => answerMode(q)==='fill' && typeof q.answer === 'string');
const self = questions.find(q => answerMode(q)==='self');
console.log('choice sample', choice.id, choice.answer, 'opts', choice.options.slice(0,2).map(o=>o.key));
console.log('judge sample', judge && judge.id, judge && judge.answer);
console.log('fill sample', fill.id, fill.answer, 'check ok', checkFill(fill, Array.isArray(fill.answer)?fill.answer.join(' '):fill.answer));
console.log('self sample', self && self.id, self && self.type);

// group integrity: every passage question_ids resolve and share group_id
let badGroups = 0;
for (const p of passages) {
  for (const id of p.question_ids) {
    const q = byId.get(id);
    if (!q || q.group_id !== p.id) badGroups++;
  }
}
console.log('passages', passages.length, 'badGroups', badGroups);

// unit distribution
const units = {};
for (const q of questions) units[String(q.unit)] = (units[String(q.unit)]||0)+1;
console.log('units', units);

// __x__ and ____ counts in stems/passages
let x=0,b=0;
for (const q of questions) {
  if (/__[^_]+__/.test(q.stem||'')) x++;
  if (/_{3,}/.test(q.stem||'')) b++;
}
console.log('stems with underline mark', x, 'with blank underscores', b);
