import antfu from '@antfu/eslint-config'

export default antfu({
  typescript: true,
  vue: true,
  // docs/ 与 content/ 是 Markdown 散文，其中的代码块是文章内容本身
  // （例如讲 debugger 检测的文章必然含 debugger 语句），不参与 lint
  ignores: ['docs/**', 'content/**'],
  rules: {
    // 配置了 vite 打包阶段会清除所有log
    'no-console': 'off',
  },
}, {
  files: ['pnpm-workspace.yaml'],
  rules: {
    // 这条规则要求补上 trustPolicy: no-downgrade / minimumReleaseAgeExcludePrune，
    // 但 no-downgrade 会拦下正常回退依赖版本的安装（实测 pnpm add 直接失败），
    // 所以只保留排序类检查。
    'pnpm/yaml-enforce-settings': 'off',
  },
})
