import React, { useEffect, useState } from "react";
import { answerMode, answerText } from "./grade";
import styles from "./AnswerHistory.module.css";

const KEY = "hulu-english-review-answers-v1";
const EVENT = "hulu-english-review-answers-change";
let unsaved = null;

function readRecords() {
  if (unsaved) return unsaved;
  if (typeof window === "undefined") return {};
  const raw = window.localStorage.getItem(KEY);
  if (!raw) return {};
  const data = JSON.parse(raw);
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Invalid answer history");
  }
  return data;
}

function notify() {
  window.dispatchEvent(new Event(EVENT));
}

export function saveAnswers(entries) {
  if (!entries.length || typeof window === "undefined") return;
  let next;
  let unreadable = false;
  try {
    next = Object.assign({}, readRecords());
  } catch (e) {
    next = {};
    unreadable = true;
  }
  for (const { q, value, correct } of entries) {
    const previous = next[q.id] || {};
    let userAnswer = value == null ? "" : String(value);
    if (answerMode(q) === "choice" && userAnswer !== "") {
      const opt = (q.options || [])[Number(value)];
      if (opt) userAnswer = `${opt.key}. ${opt.text}`;
    }
    if (answerMode(q) === "self" && !userAnswer.trim()) {
      userAnswer = correct ? "自己判断：对了" : "自己判断：还要改";
    }
    next[q.id] = {
      correct: !!correct,
      userAnswer,
      attempts: (Number(previous.attempts) || 0) + 1,
      wrongAttempts: (Number(previous.wrongAttempts) || 0) + (!correct ? 1 : 0),
      updatedAt: Date.now(),
    };
  }
  try {
    if (unreadable) throw new Error("Unreadable answer history");
    window.localStorage.setItem(KEY, JSON.stringify(next));
    unsaved = null;
  } catch (e) {
    unsaved = next;
  }
  notify();
}

export default function AnswerHistory({ questions, passages, Stem, unitLabel, onRetry }) {
  const [records, setRecords] = useState({});
  const [error, setError] = useState(false);
  const [tab, setTab] = useState("wrong");
  const [limit, setLimit] = useState(10);

  useEffect(() => {
    const sync = () => {
      try {
        setRecords(readRecords());
        setError(!!unsaved);
      } catch (e) {
        setError(true);
      }
    };
    const storage = (e) => {
      if (e.key === KEY || e.key === null) sync();
    };
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", storage);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", storage);
    };
  }, []);

  const all = questions
    .filter((q) => records[q.id] && typeof records[q.id].correct === "boolean")
    .sort((a, b) => (records[b.id].updatedAt || 0) - (records[a.id].updatedAt || 0));
  const wrong = all.filter((q) => !records[q.id].correct);
  const correctCount = all.length - wrong.length;

  if (!all.length && !error) return null;

  const visible = tab === "wrong" ? wrong : all;

  const retry = () => {
    const wanted = wrong.slice(0, 10).map((q) => q.id);
    onRetry(wanted);
  };

  const clear = () => {
    if (!window.confirm("确定清空这个浏览器里的全部英语答题记录吗？清空后无法恢复。")) return;
    try {
      window.localStorage.removeItem(KEY);
      unsaved = null;
      setRecords({});
      setError(false);
      notify();
    } catch (e) {
      setError(true);
    }
  };

  return (
    <section className={styles.history} aria-label="我的答题记录">
      <details>
        <summary className={styles.summary}>
          <span>我的答题记录</span>
          <span className={styles.counts}>
            做过 {all.length} 题 · 待复习错题 {wrong.length} 题
          </span>
        </summary>
        <div className={styles.body}>
          <p className={styles.note}>
            记录保存在当前浏览器，换设备不会同步。最近一次答对 {correctCount} 题。错题答对后会移出待复习列表。
          </p>
          <div className={styles.actions}>
            {wrong.length > 0 ? (
              <button type="button" className={styles.primary} onClick={retry}>
                {wrong.length > 10 ? "重练最近 10 道错题" : "重练已保存的错题"}
              </button>
            ) : null}
            <button
              type="button"
              className={tab === "wrong" ? styles.selected : styles.secondary}
              aria-pressed={tab === "wrong"}
              onClick={() => { setTab("wrong"); setLimit(10); }}
            >
              错题（{wrong.length}）
            </button>
            <button
              type="button"
              className={tab === "all" ? styles.selected : styles.secondary}
              aria-pressed={tab === "all"}
              onClick={() => { setTab("all"); setLimit(10); }}
            >
              全部记录（{all.length}）
            </button>
          </div>
          {visible.length === 0 ? <p>现在没有待复习的错题。</p> : null}
          <ul className={styles.list}>
            {visible.slice(0, limit).map((q) => {
              const r = records[q.id];
              const p = q.group_id ? passages.find((x) => x.id === q.group_id) : null;
              return (
                <li key={q.id} className={styles.item}>
                  <div className={styles.meta}>
                    {unitLabel(q.unit)} ·{" "}
                    <strong className={r.correct ? styles.ok : styles.bad}>
                      {r.correct ? "最近一次答对" : "最近一次答错"}
                    </strong>
                    {r.wrongAttempts ? ` · 累计答错 ${r.wrongAttempts} 次` : ""}
                  </div>
                  {p ? (
                    <details className={styles.passage}>
                      <summary>查看原文</summary>
                      <div><Stem text={p.passage} /></div>
                    </details>
                  ) : null}
                  <p className={styles.stem}><Stem text={q.stem} /></p>
                  {q.image_desc ? <p>图：{q.image_desc}</p> : null}
                  <p>你的答案：{r.userAnswer || "（空）"}</p>
                  <p>参考答案：{answerText(q)}</p>
                  {q.explanation ? <p>讲解：{q.explanation}</p> : null}
                </li>
              );
            })}
          </ul>
          {visible.length > limit ? (
            <button type="button" className={styles.secondary} onClick={() => setLimit((n) => n + 10)}>
              显示更多
            </button>
          ) : null}
          <div className={styles.clear}>
            <button type="button" className={styles.text} onClick={clear}>清空答题记录</button>
          </div>
        </div>
      </details>
      {error ? (
        <div className={styles.error} role="alert">
          浏览器暂时无法保存或读取答题记录，刷新后记录可能会丢失。
          {!all.length ? (
            <button type="button" className={styles.text} onClick={clear}>清空答题记录</button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

export function HistoryError() {
  const [error, setError] = useState(!!unsaved);
  useEffect(() => {
    const sync = () => {
      try {
        readRecords();
        setError(!!unsaved);
      } catch (e) {
        setError(true);
      }
    };
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  return error ? (
    <p className={styles.error} role="alert">浏览器暂时无法保存答题记录，刷新后记录可能会丢失。</p>
  ) : null;
}
