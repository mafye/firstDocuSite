require('dotenv').config();

// @ts-check
// Note: type annotations allow type checking and IDEs autocompletion

const lightCodeTheme = require('prism-react-renderer/themes/github');
const darkCodeTheme = require('prism-react-renderer/themes/dracula');

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: '葫芦学堂',
  tagline: '小学生语文学习站 · 好词好句与期末复习，随查随用',
  favicon: 'img/favicon.svg',

  // Set the production url of your site here
  url: 'https://first-docu-site.vercel.app',
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: '/',

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'mafye', // Usually your GitHub org/user name.
  projectName: 'firstDocuSite', // Usually your repo name.

  onBrokenLinks: 'warn',
  onBrokenMarkdownLinks: 'warn',

  // Even if you don't use internalization, you can use this field to set useful
  // metadata like html lang. For example, if your site is Chinese, you may want
  // to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'zh-Hans',
    locales: ['zh-Hans'],
    localeConfigs: {
      'zh-Hans': {
        label: '简体中文',
        direction: 'ltr',
      },
    },
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          editUrl:
            'https://github.com/mafye/firstDocuSite/tree/main/',
        },
        // 博客已下线：本站是学习资料站，不再保留 Docusaurus 示例博客。
        blog: false,
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      // Replace with your project's social card
      image: 'img/logo.svg',
      colorMode: {
        defaultMode: 'light',
        respectPrefersColorScheme: false,
      },
      navbar: {
        title: '葫芦学堂',
        logo: {
          alt: 'HULU · 葫芦学堂',
          src: 'img/logo.svg',
          srcDark: 'img/logo-dark.svg',
        },
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'tutorialSidebar',
            position: 'left',
            label: '课程文档',
          },
          {to: '/search', label: '搜索', position: 'left'},
          {to: '/ai-tools', label: 'AI 学习工具', position: 'left'},
          {to: '/english-review', label: '英语期末复习', position: 'left'},
          {href: 'https://canvas.mazhiyao.cn', label: '教学画布', position: 'left'},
          {to: '/about', label: '关于我们', position: 'left'},
          {to: '/contact', label: '联系我们', position: 'left'},
          {
            href: 'https://github.com/mafye/firstDocuSite',
            label: 'GitHub',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: '学习内容',
            items: [
              {
                label: '课程首页',
                to: '/docs/intro',
              },
              {
                label: '好词好句集锦',
                to: '/docs/category/小学生好词好句集锦',
              },
              {
                label: '四上期末复习',
                to: '/docs/category/四上期末复习',
              },
              {
                label: '四下期末复习',
                to: '/docs/category/四下期末复习',
              },
              {
                label: '英语期末复习',
                to: '/english-review',
              },
            ],
          },
          {
            title: '工具',
            items: [
              {
                label: '站内搜索',
                to: '/search',
              },
              {
                label: 'AI 学习工具',
                to: '/ai-tools',
              },
              {
                label: '英语期末复习',
                to: '/english-review',
              },
              {
                label: '关于我们',
                to: '/about',
              },
              {
                label: '联系我们',
                to: '/contact',
              },
            ],
          },
          {
            title: '更多',
            items: [
              {
                label: 'GitHub 仓库',
                href: 'https://github.com/mafye/firstDocuSite',
              },
              {
                label: '问题反馈',
                href: 'https://github.com/mafye/firstDocuSite/issues',
              },
            ],
          },
        ],
        copyright: `版权所有 © ${new Date().getFullYear()} 葫芦学堂 · 小学生语文学习站`,
      },
      prism: {
        theme: lightCodeTheme,
        darkTheme: darkCodeTheme,
      },
    }),
};

module.exports = config;
