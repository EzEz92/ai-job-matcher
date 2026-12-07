// 模擬的 AI 回傳結果：目前沒有串接 AI，按下按鈕後一律回傳這些固定內容

export const MOCK_ANALYSIS = {
  title: '前端工程師',
  requiredSkills: ['React', 'JavaScript', 'HTML', 'CSS', 'Git'],
  bonusSkills: ['TypeScript', 'Node.js', 'Figma'],
  duties: [
    '開發與維護公司網站前端介面',
    '與設計師合作，將設計稿轉成網頁',
    '串接後端 API，處理畫面資料',
  ],
}

export const MOCK_QUESTIONS = [
  {
    question: '請說明 React 的 state 和 props 有什麼差別？',
    hint: '說明 state 是元件自己管理的資料、props 是父元件傳進來的資料，再舉一個實際用過的例子。',
  },
  {
    question: '你如何讓網頁在手機和電腦上都能正常顯示？',
    hint: '可以提到 RWD、media query、flex / grid 版面，以及實際測試的方式。',
  },
  {
    question: '和設計師或後端合作時，遇過什麼問題？你怎麼解決？',
    hint: '用「情境 → 遇到的問題 → 你的做法 → 結果」的順序回答。',
  },
  {
    question: '你平常怎麼使用 Git 進行版本控制？',
    hint: '說明常用的指令、分支的用法，以及多人合作時怎麼處理衝突。',
  },
]

// 求職進度的四種狀態
export const STATUSES = ['尚未投遞', '已投遞', '面試中', '已結束']

// 個人資料的預設（空白）內容
export const EMPTY_PROFILE = {
  avatar: '',
  name: '',
  email: '',
  phone: '',
  intro: '',
  desiredTitle: '',
  desiredLocation: '',
  skills: [],
  education: [],
  experience: [],
  portfolio: [],
}
