import React from 'react';
import Layout from '@theme/Layout';
import styles from './about.module.css';

export default function About() {
  return (
    <Layout
      title="关于我们"
      description="葫芦学堂 - 关于我们">
      <div className="container margin-vert--lg">
        <div className={styles.aboutSection}>
          <h1>关于葫芦学堂</h1>
          <p>
            葫芦学堂是一个为小学生整理的语文学习资料站，
            目前主要内容是四年级上下册期末复习资料和小学生好词好句集锦。
            本站由家长为孩子整理，免费查阅，不用注册。
          </p>

          <h2>站里有什么</h2>
          <p>
            好词好句集锦按人物、描景、记事、抒情、状物、议论、想象、应用文、
            读观有感分了 9 大篇章、200 多篇，写作文卡住时可以直接搜；
            期末复习按四年级上下册整理，语文、数学知识点配有例题，适合考前过一遍。
            「AI 学习工具」里还有智能学习助手和 AI 作文评改，写完作文可以对照着改。
          </p>

          <h2>给家长的话</h2>
          <p>
            每篇内容都不长，适合孩子每天读 1–2 篇，读到好句子抄到积累本上，
            写作文时再翻出来用。工具只是辅助，先让孩子自己思考，再看建议。
          </p>

          <h2>内容说明</h2>
          <p>
            资料整理自小学语文课本与公开的学习资料，仅供学习参考，内容会持续补充。
            如果发现错漏，或者想加某个栏目，欢迎到联系我们页反馈。
          </p>
        </div>
      </div>
    </Layout>
  );
}
