// 產生 50 間虛構公司的假資料（含公司介紹），輸出到 src/data/companies.json
// 另外產生每個職缺的詳細描述，輸出到 src/data/jobDetails.json（看職缺詳情時才載入）
// 執行方式：npm run gen:companies
// 使用固定的亂數種子，每次產生的內容都一樣；想要不同結果就改 SEED

import { writeFileSync } from 'node:fs'

const COUNT = 50
const SEED = 42

// 簡單的可重複亂數（mulberry32）
function makeRandom(seed) {
  let state = seed
  return function () {
    state |= 0
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
// 公司和職缺用一組亂數；職缺詳情用另一組，加詳情時原本的公司資料不會變
const random = makeRandom(SEED)
const detailRandom = makeRandom(SEED + 1)
const companyRandom = makeRandom(SEED + 2) // 公司介紹用

const pick = (arr, rnd = random) => arr[Math.floor(rnd() * arr.length)]
const randInt = (min, max, rnd = random) => min + Math.floor(rnd() * (max - min + 1))
function pickSome(arr, min, max, rnd = random) {
  const copy = [...arr]
  const result = []
  const n = Math.min(randInt(min, max, rnd), copy.length)
  for (let i = 0; i < n; i++) {
    result.push(copy.splice(Math.floor(rnd() * copy.length), 1)[0])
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

// ---------- 職缺詳情用的資料 ----------

// 各職稱的工作內容（每個職缺從中挑 3~4 項）
const DUTIES = {
  前端工程師: ['開發與維護公司網站及後台的前端介面', '與設計師合作，將設計稿轉成網頁', '串接後端 API，處理畫面資料', '優化網頁效能與使用者體驗', '撰寫元件文件與單元測試'],
  後端工程師: ['設計與開發後端 API', '規劃與維護資料庫結構', '部署與監控線上服務', '處理系統效能與安全性問題', '與前端工程師討論 API 規格'],
  全端工程師: ['負責產品前後端功能開發', '設計資料庫與 API 架構', '維護 CI/CD 自動化部署流程', '參與產品需求討論與技術評估', '排查線上問題並修正'],
  'QA 測試工程師': ['撰寫測試計畫與測試案例', '執行功能測試與回歸測試', '開發與維護自動化測試腳本', '追蹤並回報產品缺陷', '參與需求審查，提出測試觀點'],
  產品經理: ['蒐集使用者需求並規劃產品功能', '撰寫產品規格文件', '安排開發排程並追蹤進度', '與設計、工程、業務團隊溝通協調', '分析產品數據，提出改善方向'],
  製程工程師: ['負責生產製程的建立與改善', '分析製程數據，提升良率', '處理產線異常問題', '撰寫標準作業程序（SOP）', '導入新產品量產'],
  設備工程師: ['負責生產設備的保養與維修', '處理設備異常並排除故障', '評估與導入新設備', '規劃設備預防保養計畫', '改善設備效率與穩定度'],
  韌體工程師: ['開發與維護產品韌體', '撰寫硬體驅動程式', '進行韌體除錯與效能優化', '與硬體工程師合作驗證產品', '撰寫技術文件'],
  品保工程師: ['執行產品品質檢驗', '處理客戶品質抱怨與異常分析', '維護 ISO 品質管理系統', '進行供應商品質稽核', '統計品質數據並提出改善對策'],
  理財專員: ['提供客戶投資理財規劃建議', '經營與維繫既有客戶關係', '開發新客戶', '說明金融商品內容與風險', '協助客戶處理帳戶相關事務'],
  風險管理專員: ['評估與監控各項風險指標', '建立風險管理模型', '撰寫風險分析報告', '配合主管機關法規檢查', '提出風險控管建議'],
  資料分析師: ['整理與清洗各來源的資料', '建立報表與數據儀表板', '分析業務數據並提出建議', '設計與追蹤關鍵指標', '協助各部門解讀數據'],
  保險業務: ['為客戶規劃合適的保險方案', '開發與經營客戶', '協助客戶辦理理賠事宜', '定期關懷客戶並檢視保單', '參加商品教育訓練'],
  門市店長: ['管理門市日常營運', '安排員工班表與教育訓練', '控管門市營業額與成本', '處理顧客意見與客訴', '維持門市環境整潔與食品安全'],
  廚師: ['負責菜餚的準備與烹調', '維持廚房環境與食品衛生', '管理食材庫存與叫貨', '協助開發新菜色', '指導廚房助手作業'],
  品牌行銷: ['規劃品牌行銷活動', '經營品牌社群帳號', '撰寫行銷文案與活動內容', '與合作廠商、網紅洽談合作', '追蹤活動成效並提出改善'],
  食品研發: ['開發新產品配方', '改良既有產品口味與品質', '進行產品試做與測試', '整理產品營養標示與法規文件', '與工廠協調量產事宜'],
  'UI/UX 設計師': ['規劃產品的使用者流程', '設計網頁與 App 的介面', '製作互動原型（Prototype）', '進行使用者訪談與易用性測試', '維護設計系統與元件庫'],
  平面設計師: ['設計品牌視覺與印刷品', '製作社群貼文與廣告圖片', '進行文宣排版', '與客戶溝通設計需求', '管理設計檔案與素材'],
  影片剪輯師: ['剪輯各類宣傳影片與社群短影音', '製作字幕、動態圖像與特效', '參與影片腳本企劃', '協助拍攝現場作業', '管理影片素材庫'],
  文案企劃: ['撰寫廣告、社群與網站文案', '企劃行銷活動內容', '經營品牌社群並與粉絲互動', '撰寫 SEO 文章', '追蹤文案成效並調整'],
  研究助理: ['執行實驗並記錄結果', '整理與分析實驗數據', '維護實驗室設備與耗材', '協助撰寫研究報告', '查找與整理相關文獻'],
  法規專員: ['準備醫材查驗登記文件', '追蹤國內外法規更新', '與主管機關溝通聯繫', '管理產品技術文件', '協助內部法規教育訓練'],
  業務代表: ['拜訪醫院與診所客戶', '推廣公司產品並說明使用方式', '開發新客戶與經營既有客戶', '達成業績目標', '蒐集市場與競品資訊'],
  生物資訊工程師: ['分析基因定序資料', '開發生物資訊分析流程', '建立與維護資料庫', '與研究團隊合作解讀分析結果', '撰寫分析報告'],
  課程規劃師: ['規劃課程內容與架構', '與講師溝通課程設計', '製作課程教材與簡報', '蒐集學員回饋並改善課程', '安排課程時程'],
  程式講師: ['教授程式設計課程', '設計教材與課堂練習', '協助學員解決程式問題', '批改作業並給予回饋', '持續更新課程內容'],
  招生顧問: ['回覆潛在學員的課程諮詢', '說明課程內容並協助報名', '經營與追蹤學員名單', '參與招生活動與說明會', '達成招生目標'],
  電商營運專員: ['管理電商平台商品上架與內容', '規劃促銷活動', '分析銷售數據並調整策略', '處理訂單與庫存問題', '與廠商、物流協調'],
  數位廣告專員: ['規劃與投放 Google、Meta 廣告', '追蹤廣告成效並優化', '設定 GA4 追蹤與轉換', '撰寫廣告成效報告', '與設計、文案合作製作廣告素材'],
  採購專員: ['尋找與評估供應商', '進行採購議價與下單', '追蹤交期與到貨', '管理採購合約', '控管採購成本'],
  客服專員: ['透過電話、線上客服回覆顧客問題', '處理退換貨與客訴', '記錄並回報顧客意見', '協助訂單查詢', '維護常見問題資料'],
  物流管理師: ['規劃物流配送流程', '管理運輸與倉儲成本', '協調供應商與物流廠商', '分析物流數據並提出改善', '處理配送異常'],
  倉儲主管: ['管理倉庫日常作業', '安排人員班表與工作分配', '管理庫存與盤點', '確保倉儲作業安全', '改善倉儲作業效率'],
  路線規劃工程師: ['開發配送路線最佳化系統', '設計與實作演算法', '分析配送數據', '維護系統效能', '與營運團隊討論需求'],
  遊戲程式設計師: ['開發遊戲功能與系統', '優化遊戲效能', '與美術、企劃合作實作玩法', '修正遊戲錯誤', '維護遊戲版本更新'],
  遊戲美術: ['繪製遊戲角色與場景', '製作 3D 模型與貼圖', '設計遊戲介面圖示', '與企劃討論美術風格', '整理美術素材'],
  遊戲企劃: ['設計遊戲玩法與關卡', '規劃遊戲數值平衡', '撰寫企劃文件', '分析玩家數據並調整', '規劃遊戲活動'],
  社群營運: ['經營遊戲官方社群', '規劃線上與線下活動', '撰寫社群貼文與公告', '蒐集玩家意見並回報', '處理玩家問題'],
}

const EDUCATIONS = ['不拘', '高中職以上', '專科以上', '大學以上', '大學以上', '碩士以上']
const EXPERIENCES = ['不拘', '不拘', '1 年以上', '2 年以上', '3 年以上', '5 年以上']

// 需要輪班的職稱，工作時間和休假和一般上班族不同
const SHIFT_TITLES = ['門市店長', '廚師', '客服專員', '倉儲主管']
const OFFICE_HOURS = ['日班 9:00~18:00', '日班 8:30~17:30', '日班 9:30~18:30', '彈性上班，每日工時 8 小時']
const SHIFT_HOURS = ['輪班制（早班／晚班）', '早班 7:00~16:00', '晚班 14:00~23:00']
const OFFICE_HOLIDAYS = ['週休二日', '週休二日', '週休二日，依行事曆放假']
const SHIFT_HOLIDAYS = ['排休，月休 8~9 天', '排休，月休 10 天']

const BENEFITS = [
  '年終獎金', '三節獎金', '員工旅遊', '員工健康檢查', '彈性上班', '每週可遠距工作',
  '教育訓練補助', '生日禮金', '下午茶', '員工團保', '優於勞基法特休', '員工購物優惠',
]

// ---------- 公司介紹用的資料 ----------

// 各產業的主要業務說明（每間公司挑 2 句）
const BUSINESS = {
  軟體資訊: ['為企業客戶打造客製化的網站與 App', '自行研發 SaaS 雲端服務，服務上千家中小企業', '提供系統整合與雲端架構顧問服務', '持續投入 AI 與資料分析相關產品開發'],
  電子製造: ['產品廣泛應用於消費性電子、車用與工業領域', '擁有自有工廠與完整的品質管理系統', '與國內外知名品牌長期合作', '持續投資自動化產線，提升生產效率'],
  金融保險: ['提供個人與企業客戶完整的理財方案', '以數位化服務提升客戶體驗', '重視風險控管與法規遵循', '在全台設有多個服務據點'],
  餐飲服務: ['旗下擁有多個餐飲品牌與連鎖門市', '堅持使用在地新鮮食材', '設有中央廚房，確保品質穩定', '積極拓展外送與電商通路'],
  設計創意: ['服務過上百個品牌的視覺與行銷專案', '提供從品牌策略到影像製作的一條龍服務', '作品曾獲多項國內外設計獎項', '擅長結合設計與數位行銷'],
  醫療生技: ['產品已取得國內外多項認證', '與醫學中心及大學實驗室合作研發', '致力於讓醫療更精準、更普及', '產品銷售至亞洲與歐美市場'],
  教育培訓: ['開設程式設計、設計與職能培訓課程', '已協助數千名學員成功轉職', '提供線上與實體並行的學習方式', '與多家企業合作辦理員工內訓'],
  零售電商: ['經營自有電商平台與多個實體門市', '商品涵蓋生活用品、美妝與食品', '以數據分析掌握消費者需求', '提供快速到貨與完善的售後服務'],
  物流運輸: ['在全台設有多座物流中心', '提供電商倉儲、配送與逆物流服務', '導入智慧倉儲系統提升效率', '服務客戶涵蓋電商、零售與製造業'],
  遊戲娛樂: ['自行研發多款手機與電腦遊戲', '作品於海外多個市場上架', '重視玩家社群經營與長期營運', '持續投入新遊戲類型的開發'],
}

// 團隊文化（每間公司挑 2 句）
const CULTURE = [
  '我們重視開放溝通，鼓勵每位成員提出想法。',
  '團隊氣氛輕鬆，主管樂於分享經驗、帶領新人成長。',
  '公司提供完整的教育訓練，協助員工持續學習。',
  '我們相信工作與生活的平衡，才能走得長遠。',
  '跨部門合作密切，每個人的貢獻都看得見。',
  '定期舉辦讀書會與內部分享，一起成長。',
]

const ENDINGS = [
  '歡迎對這個領域有熱情的你加入我們！',
  '如果你喜歡挑戰、樂於學習，期待與你一起工作。',
  '我們正在擴編團隊，歡迎優秀人才加入。',
]

// 各地點的行政區（產生地址用）
const DISTRICTS = {
  台北市: ['信義區', '大安區', '內湖區', '中山區'],
  新北市: ['板橋區', '新店區', '三重區', '中和區'],
  桃園市: ['桃園區', '中壢區', '龜山區'],
  新竹市: ['東區', '北區', '香山區'],
  新竹縣: ['竹北市', '湖口鄉', '竹東鎮'],
  台中市: ['西屯區', '北屯區', '南屯區', '西區'],
  台南市: ['東區', '永康區', '安平區'],
  高雄市: ['前鎮區', '苓雅區', '左營區', '三民區'],
  基隆市: ['仁愛區', '中正區', '七堵區'],
  宜蘭縣: ['宜蘭市', '羅東鎮', '礁溪鄉'],
  彰化縣: ['彰化市', '員林市', '鹿港鎮'],
  花蓮縣: ['花蓮市', '吉安鄉', '新城鄉'],
}
const ROADS = ['中正路', '中山路', '民生路', '復興路', '建國路', '光復路', '文化路', '忠孝路', '仁愛路', '民權路']

// 資本額：公司規模越大，資本額越高（對應 SIZES 的順序）
const CAPITALS = [
  ['100 萬', '300 萬', '500 萬'],
  ['500 萬', '1,000 萬', '2,000 萬'],
  ['3,000 萬', '5,000 萬', '8,000 萬'],
  ['1 億', '2 億', '5 億'],
  ['10 億', '30 億', '50 億'],
]

const COMPANY_BENEFITS = [
  '年終獎金', '三節禮金', '員工旅遊', '員工健康檢查', '彈性上下班', '混合辦公',
  '教育訓練補助', '生日假', '每月聚餐', '員工團體保險', '優於勞基法特休',
  '員工購物優惠', '健身房補助', '零食飲料無限供應',
]

// 薪資取到千位
const roundK = (n) => Math.round(n / 1000) * 1000

const usedNames = new Set()
const companies = []
const jobDetails = {} // 職缺 id → 詳細描述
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

  for (const job of jobs) {
    const shift = SHIFT_TITLES.includes(job.title)
    jobDetails[job.id] = {
      duties: pickSome(DUTIES[job.title], 3, 4, detailRandom),
      education: pick(EDUCATIONS, detailRandom),
      experience: pick(EXPERIENCES, detailRandom),
      workHours: pick(shift ? SHIFT_HOURS : OFFICE_HOURS, detailRandom),
      holiday: pick(shift ? SHIFT_HOLIDAYS : OFFICE_HOLIDAYS, detailRandom),
      benefits: pickSome(BENEFITS, 3, 5, detailRandom),
    }
  }

  const location = pick(LOCATIONS)
  const size = pick(SIZES)

  // 公司介紹（用另一組亂數，不影響上面的資料）
  const founded = randInt(1990, 2022, companyRandom)
  const about = [
    `${name}成立於 ${founded} 年，${industry.intro}。${pickSome(BUSINESS[industry.name], 2, 2, companyRandom).join('，')}。`,
    pickSome(CULTURE, 2, 2, companyRandom).join(''),
    pick(ENDINGS, companyRandom),
  ]
  const address = `${location}${pick(DISTRICTS[location], companyRandom)}${pick(ROADS, companyRandom)}${randInt(1, 300, companyRandom)}號${randInt(2, 15, companyRandom)}樓`

  companies.push({
    id: companies.length + 1,
    name,
    industry: industry.name,
    location,
    size,
    description: `${name}位於${location}，${industry.intro}。`,
    about,
    founded,
    capital: pick(CAPITALS[SIZES.indexOf(size)], companyRandom),
    address,
    benefits: pickSome(COMPANY_BENEFITS, 4, 6, companyRandom),
    jobs,
  })
}

const outPath = new URL('../src/data/companies.json', import.meta.url)
writeFileSync(outPath, JSON.stringify(companies, null, 2) + '\n', 'utf8')

const detailsPath = new URL('../src/data/jobDetails.json', import.meta.url)
writeFileSync(detailsPath, JSON.stringify(jobDetails) + '\n', 'utf8')

const totalJobs = companies.reduce((sum, c) => sum + c.jobs.length, 0)
console.log(`已產生 ${companies.length} 家公司、${totalJobs} 個職缺 → src/data/companies.json`)
console.log(`已產生 ${Object.keys(jobDetails).length} 筆職缺詳情 → src/data/jobDetails.json`)
