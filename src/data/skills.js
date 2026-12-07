// 專長標籤清單：使用者只能從這份清單選，讓標籤用字一致
// 公司假資料（companies.json）裡出現的技能都要在這份清單裡

export const SKILLS = [
  // 程式語言
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C', 'C++', 'C#', 'Go', 'PHP',
  'Ruby', 'Swift', 'Kotlin', 'R', 'SQL', 'HTML', 'CSS',
  // 框架與工具
  'React', 'Vue', 'Angular', 'Next.js', 'Node.js', 'Express', 'Django', 'Flask',
  'Spring Boot', 'Unity', 'Git', 'Docker', 'Kubernetes', 'Linux', 'AWS', 'GCP',
  'Azure', 'Selenium', '自動化測試', 'Jira', '演算法', '嵌入式系統', 'PLC',
  // 資料分析
  'Excel', 'Power BI', 'Tableau', 'Minitab', '統計分析', '數據分析', '數據整理',
  '機器學習',
  // 設計與影音
  'Figma', 'Photoshop', 'Illustrator', 'InDesign', 'Canva', 'Premiere',
  'After Effects', 'Blender', '3D 建模', 'UI 設計', '使用者研究', 'Prototype',
  '排版', '攝影', '腳本企劃',
  // 行銷與營運
  'SEO', 'Google Ads', 'Meta 廣告', 'GA4', '社群經營', '文案撰寫', '活動企劃',
  '電商平台', '品牌行銷',
  // 管理與商業
  '需求分析', '專案管理', '溝通協調', '簡報製作', '客戶經營', '顧客服務',
  '門市管理', '排班', '採購議價', '供應鏈管理', '倉儲管理', 'ERP', '風險分析',
  '文件管理', '電腦文書', '品質管理', 'ISO 9001',
  // 證照與語言
  '金融證照', '保險證照', '英文', '日文',
  // 產業專業
  '製程改善', '設備維護', '機構設計', '實驗操作', '醫材法規', '醫療知識',
  '食品衛生', '食品科學', '配方開發', '烹飪', '菜單設計', '課程設計', '教學經驗',
  '遊戲設計', '數值平衡',
]

// 常見別名（小寫）→ 清單裡的正式名稱
export const ALIASES = {
  js: 'JavaScript',
  ts: 'TypeScript',
  py: 'Python',
  node: 'Node.js',
  nodejs: 'Node.js',
  'react.js': 'React',
  reactjs: 'React',
  'vue.js': 'Vue',
  vuejs: 'Vue',
  nextjs: 'Next.js',
  'c sharp': 'C#',
  csharp: 'C#',
  cpp: 'C++',
  golang: 'Go',
  k8s: 'Kubernetes',
  ps: 'Photoshop',
  ai: 'Illustrator',
  pr: 'Premiere',
  ae: 'After Effects',
  pm: '專案管理',
  ga: 'GA4',
  'google analytics': 'GA4',
  fb廣告: 'Meta 廣告',
  facebook廣告: 'Meta 廣告',
  powerbi: 'Power BI',
  ml: '機器學習',
  ui: 'UI 設計',
  ux: '使用者研究',
  english: '英文',
  japanese: '日文',
  word: '電腦文書',
  office: '電腦文書',
}

// 依輸入文字找出符合的專長：名稱包含輸入文字，或別名包含輸入文字
export function searchSkills(text, exclude = [], limit = 8) {
  const k = text.trim().toLowerCase()
  if (!k) return []

  const found = new Set()
  for (const skill of SKILLS) {
    if (skill.toLowerCase().includes(k)) found.add(skill)
  }
  for (const [alias, skill] of Object.entries(ALIASES)) {
    if (alias.includes(k)) found.add(skill)
  }

  // 排序：完全符合（含別名）> 開頭符合 > 其他；同級的短的排前面
  // 例如打 js 時 JavaScript 排第一，打 java 時 Java 排在 JavaScript 前
  function rank(skill) {
    const s = skill.toLowerCase()
    if (s === k || ALIASES[k] === skill) return 0
    if (s.startsWith(k)) return 1
    return 2
  }

  return [...found]
    .filter((s) => !exclude.includes(s))
    .sort((a, b) => rank(a) - rank(b) || a.length - b.length)
    .slice(0, limit)
}
