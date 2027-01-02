import React, { useMemo, useRef, useState } from "react";
import AnswerHistory, { HistoryError, saveAnswers } from "./AnswerHistory";
import {
  bankMeta,
  countQuestionsInItems,
  drawFromWrongIds,
  drawPractice,
  unitLabel,
  questions,
  passages,
} from "./bank";
import { answerMode, answerText, gradeQuestion } from "./grade";
import QuestionView from "./QuestionView";
import Stem from "./Stem";
import styles from "./styles.module.css";

const COUNT_PRESETS = [5, 10, 15, 20];

function stepQuestions(item) {
  if (item.kind === "single") return [item.question];
  if (item.focusIds && item.focusIds.length) {
    const focus = new Set(item.focusIds);
    return item.questions.filter((q) => focus.has(q.id));
  }
  return item.questions;
}

export default function EnglishReview() {
  const [unit, setUnit] = useState("");
  const [type, setType] = useState("");
  const [knowledge, setKnowledge] = useState([]);
  const [count, setCount] = useState(10);
  const [phase, setPhase] = useState({ status: "setup" });
  const [answers, setAnswers] = useState({});
  const [selfMarks, setSelfMarks] = useState({});
  const [checkedSteps, setCheckedSteps] = useState(() => new Set());
  const [results, setResults] = useState([]);
  const [sessionLabel, setSessionLabel] = useState("");
  const recorded = useRef(new Set());

  const filter = useMemo(
    () => ({
      unit: unit === "" ? null : unit,
      type: type || null,
      knowledgeCategories: knowledge.length ? knowledge : null,
    }),
    [unit, type, knowledge],
  );

  const meta = useMemo(() => bankMeta(filter), [filter]);

  const toggleKnowledge = (name) => {
    setKnowledge((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name],
    );
  };

  const resetRuntime = () => {
    recorded.current = new Set();
    setAnswers({});
    setSelfMarks({});
    setCheckedSteps(new Set());
    setResults([]);
  };

  const startPractice = (items, label) => {
    if (!items.length) return;
    resetRuntime();
    setSessionLabel(label);
    setPhase({ status: "doing", step: 0, items, label });
  };

  const onStart = () => {
    if (meta.matched === 0) return;
    const items = drawPractice({ ...filter, count });
    const labelParts = [
      filter.unit != null ? unitLabel(filter.unit) : "全册",
      filter.type ? meta.types.find((t) => t.type === filter.type)?.label || filter.type : "混合题型",
    ];
    if (knowledge.length) labelParts.push(`知识点×${knowledge.length}`);
    startPractice(items, labelParts.join(" · "));
  };

  const onRetryWrong = () => {
    const wrongIds = results.filter((r) => !r.correct).map((r) => r.question.id);
    if (!wrongIds.length) return;
    const items = drawFromWrongIds(wrongIds);
    startPractice(items, "错题重练");
  };

  if (phase.status === "setup") {
    return (
      <div className={styles.panel}>
        <header className={styles.hero}>
          <p className={styles.eyebrow}>五年级上 · 一卷搞定</p>
          <h1 className={styles.title}>英语期末复习</h1>
          <p className={styles.subtitle}>
            选好单元和题型，一次只做一题或一整组阅读。答完马上看对错和讲解，期末前把薄弱点练熟。
          </p>
          <p className={styles.bankStat}>
            题库共 <strong>{meta.total}</strong> 题 · <strong>{meta.passageCount}</strong> 篇共用原文
          </p>
        </header>

        <AnswerHistory
          questions={questions}
          passages={passages}
          Stem={Stem}
          unitLabel={unitLabel}
          onRetry={(ids) => startPractice(drawFromWrongIds(ids), "历史错题重练")}
        />

        <section className={styles.card}>
          <h2 className={styles.sectionTitle}>1. 选单元</h2>
          <div className={styles.chipGrid}>
            <button
              type="button"
              className={[styles.chip, unit === "" ? styles.chipOn : ""].join(" ")}
              onClick={() => {
                setUnit("");
                setType("");
                setKnowledge([]);
              }}
            >
              全部单元
            </button>
            {meta.units.map((u) => (
              <button
                key={String(u.unit)}
                type="button"
                className={[styles.chip, String(unit) === String(u.unit) ? styles.chipOn : ""].join(" ")}
                onClick={() => {
                  setUnit(u.unit);
                  setType("");
                  setKnowledge([]);
                }}
              >
                {u.label}
                <span className={styles.chipCount}>{u.count}</span>
              </button>
            ))}
          </div>
        </section>

        <section className={styles.card}>
          <h2 className={styles.sectionTitle}>2. 选题型（可选）</h2>
          <div className={styles.chipGrid}>
            <button
              type="button"
              className={[styles.chip, type === "" ? styles.chipOn : ""].join(" ")}
              onClick={() => setType("")}
            >
              全部题型
            </button>
            {meta.types.map((t) => (
              <button
                key={t.type}
                type="button"
                className={[styles.chip, type === t.type ? styles.chipOn : ""].join(" ")}
                onClick={() => setType(t.type)}
              >
                {t.label}
                <span className={styles.chipCount}>{t.count}</span>
              </button>
            ))}
          </div>
        </section>

        <section className={styles.card}>
          <h2 className={styles.sectionTitle}>3. 知识点（可多选）</h2>
          <p className={styles.hint}>不选表示不限。选项会跟着单元变化。</p>
          <div className={styles.chipGrid}>
            {meta.knowledgePoints.map((k) => {
              const on = knowledge.includes(k.name);
              return (
                <button
                  key={k.name}
                  type="button"
                  className={[styles.chip, on ? styles.chipOn : ""].join(" ")}
                  onClick={() => toggleKnowledge(k.name)}
                  aria-pressed={on}
                >
                  {k.name}
                  <span className={styles.chipCount}>{k.count}</span>
                </button>
              );
            })}
          </div>
          {knowledge.length ? (
            <button type="button" className={styles.linkBtn} onClick={() => setKnowledge([])}>
              清空知识点
            </button>
          ) : null}
        </section>

        <section className={styles.card}>
          <h2 className={styles.sectionTitle}>4. 每次大约几题</h2>
          <div className={styles.chipGrid}>
            {COUNT_PRESETS.map((n) => (
              <button
                key={n}
                type="button"
                className={[styles.chip, count === n ? styles.chipOn : ""].join(" ")}
                onClick={() => setCount(n)}
              >
                {n} 题
              </button>
            ))}
          </div>
          <p className={styles.hint}>
            阅读 / 完形会整组出来（短文 + 下面全部小题），所以实际题数可能略多一点。
          </p>
        </section>

        <div className={styles.startBar}>
          <div className={styles.matchInfo}>
            {meta.matched > 0 ? (
              <>
                符合条件 <strong>{meta.matched}</strong> 题，可以出题
              </>
            ) : (
              <>没有符合条件的题，换个筛选试试</>
            )}
          </div>
          <button
            type="button"
            className={styles.primaryBtn}
            disabled={meta.matched === 0}
            onClick={onStart}
          >
            开始出题
          </button>
        </div>
      </div>
    );
  }

  if (phase.status === "done") {
    const score = results.filter((r) => r.correct).length;
    const wrongs = results.filter((r) => !r.correct);
    const perfect = score === results.length && results.length > 0;
    return (
      <div className={styles.panel}>
        <header className={[styles.hero, styles.resultHero].join(" ")}>
          <p className={styles.eyebrow}>{sessionLabel || phase.label}</p>
          <h1 className={styles.title}>{perfect ? "全对！太棒了" : "本组成绩"}</h1>
          <p className={styles.scoreLine}>
            <span className={styles.scoreNum}>{score}</span>
            <span className={styles.scoreDen}> / {results.length}</span>
          </p>
          <p className={styles.subtitle}>
            {perfect
              ? "这组都过关了，可以换个单元或知识点再冲一波。"
              : "下面是错题回顾。可以只重练错题，也可以回筛选再来一组。"}
          </p>
        </header>

        {wrongs.length ? (
          <section className={styles.card}>
            <h2 className={styles.sectionTitle}>错题回顾（{wrongs.length}）</h2>
            <ul className={styles.wrongList}>
              {wrongs.map((r) => (
                <li key={r.question.id} className={styles.wrongItem}>
                  <p className={styles.wrongStem}>
                    <Stem text={r.question.stem} />
                  </p>
                  <p className={styles.wrongMeta}>
                    你的答案：{r.userAnswer || "（空）"}
                  </p>
                  <p className={styles.wrongMeta}>
                    参考：{answerText(r.question)}
                  </p>
                  {r.question.explanation ? (
                    <p className={styles.explain}>讲解：{r.question.explanation}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className={styles.resultActions}>
          {wrongs.length ? (
            <button type="button" className={styles.primaryBtn} onClick={onRetryWrong}>
              重练本次错题
            </button>
          ) : null}
          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={() => {
              resetRuntime();
              setPhase({ status: "setup" });
            }}
          >
            再来一组
          </button>
        </div>
      </div>
    );
  }

  // doing
  const item = phase.items[phase.step];
  const qs = stepQuestions(item);
  const checked = checkedSteps.has(phase.step);
  const allFilled = qs.every((q) => String(answers[q.id] || "").trim() !== "");
  const selfPending =
    checked && qs.some((q) => answerMode(q) === "self" && selfMarks[q.id] === undefined);
  const totalCount = countQuestionsInItems(phase.items);
  const doneCount = results.length;
  const stepProgress = ((phase.step + (checked ? 0.5 : 0)) / phase.items.length) * 100;

  const record = (q, ok) => {
    if (recorded.current.has(q.id)) return;
    recorded.current.add(q.id);
    saveAnswers([{ q, value: answers[q.id] || "", correct: ok }]);
  };

  const submitStep = () => {
    qs.forEach((q) => {
      if (answerMode(q) !== "self") record(q, gradeQuestion(q, answers[q.id] || ""));
    });
    setCheckedSteps((prev) => new Set(prev).add(phase.step));
  };

  const nextStep = () => {
    const stepResults = qs.map((q) => {
      const mode = answerMode(q);
      const value = answers[q.id] || "";
      const correct = gradeQuestion(q, value, selfMarks[q.id]);
      let userAnswer = value;
      if (mode === "choice" && value !== "") {
        const opt = q.options[Number(value)];
        userAnswer = opt ? `${opt.key}. ${opt.text}` : value;
      }
      return { question: q, correct, userAnswer };
    });
    const all = [...results, ...stepResults];
    setResults(all);
    if (phase.step + 1 >= phase.items.length) {
      setPhase({ status: "done", label: phase.label, items: phase.items });
    } else {
      setPhase({ ...phase, step: phase.step + 1 });
    }
  };

  return (
    <div className={styles.panel}>
      <HistoryError />
      <div className={styles.progressWrap} aria-label="练习进度">
        <div className={styles.progressMeta}>
          <span>{phase.label}</span>
          <span>
            第 {phase.step + 1}/{phase.items.length} 步 · 已记分 {doneCount}/{totalCount} 题
          </span>
        </div>
        <div className={styles.progressBar}>
          <div className={styles.progressFill} style={{ width: `${Math.min(100, stepProgress)}%` }} />
        </div>
      </div>

      {item.kind === "group" ? (
        <section className={[styles.card, styles.passageCard].join(" ")}>
          <div className={styles.passageHead}>
            <span className={styles.passageBadge}>先读原文</span>
            <span className={styles.hint}>
              这一组共 {item.questions.length} 小题，短文和题目在一起
              {item.focusIds ? `（本次重练其中 ${qs.length} 题）` : ""}
            </span>
          </div>
          <div className={styles.passageBody}>
            {String(item.passage.passage)
              .split(/\n+/)
              .map((para, i) => (
                <p key={i}>
                  <Stem text={para} />
                </p>
              ))}
          </div>
        </section>
      ) : null}

      <div className={styles.stepQuestions}>
        {qs.map((q, i) => (
          <QuestionView
            key={q.id}
            q={q}
            indexLabel={qs.length > 1 ? `${i + 1}.` : null}
            value={answers[q.id] || ""}
            onChange={(v) => setAnswers((prev) => ({ ...prev, [q.id]: v }))}
            checked={checked}
            selfMark={selfMarks[q.id] === undefined ? null : selfMarks[q.id]}
            onSelfMark={(ok) => { record(q, ok); setSelfMarks((prev) => ({ ...prev, [q.id]: ok })); }}
          />
        ))}
      </div>

      <div className={styles.startBar}>
        {!checked ? (
          <button
            type="button"
            className={styles.primaryBtn}
            disabled={!allFilled}
            onClick={submitStep}
          >
            {allFilled ? "提交看对错" : "先把这步答完"}
          </button>
        ) : (
          <button
            type="button"
            className={styles.primaryBtn}
            disabled={selfPending}
            onClick={nextStep}
          >
            {selfPending
              ? "先对照参考答案点一下对错"
              : phase.step + 1 >= phase.items.length
                ? "完成，看得分"
                : "下一题"}
          </button>
        )}
        <button
          type="button"
          className={styles.linkBtn}
          onClick={() => {
            if (typeof window !== "undefined" && window.confirm("确定退出这组练习？已批改的答题记录会保留，下次可以继续看。")) {
              resetRuntime();
              setPhase({ status: "setup" });
            }
          }}
        >
          退出回筛选
        </button>
      </div>
    </div>
  );
}
