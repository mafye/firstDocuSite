import React from 'react';
import Layout from '@theme/Layout';
import styles from './contact.module.css';

export default function Contact() {
  return (
    <Layout
      title="联系我们"
      description="葫芦学堂 - 联系我们">
      <div className="container margin-vert--lg">
        <div className={styles.contactSection}>
          <h1>联系我们</h1>
          <p className={styles.intro}>
            葫芦学堂是个人整理的学习资料站，没有客服热线。
            内容纠错、想加的栏目、功能建议，都可以在 GitHub 上提 Issue，
            看到后会在空闲时间回复和处理。
          </p>

          <div className={styles.contactInfo}>
            <div className={styles.contactCard}>
              <h3>问题反馈</h3>
              <p>
                <a href="https://github.com/mafye/firstDocuSite/issues" target="_blank" rel="noreferrer">
                  GitHub Issues
                </a>
              </p>
              <p>内容有错、链接打不开、想加新栏目，都可以在这里提。</p>
            </div>

            <div className={styles.contactCard}>
              <h3>源码仓库</h3>
              <p>
                <a href="https://github.com/mafye/firstDocuSite" target="_blank" rel="noreferrer">
                  mafye/firstDocuSite
                </a>
              </p>
              <p>本站全部内容和代码都在这里，欢迎 Star 和提建议。</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
