import React from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

const ICONS = {
  book: (
    <svg viewBox="0 0 48 48" width="56" height="56" aria-hidden="true">
      <rect x="6" y="8" width="36" height="32" rx="5" fill="#2f55e6" />
      <path d="M24 12v24" stroke="#fff" strokeWidth="2.5" />
      <path d="M12 18h8M12 24h8M12 30h8M28 18h8M28 24h8M28 30h8" stroke="#c3d0fb" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  ),
  search: (
    <svg viewBox="0 0 48 48" width="56" height="56" aria-hidden="true">
      <circle cx="21" cy="21" r="13" fill="#7ba24e" />
      <circle cx="21" cy="21" r="7" fill="none" stroke="#fff" strokeWidth="2.5" />
      <path d="M31 31l9 9" stroke="#7ba24e" strokeWidth="4" strokeLinecap="round" />
    </svg>
  ),
  spark: (
    <svg viewBox="0 0 48 48" width="56" height="56" aria-hidden="true">
      <rect x="6" y="8" width="36" height="32" rx="5" fill="#b0562a" />
      <path d="M24 13l3.2 7.8L35 24l-7.8 3.2L24 35l-3.2-7.8L13 24l7.8-3.2z" fill="#f8e27a" />
    </svg>
  ),
};

const FeatureList = [
  {
    icon: 'book',
    title: '期末复习有重点',
    description: (
      <>
        四年级上下册语文、数学复习资料，按课文和知识点整理，
        考前翻一遍，哪里不会补哪里。
      </>
    ),
  },
  {
    icon: 'search',
    title: '好词好句随查随用',
    description: (
      <>
        200 多篇好词好句，按人物、景物、记事等 9 大篇章分类，
        写作文卡住时直接搜，搜到就能用。
      </>
    ),
  },
  {
    icon: 'spark',
    title: 'AI 工具帮一把',
    description: (
      <>
        智能学习助手可以问问题，AI 作文评改会给修改建议。
        先自己思考，再对照参考，效果更好。
      </>
    ),
  },
];

function Feature({icon, title, description}) {
  return (
    <div className={clsx('col col--4')}>
      <div className={styles.featureCard}>
        <div className="text--center">
          <span className={styles.featureIcon}>{ICONS[icon]}</span>
        </div>
        <div className="text--center padding-horiz--md">
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      </div>
    </div>
  );
}

export default function HomepageFeatures() {
  return (
    <section className={styles.features}>
      <div className="container">
        <h2 className={styles.featuresTitle}>为什么用葫芦学堂</h2>
        <div className="row">
          {FeatureList.map((props, idx) => (
            <Feature key={idx} {...props} />
          ))}
        </div>
      </div>
    </section>
  );
}
