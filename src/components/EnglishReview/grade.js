/** 题库判分（确定性代码，不经模型）。 */

/**
 * choice：点选项
 * judge：T/F 判断
 * fill：打字填空
 * self：开放题，看参考答案自己判
 */
export function answerMode(q) {
  if (q.type === "writing" || q.type === "reading-answer") return "self";
  if (q.answer === "T" || q.answer === "F") return "judge";
  if (q.options && q.options.length >= 2) {
    if (typeof q.answer === "string" && q.options.some((o) => o.key === q.answer)) return "choice";
    if (typeof q.answer === "string" && q.options.some((o) => o.text === q.answer)) return "choice";
  }
  return "fill";
}

export function correctOptionIndex(q) {
  if (typeof q.answer !== "string" || !q.options) return -1;
  const byKey = q.options.findIndex((o) => o.key === q.answer);
  if (byKey >= 0) return byKey;
  return q.options.findIndex((o) => o.text === q.answer);
}

export function normalize(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[.,!?;:，。！？；：、]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function checkFill(q, input) {
  if (Array.isArray(q.answer)) {
    if (q.type === "reading-order") {
      const got = String(input || "")
        .toUpperCase()
        .replace(/[^A-Z]/g, "");
      return got === q.answer.join("").toUpperCase();
    }
    const parts = String(input || "")
      .split(/[\s,;，；/]+/)
      .filter(Boolean)
      .map(normalize);
    const want = q.answer.map(normalize);
    return parts.length === want.length && parts.every((p, i) => p === want[i]);
  }
  return String(q.answer || "")
    .split("/")
    .some((alt) => normalize(input) === normalize(alt));
}

export function answerText(q) {
  if (Array.isArray(q.answer)) return q.answer.join(" / ");
  if (answerMode(q) === "choice") {
    const idx = correctOptionIndex(q);
    if (idx >= 0) return q.options[idx].key + ". " + q.options[idx].text;
  }
  return String(q.answer || "");
}

/** 判断一道题当前作答是否正确。self 模式依赖 selfMark。 */
export function isAnswerCorrect(q, value, selfMark) {
  const mode = answerMode(q);
  if (mode === "choice") {
    const chosenIdx = value === "" || value == null ? null : Number(value);
    return chosenIdx === correctOptionIndex(q);
  }
  if (mode === "judge") return value === q.answer;
  if (mode === "fill") return checkFill(q, value);
  return selfMark === true;
}

export function hasAnswer(q, value, selfMark) {
  const mode = answerMode(q);
  if (mode === "self") return selfMark === true || selfMark === false;
  return value != null && String(value).trim() !== "";
}
