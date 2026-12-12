import React, {useEffect, useMemo, useState} from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import styles from './search.module.css';

const HOT_WORDS = ['春天', '妈妈', '背诵', '四年级', '描写', '月亮', '运动会'];

function readQuery() {
  if (typeof window === 'undefined') return '';
  return new URLSearchParams(window.location.search).get('q') || '';
}

export default function SearchPage() {
  const [index, setIndex] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    setQuery(readQuery());
    fetch('/search-index.json')
      .then((res) => {
        if (!res.ok) throw new Error('index not found');
        return res.json();
      })
      .then((data) => setIndex(data.items || []))
      .catch(() => setLoadError(true));
  }, []);

  const results = useMemo(() => {
    const q = query.trim();
    if (!index || q.length === 0) return [];
    const terms = q.split(/\s+/);
    const scored = index
      .map((item) => {
        const hay = `${item.title} ${item.category} ${item.excerpt}`;
        if (!terms.every((t) => hay.includes(t))) return null;
        const inTitle = terms.filter((t) => item.title.includes(t)).length;
        return {item, score: inTitle * 2 + terms.length};
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score);
    return scored.slice(0, 50).map((s) => s.item);
  }, [index, query]);

  const searched = query.trim().length > 0;

  return (
    <Layout title="站内搜索" description="搜索葫芦学堂全部学习内容：好词好句、期末复习">
      <div className="container margin-vert--lg">
        <div className={styles.searchHeader}>
          <h1>站内搜索</h1>
          <p>搜全站 {index ? `${index.length} 篇` : ''}学习内容：好词好句、期末复习。输入关键词，比如「春天」「妈妈」「背诵」。</p>
        </div>

        <form
          className={styles.searchBox}
          onSubmit={(e) => {
            e.preventDefault();
            if (typeof window !== 'undefined') {
              const url = new URL(window.location.href);
              url.searchParams.set('q', query.trim());
              window.history.replaceState(null, '', url.toString());
            }
          }}>
          <input
            type="search"
            value={query}
            autoFocus
            placeholder="输入关键词搜索，比如：春天"
            aria-label="搜索全站内容"
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="button button--primary">
            搜索
          </button>
        </form>

        <div className={styles.hotWords}>
          <span>热门搜索：</span>
          {HOT_WORDS.map((w) => (
            <button key={w} type="button" onClick={() => setQuery(w)}>
              {w}
            </button>
          ))}
        </div>

        {loadError && (
          <p className={styles.notice}>搜索索引暂时加载失败，请刷新页面再试；也可以直接从左侧「课程文档」目录查找。</p>
        )}

        {!loadError && index === null && <p className={styles.notice}>正在加载搜索索引…</p>}

        {index !== null && !searched && (
          <p className={styles.notice}>输入关键词后，这里会列出匹配的文章，标题命中排在前面。</p>
        )}

        {index !== null && searched && (
          <div className={styles.results}>
            <p className={styles.count}>
              「{query.trim()}」找到 {results.length} 篇{results.length >= 50 ? '（只显示前 50 篇）' : ''}
            </p>
            {results.length === 0 ? (
              <p className={styles.notice}>
                没找到相关内容。试试换个词，比如只搜「春天」不搜「春天的花」，或者去「课程文档」里按分类找。
              </p>
            ) : (
              <ul className={styles.resultList}>
                {results.map((item) => (
                  <li key={item.url} className={styles.resultItem}>
                    <Link to={item.url}>
                      <span className={styles.resultCategory}>{item.category}</span>
                      <span className={styles.resultTitle}>{item.title}</span>
                      <span className={styles.resultExcerpt}>{item.excerpt}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
