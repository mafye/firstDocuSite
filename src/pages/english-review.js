import React from 'react';
import Layout from '@theme/Layout';
import EnglishReview from '../components/EnglishReview';
import styles from './english-review.module.css';

export default function EnglishReviewPage() {
  return (
    <Layout
      title="英语期末复习"
      description="五年级上学期英语互动复习：按单元、题型、知识点出题，当场批改。阅读理解短文和题目整组练习。">
      <main className={styles.page}>
        <div className="container">
          <EnglishReview />
        </div>
      </main>
    </Layout>
  );
}
