import React from 'react';
import Layout from '@theme/Layout';
import EnglishPaperQuiz from '../components/EnglishReview/EnglishPaperQuiz';

export default function EnglishReviewPage() {
  return (
    <Layout
      title="英语期末复习"
      description="五年级上学期英语整卷练习：选单元、题型、知识点出题，当场批改，阅读理解整组呈现。">
      <main className="container margin-vert--lg">
        <EnglishPaperQuiz />
      </main>
    </Layout>
  );
}
