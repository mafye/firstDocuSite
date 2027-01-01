import React, {useState} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import HomepageFeatures from '@site/src/components/HomepageFeatures';

import styles from './index.module.css';

const CATEGORIES = [
  {
    to: '/docs/category/小学生好词好句集锦',
    tint: 'tintBlue',
    title: '好词好句集锦',
    meta: '9 大篇章 · 200 多篇',
    desc: '人物、描景、记事、抒情、状物、议论、想象、应用文、读观有感。写作文卡住时，按主题找好词好句。',
    linkText: '打开集锦',
  },
  {
    to: '/docs/category/四上期末复习',
    tint: 'tintGreen',
    title: '四上期末复习',
    meta: '四年级上册 · 语文 + 数学',
    desc: '沪教版知识点汇总，配例题和“想一想”。考前按顺序过一遍，哪里不会补哪里。',
    linkText: '开始复习',
  },
  {
    to: '/docs/category/四下期末复习',
    tint: 'tintPeach',
    title: '四下期末复习',
    meta: '四年级下册 · 语文',
    desc: '字词与园地、背诵默写、课文知识点，分课整理。每天复习一小块，期末不慌。',
    linkText: '开始复习',
  },
  {
    to: '/english-review',
    tint: 'tintBlue',
    title: '英语期末复习',
    meta: '五年级上 · 一卷搞定 · 1160 题',
    desc: '按单元、题型、知识点出题。阅读短文和题目整组练，答完当场看对错，适合期末冲刺。',
    linkText: '开始练习',
  },
];

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();
  const [q, setQ] = useState('');
  return (
    <header className={styles.heroBanner}>
      <div className="container">
        <img src="/img/logo.svg" alt="HULU 葫芦学堂" className={styles.heroLogo} />
        <h1 className="hero__title">{siteConfig.title}</h1>
        <p className="hero__subtitle">{siteConfig.tagline}</p>
        <form
          className={styles.heroSearch}
          onSubmit={(e) => {
            e.preventDefault();
            const query = q.trim();
            window.location.href = query ? `/search?q=${encodeURIComponent(query)}` : '/search';
          }}>
          <input
            type="search"
            value={q}
            placeholder="搜好词好句、搜复习资料，比如：春天"
            aria-label="搜索全站内容"
            onChange={(e) => setQ(e.target.value)}
          />
          <button type="submit" className="button button--primary button--lg">
            搜索
          </button>
        </form>
        <div className={styles.buttons}>
          <Link className="button button--primary button--lg" to="/docs/intro">
            开始学习
          </Link>
          <Link
            className="button button--secondary button--lg"
            to="/docs/category/小学生好词好句集锦">
            好词好句
          </Link>
        </div>
        <p className={styles.heroStats}>
          <span><strong>200+</strong> 篇好词好句</span>
          <span><strong>9</strong> 大篇章</span>
          <span><strong>四上 · 四下</strong> 期末复习</span>
          <span>免费查阅</span>
        </p>
      </div>
    </header>
  );
}

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={`欢迎来到${siteConfig.title}`}
      description="葫芦学堂 - 小学生语文学习站：好词好句集锦、四年级上下册期末复习，随查随用">
      <HomepageHeader />
      <main>
        <section className={styles.section}>
          <div className="container">
            <h2 className={styles.sectionTitle}>站里有什么</h2>
            <p className={styles.sectionSubtitle}>三大栏目，按需取用，都是给小学生准备的语文资料。</p>
            <div className={styles.updates}>
              {CATEGORIES.map((c) => (
                <div key={c.title} className={clsx(styles.updateItem, styles[c.tint])}>
                  <h3>{c.title}</h3>
                  <p className={styles.cardMeta}>{c.meta}</p>
                  <p>{c.desc}</p>
                  <Link to={c.to}>{c.linkText} →</Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        <HomepageFeatures />

        <section className={styles.section}>
          <div className="container">
            <h2 className={styles.sectionTitle}>怎么用本站</h2>
            <div className={styles.steps}>
              <div className={styles.stepItem}>
                <span className={styles.stepNum}>1</span>
                <h3>找内容</h3>
                <p>顶部点「课程文档」按分类找，或者直接搜索关键词。</p>
              </div>
              <div className={styles.stepItem}>
                <span className={styles.stepNum}>2</span>
                <h3>每天读 1–2 篇</h3>
                <p>每篇都不长，读到好句子就抄到自己的积累本上。</p>
              </div>
              <div className={styles.stepItem}>
                <span className={styles.stepNum}>3</span>
                <h3>写进作文里</h3>
                <p>写作文时回来翻一翻，把积累的好词好句用上去。</p>
              </div>
            </div>
          </div>
        </section>

        <section className={clsx(styles.section, styles.sectionCta)}>
          <div className="container">
            <h2 className={styles.sectionTitle}>先从一篇好词好句开始</h2>
            <p className={styles.sectionSubtitle}>比如搜「春天」，看看别人怎么写春天的花草和风。</p>
            <div className={styles.callToAction}>
              <Link className="button button--primary button--lg" to="/search?q=%E6%98%A5%E5%A4%A9">
                搜「春天」试试
              </Link>
              <Link className="button button--secondary button--lg" to="/docs/intro">
                看看课程首页
              </Link>
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}
