import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'OpenClaw 日记',
  description: '普通人使用 OpenClaw 的每日记录',
  appearance: 'dark',
  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '日记', link: '/diary/' }
    ],
    sidebar: [
      {
        text: '日记',
        items: []
      }
    ],
    socialLinks: []
  }
})