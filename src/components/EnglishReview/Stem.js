import React from "react";
import styles from "./styles.module.css";

/**
 * 题干/选项渲染：
 * - __word__ → 下划线（画线部分）
 * - ____ / ______ → 填空横线，不当成画线
 * - 完形里的 __1__ 这类编号空，显示成空位编号，不算发音画线
 */
export default function Stem({ text }) {
  if (text == null) return null;
  const source = String(text);

  // 先把 4 个及以上连续下划线保护成填空标记
  const blanks = [];
  let protectedText = source.replace(/_{4,}/g, (m) => {
    const token = `@@BLANK${blanks.length}@@`;
    blanks.push(m.length);
    return token;
  });

  // 再处理 __content__；纯数字 content（完形空号）单独样式
  const nodes = [];
  const re = /__([^_]+?)__/g;
  let last = 0;
  let match;
  let key = 0;
  while ((match = re.exec(protectedText)) !== null) {
    if (match.index > last) {
      nodes.push(...expandBlanks(protectedText.slice(last, match.index), blanks, key));
      key += 10;
    }
    const inner = match[1];
    if (/^\d+$/.test(inner)) {
      nodes.push(
        <span key={`b${key++}`} className={styles.clozeBlank}>
          ({inner})
        </span>,
      );
    } else {
      nodes.push(
        <u key={`u${key++}`} className={styles.underline}>
          {inner}
        </u>,
      );
    }
    last = match.index + match[0].length;
  }
  if (last < protectedText.length) {
    nodes.push(...expandBlanks(protectedText.slice(last), blanks, key));
  }
  return <>{nodes}</>;
}

function expandBlanks(chunk, blanks, keyBase) {
  const parts = chunk.split(/@@BLANK(\d+)@@/);
  const out = [];
  for (let i = 0; i < parts.length; i++) {
    if (i % 2 === 1) {
      const n = blanks[Number(parts[i])] || 6;
      out.push(
        <span
          key={`blank-${keyBase}-${i}`}
          className={styles.fillBlank}
          aria-hidden="true"
          style={{ minWidth: `${Math.min(12, Math.max(4, n))}ch` }}
        />,
      );
    } else if (parts[i]) {
      out.push(<span key={`t-${keyBase}-${i}`}>{parts[i]}</span>);
    }
  }
  return out;
}

/** 选项带 underlined 字段时，把画线片段包成 __xx__ 再交给 Stem。 */
export function optionStemText(option) {
  if (!option) return "";
  if (!option.underlined) return option.text || "";
  const text = option.text || "";
  const u = option.underlined;
  if (typeof option.underlined_at === "number") {
    return `${text.slice(0, option.underlined_at)}__${u}__${text.slice(option.underlined_at + u.length)}`;
  }
  const idx = text.indexOf(u);
  if (idx < 0) return text;
  return `${text.slice(0, idx)}__${u}__${text.slice(idx + u.length)}`;
}
