import React, { useMemo, useState, useCallback, useRef } from "react";
import AnswerHistory, { HistoryError, saveAnswers } from "./AnswerHistory";
import styles from "./styles.module.css";
import {
  TYPE_LABELS,
  unitLabel,
  bankMeta,
  drawPractice,
  countQuestions,
  rebuildWrongItems,
  questions,
  passages,
} from "./questionBank";
import {
  answerMode,
  correctOptionIndex,
  checkFill,
  answerText,
  isAnswerCorrect,
  hasAnswer,
} from "./grade";

const COUNT_OPTIONS = [5, 8, 10, 12, 15, 20];

/** 题干 __x__ → 下划线；先保护 ____ 填空横线，避免被当成画线。 */
function Stem({ text }) {
  const blanks = [];
  const protectedText = String(text || "").replace(/_{3,}/g, (m) => {
    const token = "%%BLANK" + blanks.length + "%%";
    blanks.push(m);
    return token;
  });
  const parts = protectedText.split(/__([^_]+?)__/g);
  return (
    <>
      {parts.map((part, i) => {
        if (i % 2 === 1) {
          return (
            <u key={i} className={styles.underline}>
              {part}
            </u>
          );
        }
        const restored = part.replace(/%%BLANK(\d+)%%/g, (_, n) => blanks[Number(n)] || "");
        return <span key={i}>{restored}</span>;
      })}
    </>
  );
}

function optionLabel(o) {
  if (!o.underlined) return <Stem text={o.text} />;
  if (o.underlined_at !== undefined) {
    const before = o.text.slice(0, o.underlined_at);
    const mid = o.underlined;
    const after = o.text.slice(o.underlined_at + o.underlined.length);
    return <Stem text={before + "__" + mid + "__" + after} />;
  }
  return <Stem text={o.text.replace(o.underlined, "__" + o.underlined + "__")} />;
}

function cheerForScore(score, total) {
  if (total === 0) return "这次没有题，换个范围再试。";
  const r = score / total;
  if (r === 1) return "全对！期末加油，你很稳！";
  if (r >= 0.8) return "很棒，只差一点点就全对了！";
  if (r >= 0.6) return "过半啦，错题再练一轮会更好。";
  return "没关系，先看错题讲解，再练一遍就熟了。";
}

