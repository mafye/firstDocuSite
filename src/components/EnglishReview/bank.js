import bank from "../../data/question-bank.json";
import { questionCategories } from "./knowledge";

export const TYPE_LABELS = {
  "phonics-choice": "发音选择",
  "phonics-judge": "发音判断",
  "phonics-write": "同音词填空",
  choice: "单项选择",
  "question-writing": "选问句",
  "answer-writing": "选答句",
  match: "应答配对",
  "fill-blank": "填空",
  "word-form": "词形填空",
  "word-bank": "选词填空",
  "same-category": "同类词",
  rewrite: "改写句子",
  cloze: "完形填空",
  "dialogue-choice": "补全对话",
  "table-complete": "表格填空",
  "poster-choice": "海报阅读",
  "reading-choice": "阅读选择",
  "reading-judge": "阅读判断",
  "reading-answer": "阅读回答",
  "reading-fill": "阅读填空",
  "reading-order": "阅读排序",
  writing: "写作",
  vocab: "词汇",
  matching: "配对",
  "phonetic-fill": "音标写词",
};

export const UNIT_LABELS = {
  "special-vocab": "词汇专项",
  "special-grammar": "语法专项",
  "special-reading": "阅读专项",
};

export function unitLabel(u) {
  return UNIT_LABELS[String(u)] ?? `Unit ${u}`;
}

export const UNIT_KEYS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, "special-vocab", "special-grammar", "special-reading"];

export const questions = bank.questions;
export const passages = bank.passages;
const questionById = new Map(questions.map((q) => [q.id, q]));

function matches(q, f) {
  if (f.unit != null && f.unit !== "" && String(q.unit) !== String(f.unit)) return false;
  if (f.type && q.type !== f.type) return false;
  if (f.knowledgeCategories && f.knowledgeCategories.length > 0) {
    const cats = questionCategories(q.knowledge_points);
    if (!f.knowledgeCategories.some((c) => cats.has(c))) return false;
  }
  return true;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}

/**
 * 抽题：单题和整组都作为抽取单位。
 * 按题型/知识点过滤时，组内只要有题命中就整组出，保证原文完整。
 * 整组不拆，所以实际题数可能略多于 count。
 */
export function drawPractice(f) {
  const units = [];
  for (const q of questions) {
    if (!q.group_id && matches(q, f)) units.push({ kind: "single", question: q });
  }
  for (const p of passages) {
    if (f.unit != null && f.unit !== "" && String(p.unit) !== String(f.unit)) continue;
    const qs = p.question_ids.map((id) => questionById.get(id)).filter(Boolean);
    if (qs.length === 0) continue;
    if (qs.some((q) => matches(q, { ...f, unit: null }))) {
      units.push({ kind: "group", passage: p, questions: qs });
    }
  }
  const picked = [];
  let total = 0;
  for (const item of shuffle(units)) {
    if (total >= f.count) break;
    picked.push(item);
    total += item.kind === "single" ? 1 : item.questions.length;
  }
  return picked;
}

/** 把错题 id 列表重组成练习步骤（组题仍整组）。 */
export function drawFromWrongIds(wrongIds) {
  const idSet = new Set(wrongIds);
  const usedGroups = new Set();
  const items = [];
  for (const id of wrongIds) {
    const q = questionById.get(id);
    if (!q) continue;
    if (q.group_id) {
      if (usedGroups.has(q.group_id)) continue;
      usedGroups.add(q.group_id);
      const p = passages.find((x) => x.id === q.group_id);
      if (!p) {
        items.push({ kind: "single", question: q });
        continue;
      }
      const qs = p.question_ids.map((qid) => questionById.get(qid)).filter(Boolean);
      // 重练错题时：整组带原文，但只要求重做曾错的题（其它题仍展示便于对照）
      items.push({
        kind: "group",
        passage: p,
        questions: qs,
        focusIds: qs.filter((qq) => idSet.has(qq.id)).map((qq) => qq.id),
      });
    } else {
      items.push({ kind: "single", question: q });
    }
  }
  return items;
}

export function bankMeta(f = {}) {
  const unitFilter = f.unit != null && f.unit !== "" ? String(f.unit) : null;
  const inUnit = unitFilter == null ? questions : questions.filter((q) => String(q.unit) === unitFilter);
  const typeCounts = new Map();
  const kpCounts = new Map();
  for (const q of inUnit) {
    typeCounts.set(q.type, (typeCounts.get(q.type) || 0) + 1);
    for (const cat of questionCategories(q.knowledge_points)) {
      kpCounts.set(cat, (kpCounts.get(cat) || 0) + 1);
    }
  }
  return {
    total: questions.length,
    passageCount: passages.length,
    units: UNIT_KEYS.map((u) => ({
      unit: u,
      label: unitLabel(u),
      count: questions.filter((q) => String(q.unit) === String(u)).length,
    })),
    types: [...typeCounts.entries()]
      .map(([type, count]) => ({ type, label: TYPE_LABELS[type] || type, count }))
      .sort((a, b) => b.count - a.count),
    knowledgePoints: [...kpCounts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
    matched: questions.filter((q) => matches(q, { ...f, count: 0 })).length,
  };
}

export function countQuestionsInItems(items) {
  return items.reduce((s, item) => s + (item.kind === "single" ? 1 : item.questions.length), 0);
}
