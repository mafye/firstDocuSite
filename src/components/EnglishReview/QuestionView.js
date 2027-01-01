import React from "react";
import Stem, { optionStemText } from "./Stem";
import { TYPE_LABELS } from "./bank";
import {
  answerMode,
  answerText,
  checkFill,
  correctOptionIndex,
} from "./grade";
import styles from "./styles.module.css";

export default function QuestionView({
  q,
  value,
  onChange,
  checked,
  selfMark,
  onSelfMark,
  indexLabel,
}) {
  const mode = answerMode(q);
  const rightIdx = correctOptionIndex(q);
  const chosenIdx = value === "" || value == null ? null : Number(value);
  const isCorrect =
    mode === "choice"
      ? chosenIdx === rightIdx
      : mode === "judge"
        ? value === q.answer
        : mode === "fill"
          ? checkFill(q, value || "")
          : selfMark === true;

  return (
    <div className={styles.questionCard}>
      <p className={styles.stem}>
        {indexLabel ? <span className={styles.qIndex}>{indexLabel}</span> : null}
        <span className={styles.typeTag}>{TYPE_LABELS[q.type] || q.type}</span>{' '}
        <Stem text={q.stem} />
      </p>
      {q.image_desc ? <p className={styles.imageDesc}>图：{q.image_desc}</p> : null}

      {mode === "choice" ? (
        <div className={styles.options} role="listbox" aria-label="选项">
          {q.options.map((o, oi) => {
            const isChosen = chosenIdx === oi;
            const isRight = checked && oi === rightIdx;
            const isWrong = checked && isChosen && oi !== rightIdx;
            return (
              <button
                key={o.key}
                type="button"
                role="option"
                aria-selected={isChosen}
                disabled={checked}
                className={[
                  styles.option,
                  isChosen ? styles.chosen : "",
                  isRight ? styles.right : "",
                  isWrong ? styles.wrong : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => onChange(String(oi))}
              >
                <span className={styles.optionKey}>{o.key}</span>
                <span className={styles.optionText}>
                  <Stem text={optionStemText(o)} />
                </span>
                {isRight ? <span className={styles.mark}>✓</span> : null}
                {isWrong ? <span className={styles.mark}>✗</span> : null}
              </button>
            );
          })}
        </div>
      ) : null}

      {mode === "judge" ? (
        <div className={styles.judgeRow}>
          {[
            { v: "T", label: "T（对）" },
            { v: "F", label: "F（错）" },
          ].map(({ v, label }) => {
            const isChosen = value === v;
            const isRight = checked && v === q.answer;
            const isWrong = checked && isChosen && v !== q.answer;
            return (
              <button
                key={v}
                type="button"
                disabled={checked}
                className={[
                  styles.option,
                  styles.judgeBtn,
                  isChosen ? styles.chosen : "",
                  isRight ? styles.right : "",
                  isWrong ? styles.wrong : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => onChange(v)}
              >
                {label}
                {isRight ? " ✓" : isWrong ? " ✗" : ""}
              </button>
            );
          })}
        </div>
      ) : null}

      {mode === "fill" ? (
        <input
          className={styles.input}
          type="text"
          value={value || ""}
          disabled={checked}
          placeholder={Array.isArray(q.answer) ? "几个空用空格或 / 分开写" : "在这里写答案"}
          onChange={(e) => onChange(e.target.value)}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
        />
      ) : null}

      {mode === "self" ? (
        <textarea
          className={[styles.input, styles.textarea].join(" ")}
          value={value || ""}
          disabled={checked}
          placeholder="先自己写一写，提交后对照参考答案"
          rows={q.type === "writing" ? 6 : 3}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : null}

      {checked ? (
        <div className={[styles.feedback, isCorrect || (mode === "self" && selfMark === null) ? styles.feedbackOk : styles.feedbackBad].join(" ")}>
          {mode === "self" ? (
            <>
              <p className={styles.feedbackTitle}>
                {selfMark == null
                  ? "对照参考答案，你觉得自己写对了吗？"
                  : selfMark
                    ? "记为答对"
                    : "记为还要改"}
              </p>
              <p className={styles.refAnswer}>
                参考答案：{answerText(q)}
              </p>
              {selfMark == null ? (
                <div className={styles.selfActions}>
                  <button type="button" className={styles.selfOk} onClick={() => onSelfMark(true)}>
                    我对了
                  </button>
                  <button type="button" className={styles.selfBad} onClick={() => onSelfMark(false)}>
                    还要改
                  </button>
                </div>
              ) : null}
            </>
          ) : (
            <>
              <p className={styles.feedbackTitle}>
                {isCorrect ? "答对了！" : "再看看～"}
              </p>
              {!isCorrect ? (
                <p className={styles.refAnswer}>正确答案：{answerText(q)}</p>
              ) : null}
            </>
          )}
          {q.explanation ? <p className={styles.explain}>讲解：{q.explanation}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