function QuestionBlock({
  q,
  indexLabel,
  value,
  onChange,
  checked,
  selfMark,
  onSelfMark,
  onCheckOne,
}) {
  const mode = answerMode(q);
  const rightIdx = correctOptionIndex(q);
  const chosenIdx = value === "" || value == null ? null : Number(value);
  const answered = hasAnswer(q, value, selfMark);
  const correct =
    mode === "self"
      ? selfMark === true
      : mode === "choice"
        ? chosenIdx === rightIdx
        : mode === "judge"
          ? value === q.answer
          : checkFill(q, value);

  let cardClass = styles.qCard;
  if (checked) {
    if (mode === "self" && selfMark == null) cardClass = styles.qCard;
    else cardClass = correct ? styles.qCardCheckedOk : styles.qCardCheckedBad;
  }

  return (
    <div className={cardClass}>
      <p className={styles.stem}>
        {indexLabel ? <span className={styles.qNum}>{indexLabel}</span> : null}
        <span className={styles.typeTag}>{TYPE_LABELS[q.type] || q.type}</span>{" "}
        <Stem text={q.stem} />
      </p>
      {q.image_desc ? <p className={styles.imageDesc}>图：{q.image_desc}</p> : null}

      {mode === "choice" ? (
        <div className={styles.options}>
          {(q.options || []).map((o, oi) => {
            const isChosen = chosenIdx === oi;
            const isRight = checked && oi === rightIdx;
            const isWrong = checked && isChosen && oi !== rightIdx;
            const cls = [
              styles.option,
              isChosen ? styles.optionChosen : "",
              isRight ? styles.optionRight : "",
              isWrong ? styles.optionWrong : "",
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <button
                key={o.key}
                type="button"
                disabled={checked}
                className={cls}
                onClick={() => onChange(String(oi))}
              >
                <span className={styles.optKey}>{o.key}</span>
                <span>{optionLabel(o)}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      {mode === "judge" ? (
        <div className={styles.judgeRow}>
          {["T", "F"].map((v) => {
            const isChosen = value === v;
            const isRight = checked && v === q.answer;
            const isWrong = checked && isChosen && v !== q.answer;
            const cls = [
              styles.option,
              isChosen ? styles.optionChosen : "",
              isRight ? styles.optionRight : "",
              isWrong ? styles.optionWrong : "",
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <button
                key={v}
                type="button"
                disabled={checked}
                className={cls}
                onClick={() => onChange(v)}
              >
                <span className={styles.optKey}>{v}</span>
                <span>{v === "T" ? "正确 True" : "错误 False"}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      {mode === "fill" ? (
        <input
          className={styles.fillInput}
          value={value || ""}
          disabled={checked}
          placeholder="在这里填写答案"
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !checked && answered) onCheckOne();
          }}
        />
      ) : null}

      {mode === "self" ? (
        <div className={styles.selfBox}>
          <p>
            这是开放题，请先自己写一写，再对照参考答案。不要假装机器已经判对啦。
          </p>
          <p>
            <strong>参考答案：</strong>
            {answerText(q)}
          </p>
          {q.explanation ? (
            <p>
              <strong>讲解：</strong>
              {q.explanation}
            </p>
          ) : null}
          <div className={styles.selfActions}>
            <button
              type="button"
              className={[styles.btn, styles.btnSoft, styles.btnSm, selfMark === true ? styles.btnPrimary : ""].join(" ")}
              disabled={checked && selfMark != null}
              onClick={() => onSelfMark(true)}
            >
              我对上了
            </button>
            <button
              type="button"
              className={[styles.btn, styles.btnSoft, styles.btnSm, selfMark === false ? styles.btnWarn : ""].join(" ")}
              disabled={checked && selfMark != null}
              onClick={() => onSelfMark(false)}
            >
              还要改
            </button>
          </div>
        </div>
      ) : null}

      {checked ? (
        <div className={correct ? styles.feedback + " " + styles.feedbackOk : styles.feedback + " " + styles.feedbackBad}>
          {mode === "self" ? (
            selfMark == null ? (
              <span>请先点「我对上了」或「还要改」。</span>
            ) : correct ? (
              <span>你自己判断：对上了。继续保持！</span>
            ) : (
              <span>你自己判断：还要改。再看一眼参考答案和讲解。</span>
            )
          ) : correct ? (
            <span>答对了！{q.explanation ? " " + q.explanation : ""}</span>
          ) : (
            <span>
              再想想～正确答案：{answerText(q)}
              {q.explanation ? "。" + q.explanation : ""}
            </span>
          )}
        </div>
      ) : (
        <div className={styles.qActions}>
          {mode !== "self" ? (
            <button
              type="button"
              className={[styles.btn, styles.btnSoft, styles.btnSm].join(" ")}
              disabled={!answered}
              onClick={onCheckOne}
            >
              核对本题
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}

export default function EnglishPaperQuiz() {
  const [unit, setUnit] = useState("");
  const [type, setType] = useState("");
  const [kps, setKps] = useState([]);
  const [count, setCount] = useState(10);
  const [phase, setPhase] = useState("setup"); // setup | paper | summary
  const [items, setItems] = useState([]);
  const [label, setLabel] = useState("");
  const [mode, setMode] = useState("normal"); // normal | redo
  const [answers, setAnswers] = useState({}); // id -> value
  const [checked, setChecked] = useState({}); // id -> true
  const [selfMarks, setSelfMarks] = useState({}); // id -> true/false
  const recorded = useRef(new Set());

  const recordChecked = (next, marks = selfMarks) => {
    const entries = [];
    for (const q of flatQuestions) {
      if (next[q.id] && !recorded.current.has(q.id)) {
        recorded.current.add(q.id);
        entries.push({ q, value: answers[q.id] || "", correct: isAnswerCorrect(q, answers[q.id], marks[q.id]) });
      }
    }
    saveAnswers(entries);
  };

  const filter = useMemo(
    () => ({
      unit: unit === "" ? null : Number.isNaN(Number(unit)) ? unit : Number(unit),
      type: type || null,
      knowledgeCategories: kps.length ? kps : null,
    }),
    [unit, type, kps],
  );

  const meta = useMemo(() => bankMeta(filter), [filter]);

  const flatQuestions = useMemo(() => {
    const list = [];
    items.forEach((item) => {
      if (item.kind === "single") list.push(item.question);
      else item.questions.forEach((q) => list.push(q));
    });
    return list;
  }, [items]);

  const progress = useMemo(() => {
    let answered = 0;
    let checkedN = 0;
    let correct = 0;
    let wrong = 0;
    for (const q of flatQuestions) {
      const v = answers[q.id];
      const sm = selfMarks[q.id];
      const ch = !!checked[q.id];
      if (hasAnswer(q, v, sm)) answered += 1;
      if (ch) {
        checkedN += 1;
        if (isAnswerCorrect(q, v, sm)) correct += 1;
        else wrong += 1;
      }
    }
    return { total: flatQuestions.length, answered, checkedN, correct, wrong };
  }, [flatQuestions, answers, checked, selfMarks]);

  const toggleKp = useCallback((name) => {
    setKps((prev) => (prev.includes(name) ? prev.filter((x) => x !== name) : prev.concat(name)));
  }, []);

  const startPractice = useCallback(
    (nextItems, nextLabel, nextMode) => {
      recorded.current = new Set();
      setItems(nextItems);
      setLabel(nextLabel);
      setMode(nextMode);
      setAnswers({});
      setChecked({});
      setSelfMarks({});
      setPhase("paper");
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [],
  );

  const onDraw = () => {
    if (meta.matched === 0) return;
    const drawn = drawPractice({ ...filter, count });
    if (!drawn.length) return;
    const n = countQuestions(drawn);
    const parts = [];
    if (filter.unit != null) parts.push(unitLabel(filter.unit));
    if (filter.type) parts.push(TYPE_LABELS[filter.type] || filter.type);
    if (filter.knowledgeCategories) parts.push("知识点 " + filter.knowledgeCategories.length + " 类");
    startPractice(drawn, (parts.join(" · ") || "综合练习") + " · " + n + " 题", "normal");
  };

  const setAnswer = (id, value) => {
    setAnswers((prev) => Object.assign({}, prev, { [id]: value }));
  };

  const checkOne = (q) => {
    const modeQ = answerMode(q);
    if (modeQ === "self") {
      if (selfMarks[q.id] == null) return;
    } else if (!hasAnswer(q, answers[q.id], selfMarks[q.id])) {
      return;
    }
    recordChecked(Object.assign({}, checked, { [q.id]: true }));
    setChecked((prev) => Object.assign({}, prev, { [q.id]: true }));
  };

  const checkPage = () => {
    const next = Object.assign({}, checked);
    for (const q of flatQuestions) {
      if (next[q.id]) continue;
      if (hasAnswer(q, answers[q.id], selfMarks[q.id])) next[q.id] = true;
    }
    recordChecked(next);
    setChecked(next);
  };

  const finishPaper = () => {
    // 把已作答未核对的也核对掉
    const next = Object.assign({}, checked);
    for (const q of flatQuestions) {
      if (!next[q.id] && hasAnswer(q, answers[q.id], selfMarks[q.id])) next[q.id] = true;
    }
    recordChecked(next);
    setChecked(next);
    setPhase("summary");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const wrongIds = useMemo(() => {
    const set = new Set();
    for (const q of flatQuestions) {
      if (!checked[q.id]) continue;
      if (!isAnswerCorrect(q, answers[q.id], selfMarks[q.id])) set.add(q.id);
    }
    return set;
  }, [flatQuestions, checked, answers, selfMarks]);

  const redoWrong = () => {
    const rebuilt = rebuildWrongItems(items, wrongIds);
    if (!rebuilt.length) return;
    startPractice(rebuilt, "错题重练 · " + countQuestions(rebuilt) + " 题", "redo");
  };

  const markSelf = (q, ok) => {
    if (checked[q.id]) return;
    const marks = Object.assign({}, selfMarks, { [q.id]: ok });
    recordChecked(Object.assign({}, checked, { [q.id]: true }), marks);
    setSelfMarks((prev) => Object.assign({}, prev, { [q.id]: ok }));
    setChecked((prev) => Object.assign({}, prev, { [q.id]: true }));
  };

  const retrySaved = (ids) => {
    const wanted = new Set(ids);
    const allItems = [];
    questions.forEach((q) => {
      if (!q.group_id && wanted.has(q.id)) allItems.push({ kind: "single", question: q });
    });
    passages.forEach((p) => {
      const grouped = p.question_ids
        .filter((id) => wanted.has(id))
        .map((id) => questions.find((q) => q.id === id))
        .filter(Boolean);
      if (grouped.length) allItems.push({ kind: "group", passage: p, questions: grouped });
    });
    if (allItems.length) {
      startPractice(allItems, "历史错题 · " + countQuestions(allItems) + " 题", "redo");
    }
  };

  let qIndex = 0;

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <span className={styles.badge}>五年级上 · 一卷搞定</span>
        <span className={styles.badge}>整卷练习</span>
        <h1>英语期末复习</h1>
        <p>
          选好单元、题型和知识点后出题。题目会铺成一张练习卷，你可以按自己的顺序做；
          每题答完可当场核对，也可以「检查本页」。阅读、完形、补全对话等共用原文的题目会整组出现。
        </p>
      </div>

      {phase === "setup" ? (
        <AnswerHistory
          questions={questions}
          passages={passages}
          Stem={Stem}
          unitLabel={unitLabel}
          onRetry={retrySaved}
        />
      ) : <HistoryError />}

      {phase === "setup" ? (
        <section className={styles.setup}>
          <h2>出题设置</h2>
          <div className={styles.filters}>
            <div className={styles.field}>
              <label htmlFor="er-unit">单元</label>
              <select
                id="er-unit"
                className={styles.select}
                value={unit}
                onChange={(e) => {
                  setUnit(e.target.value);
                  setType("");
                  setKps([]);
                }}
              >
                <option value="">全部单元（{meta.total} 题）</option>
                {meta.units.map((u) => (
                  <option key={String(u.unit)} value={String(u.unit)}>
                    {u.label}（{u.count}）
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.field}>
              <label htmlFor="er-type">题目类型</label>
              <select
                id="er-type"
                className={styles.select}
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="">全部题型</option>
                {meta.types.map((t) => (
                  <option key={t.type} value={t.type}>
                    {t.label}（{t.count}）
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.field}>
              <label>知识点（可多选，命中任一即可）</label>
              <div className={styles.kpGrid}>
                {meta.knowledgePoints.length === 0 ? (
                  <span className={styles.hint}>这个范围内暂时没有知识点标签。</span>
                ) : (
                  meta.knowledgePoints.map((k) => (
                    <button
                      key={k.name}
                      type="button"
                      className={kps.includes(k.name) ? styles.kpChip + " " + styles.kpChipOn : styles.kpChip}
                      onClick={() => toggleKp(k.name)}
                    >
                      {k.name} · {k.count}
                    </button>
                  ))
                )}
              </div>
              {kps.length > 0 ? (
                <p className={styles.hint}>
                  已选 {kps.length} 类。
                  <button type="button" className={[styles.btn, styles.btnGhost, styles.btnSm].join(" ")} onClick={() => setKps([])}>
                    清空知识点
                  </button>
                </p>
              ) : null}
            </div>

            <div className={styles.row}>
              <div className={styles.field}>
                <label htmlFor="er-count">每次大约题数</label>
                <select
                  id="er-count"
                  className={styles.select}
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                >
                  {COUNT_OPTIONS.map((n) => (
                    <option key={n} value={n}>
                      {n} 题左右（整组不拆，可能略多）
                    </option>
                  ))}
                </select>
              </div>
              <div className={styles.field}>
                <label>&nbsp;</label>
                <button
                  type="button"
                  className={[styles.btn, styles.btnPrimary].join(" ")}
                  disabled={meta.matched === 0}
                  onClick={onDraw}
                >
                  出题
                </button>
              </div>
            </div>
          </div>
          <p className={styles.metaLine}>
            符合条件 {meta.matched} 题
            {meta.matched === 0 ? " —— 换个单元或少选几个知识点再试试。" : " —— 点出题后铺成一张练习卷。"}
          </p>
        </section>
      ) : null}

      {phase === "paper" ? (
        <>
          <div className={styles.progressBar}>
            <div className={styles.stat}>
              <strong>
                {progress.answered}/{progress.total}
              </strong>
              <span>已答</span>
            </div>
            <div className={styles.stat}>
              <strong>{progress.checkedN}</strong>
              <span>已核对</span>
            </div>
            <div className={styles.stat}>
              <strong>{progress.correct}</strong>
              <span>对</span>
            </div>
            <div className={styles.stat}>
              <strong>{progress.wrong}</strong>
              <span>错</span>
            </div>
          </div>

          <section className={styles.paper}>
            <div className={styles.paperHead}>
              <h2 className={styles.paperTitle}>{mode === "redo" ? "错题重练卷" : "练习卷"} · {label}</h2>
              <button type="button" className={[styles.btn, styles.btnGhost, styles.btnSm].join(" ")} onClick={() => setPhase("setup")}>
                重新出题
              </button>
            </div>

            <div className={styles.sheet}>
              {items.map((item, bi) => {
                if (item.kind === "single") {
                  qIndex += 1;
                  const n = qIndex;
                  const q = item.question;
                  return (
                    <div className={styles.block} key={q.id}>
                      <QuestionBlock
                        q={q}
                        indexLabel={n}
                        value={answers[q.id] || ""}
                        onChange={(v) => setAnswer(q.id, v)}
                        checked={!!checked[q.id]}
                        selfMark={selfMarks[q.id] == null ? null : selfMarks[q.id]}
                        onSelfMark={(ok) => markSelf(q, ok)}
                        onCheckOne={() => checkOne(q)}
                      />
                    </div>
                  );
                }
                const start = qIndex + 1;
                const groupBlocks = item.questions.map((q) => {
                  qIndex += 1;
                  const n = qIndex;
                  return (
                    <QuestionBlock
                      key={q.id}
                      q={q}
                      indexLabel={n}
                      value={answers[q.id] || ""}
                      onChange={(v) => setAnswer(q.id, v)}
                      checked={!!checked[q.id]}
                      selfMark={selfMarks[q.id] == null ? null : selfMarks[q.id]}
                      onSelfMark={(ok) => markSelf(q, ok)}
                      onCheckOne={() => checkOne(q)}
                    />
                  );
                });
                const end = qIndex;
                return (
                  <div className={styles.block + " " + styles.blockGroup} key={item.passage.id + "-" + bi}>
                    <div className={styles.passage}>
                      <span className={styles.passageLabel}>
                        阅读材料 · 第 {start}-{end} 题 · {TYPE_LABELS[item.passage.type] || item.passage.type}
                      </span>
                      <div>
                        <Stem text={item.passage.passage} />
                      </div>
                    </div>
                    {groupBlocks}
                  </div>
                );
              })}
            </div>

            <div className={styles.footerBar}>
              <button type="button" className={[styles.btn, styles.btnSoft].join(" ")} onClick={checkPage}>
                检查本页已作答
              </button>
              <button
                type="button"
                className={[styles.btn, styles.btnPrimary].join(" ")}
                onClick={finishPaper}
                disabled={progress.answered === 0}
              >
                交卷看得分
              </button>
            </div>
          </section>
        </>
      ) : null}

      {phase === "summary" ? (
        <section className={styles.summary}>
          <h2>本卷结果</h2>
          <p className={styles.summaryScore}>
            {progress.correct} / {progress.total}
          </p>
          <p>{cheerForScore(progress.correct, progress.total)}</p>
          <p className={styles.hint}>
            已答 {progress.answered} · 已核对 {progress.checkedN} · 对 {progress.correct} · 错 {progress.wrong}
            {progress.answered < progress.total ? "（有题没答，未答不算对）" : ""}
          </p>

          {wrongIds.size > 0 ? (
            <>
              <h3>错题回顾</h3>
              <div className={styles.wrongList}>
                {flatQuestions
                  .filter((q) => wrongIds.has(q.id))
                  .map((q) => (
                    <div className={styles.wrongItem} key={q.id}>
                      <h4>
                        <span className={styles.typeTag}>{TYPE_LABELS[q.type] || q.type}</span>
                        <Stem text={q.stem} />
                      </h4>
                      <p>
                        你的作答：{answerMode(q) === "choice" && answers[q.id] !== "" && answers[q.id] != null
                          ? (q.options[Number(answers[q.id])] &&
                              q.options[Number(answers[q.id])].key + ". " + q.options[Number(answers[q.id])].text) ||
                            String(answers[q.id])
                          : answerMode(q) === "self"
                            ? selfMarks[q.id] === false
                              ? "自己判：还要改"
                              : String(answers[q.id] || "—")
                            : String(answers[q.id] || "—")}
                      </p>
                      <p>参考答案：{answerText(q)}</p>
                      {q.explanation ? <p>讲解：{q.explanation}</p> : null}
                    </div>
                  ))}
              </div>
            </>
          ) : progress.answered < progress.total ? (
            <p>已答的都对了。还有 {progress.total - progress.answered} 题没答，可以返回练习卷继续，或再来一组。</p>
          ) : (
            <p>没有错题，太棒了！</p>
          )}

          <div className={styles.actions}>
            {wrongIds.size > 0 ? (
              <button type="button" className={[styles.btn, styles.btnWarn].join(" ")} onClick={redoWrong}>
                重练本次错题
              </button>
            ) : null}
            <button type="button" className={[styles.btn, styles.btnPrimary].join(" ")} onClick={onDraw}>
              再来一组
            </button>
            <button type="button" className={[styles.btn, styles.btnGhost].join(" ")} onClick={() => setPhase("setup")}>
              返回出题设置
            </button>
          </div>
        </section>
      ) : null}
    </div>
  );
}
