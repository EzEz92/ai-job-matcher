// 產生 1000 筆虛構公司的假資料，輸出到 src/data/companies.json
// 執行方式：npm run gen:companies
// 使用固定的亂數種子，每次產生的內容都一樣；想要不同結果就改 SEED

import { writeFileSync } from 'node:fs'

const COUNT = 1000
const SEED = 42

// 簡單的可重複亂數（mulberry32）
let state = SEED
function random() {
  state |= 0
  state = (state + 0x6d2b79f5) | 0
  let t = Math.imul(state ^ (state >>> 15), 1 | state)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const pick = (arr) => arr[Math.floor(random() * arr.length)]
const randInt = (min, max) => min + Math.floor(random() * (max - min + 1))
function pickSome(arr, min, max) {
  const copy = [...arr]
  const result = []
  const n = Math.min(randInt(min, max), copy.length)
  for (let i = 0; i < n; i++) {
    result.push(copy.splice(Math.floor(random() * copy.length), 1)[0])
  }
  return result
}

// 公司名稱的前半段
const NAME_WORDS = [
  '星橋', '藍鯨', '雲端', '橘子', '綠洲', '晨光', '海風', '山嵐', '極光', '微光',
  '青松', '銀河', '金禾', '飛鳥', '大樹', '小象', '彩虹', '北辰', '南風', '東陽',
  '西湖', '光年', '原點', '新芽', '遠見', '樂活', '恆星', '流星', '月影', '日初',
  '向陽', '木蘭', '白鷺', '黑熊', '紅杉', '紫晶', '翠竹', '琥珀', '曙光', '浪花',
  '鯨躍', '青鳥', '雪松', '星火', '橡果', '長虹', '磐石', '藍海', '晴空', '春田',
  '秋楓', '冬陽', '夏荷', '鹿鳴', '鷹揚', '泉源', '海灣', '島嶼', '峰頂', '雲朵',
]

// 各產業：公司名稱後綴、簡介、可能的職缺（職稱、月薪範圍、技能池）
const INDUSTRIES = [
  {
    name: '軟體資訊',
    suffixes: ['科技', '軟體', '資訊', '數位'],
    intro: '專注於軟體開發與數位服務',
    jobs: [
      { title: '前端工程師', salary: [42000, 75000], skills: ['React', 'Vue', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'Git'] },
      { title: '後端工程師', salary: [48000, 85000], skills: ['Node.js', 'Java', 'Python', 'SQL', 'Docker', 'Git', 'Linux'] },
      { title: '全端工程師', salary: [55000, 95000], skills: ['React', 'Node.js', 'TypeScript', 'SQL', 'Docker', 'Git'] },
      { title: 'QA 測試工程師', salary: [38000, 60000], skills: ['自動化測試', 'Selenium', 'Python', 'Jira'] },
      { title: '產品經理', salary: [55000, 90000], skills: ['需求分析', 'Jira', 'Figma', '溝通協調'] },
    ],
  },
  {
    name: '電子製造',
    suffixes: ['電子', '半導體', '光電', '精密'],
    intro: '從事電子零組件研發與製造',
    jobs: [
      { title: '製程工程師', salary: [45000, 70000], skills: ['製程改善', '統計分析', 'Excel', 'Minitab'] },
      { title: '設備工程師', salary: [42000, 65000], skills: ['設備維護', 'PLC', '機構設計'] },
      { title: '韌體工程師', salary: [50000, 85000], skills: ['C', 'C++', '嵌入式系統', 'Linux'] },
      { title: '品保工程師', salary: [38000, 58000], skills: ['ISO 9001', '品質管理', 'Excel'] },
    ],
  },
  {
    name: '金融保險',
    suffixes: ['金融', '投資', '保險', '證券'],
    intro: '提供投資理財與保險規劃服務',
    jobs: [
      { title: '理財專員', salary: [35000, 60000], skills: ['金融證照', '客戶經營', '溝通協調'] },
      { title: '風險管理專員', salary: [48000, 75000], skills: ['風險分析', 'Excel', 'SQL', '統計分析'] },
      { title: '資料分析師', salary: [48000, 80000], skills: ['Python', 'SQL', 'Excel', 'Power BI', '統計分析'] },
      { title: '保險業務', salary: [32000, 55000], skills: ['保險證照', '客戶經營', '溝通協調'] },
    ],
  },
  {
    name: '餐飲服務',
    suffixes: ['餐飲', '食品', '咖啡', '烘焙'],
    intro: '經營連鎖餐飲與食品品牌',
    jobs: [
      { title: '門市店長', salary: [36000, 52000], skills: ['門市管理', '排班', '顧客服務'] },
      { title: '廚師', salary: [32000, 50000], skills: ['烹飪', '食品衛生', '菜單設計'] },
      { title: '品牌行銷', salary: [36000, 55000], skills: ['社群經營', '文案撰寫', 'Canva'] },
      { title: '食品研發', salary: [38000, 58000], skills: ['食品科學', '配方開發', '食品衛生'] },
    ],
  },
  {
    name: '設計創意',
    suffixes: ['設計', '創意', '工作室', '影像'],
    intro: '提供品牌設計、影像與行銷創意服務',
    jobs: [
      { title: 'UI/UX 設計師', salary: [40000, 70000], skills: ['Figma', 'UI 設計', '使用者研究', 'Prototype'] },
      { title: '平面設計師', salary: [32000, 48000], skills: ['Photoshop', 'Illustrator', '排版'] },
      { title: '影片剪輯師', salary: [32000, 50000], skills: ['Premiere', 'After Effects', '腳本企劃'] },
      { title: '文案企劃', salary: [33000, 50000], skills: ['文案撰寫', '社群經營', 'SEO'] },
    ],
  },
  {
    name: '醫療生技',
    suffixes: ['生技', '醫材', '藥業', '健康'],
    intro: '投入醫療器材與生物科技研發',
    jobs: [
      { title: '研究助理', salary: [35000, 50000], skills: ['實驗操作', '數據整理', 'Excel'] },
      { title: '法規專員', salary: [42000, 65000], skills: ['醫材法規', '文件管理', '英文'] },
      { title: '業務代表', salary: [38000, 60000], skills: ['醫療知識', '客戶經營', '溝通協調'] },
      { title: '生物資訊工程師', salary: [50000, 85000], skills: ['Python', 'R', '統計分析', 'Linux'] },
    ],
  },
  {
    name: '教育培訓',
    suffixes: ['教育', '學苑', '文教', '學習'],
    intro: '提供課程規劃與職業培訓服務',
    jobs: [
      { title: '課程規劃師', salary: [35000, 52000], skills: ['課程設計', '簡報製作', '溝通協調'] },
      { title: '程式講師', salary: [45000, 70000], skills: ['JavaScript', 'Python', '教學經驗'] },
      { title: '招生顧問', salary: [32000, 50000], skills: ['客戶經營', '溝通協調', 'Excel'] },
    ],
  },
  {
    name: '零售電商',
    suffixes: ['購物', '商行', '電商', '生活'],
    intro: '經營線上購物平台與實體通路',
    jobs: [
      { title: '電商營運專員', salary: [35000, 55000], skills: ['電商平台', 'Excel', '數據分析'] },
      { title: '數位廣告專員', salary: [38000, 60000], skills: ['Google Ads', 'Meta 廣告', 'GA4'] },
      { title: '採購專員', salary: [35000, 52000], skills: ['採購議價', 'Excel', '供應鏈管理'] },
      { title: '客服專員', salary: [30000, 40000], skills: ['顧客服務', '溝通協調', '電腦文書'] },
    ],
  },
  {
    name: '物流運輸',
    suffixes: ['物流', '運通', '快遞', '倉儲'],
    intro: '提供倉儲管理與物流配送服務',
    jobs: [
      { title: '物流管理師', salary: [38000, 58000], skills: ['供應鏈管理', 'ERP', 'Excel'] },
      { title: '倉儲主管', salary: [40000, 60000], skills: ['倉儲管理', '排班', 'ERP'] },
      { title: '路線規劃工程師', salary: [48000, 75000], skills: ['Python', '演算法', 'SQL'] },
    ],
  },
  {
    name: '遊戲娛樂',
    suffixes: ['遊戲', '娛樂', '互動', '數位娛樂'],
    intro: '開發手機與電腦遊戲',
    jobs: [
      { title: '遊戲程式設計師', salary: [48000, 85000], skills: ['Unity', 'C#', 'Git'] },
      { title: '遊戲美術', salary: [38000, 62000], skills: ['Photoshop', '3D 建模', 'Blender'] },
      { title: '遊戲企劃', salary: [36000, 58000], skills: ['遊戲設計', '數值平衡', 'Excel'] },
      { title: '社群營運', salary: [33000, 50000], skills: ['社群經營', '活動企劃', '文案撰寫'] },
    ],
  },
]

const LOCATIONS = [
  '台北市', '新北市', '桃園市', '新竹市', '新竹縣', '台中市',
  '台南市', '高雄市', '基隆市', '宜蘭縣', '彰化縣', '花蓮縣',
]
const SIZES = ['1-10 人', '11-50 人', '51-200 人', '201-500 人', '500 人以上']

// 薪資取到千位
const roundK = (n) => Math.round(n / 1000) * 1000

const usedNames = new Set()
const companies = []
let jobId = 1

for (let id = 1; companies.length < COUNT; id++) {
  const industry = pick(INDUSTRIES)
  // 名稱重複就重抽，抽 20 次都重複才加上序號
  let name
  for (let tries = 0; tries < 20; tries++) {
    name = `${pick(NAME_WORDS)}${pick(industry.suffixes)}`
    if (!usedNames.has(name)) break
  }
  if (usedNames.has(name)) name = `${name} ${id}`
  usedNames.add(name)

  const jobs = pickSome(industry.jobs, 1, 3).map((job) => {
    const [min, max] = job.salary
    const low = roundK(min + random() * (max - min) * 0.4)
    const high = roundK(low + (max - low) * (0.5 + random() * 0.5))
    return {
      id: jobId++,
      title: job.title,
      salaryMin: low,
      salaryMax: high,
      skills: pickSome(job.skills, 2, 4),
    }
  })

  const location = pick(LOCATIONS)
  companies.push({
    id: companies.length + 1,
    name,
    industry: industry.name,
    location,
    size: pick(SIZES),
    description: `${name}位於${location}，${industry.intro}。`,
    jobs,
  })
}

const outPath = new URL('../src/data/companies.json', import.meta.url)
writeFileSync(outPath, JSON.stringify(companies, null, 2) + '\n', 'utf8')

const totalJobs = companies.reduce((sum, c) => sum + c.jobs.length, 0)
console.log(`已產生 ${companies.length} 家公司、${totalJobs} 個職缺 → src/data/companies.json`)
