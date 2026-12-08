import { useEffect, useState } from 'react'
import './App.css'
import JobAnalysis from './pages/JobAnalysis'
import SkillMatch from './pages/SkillMatch'
import JobTracker from './pages/JobTracker'
import InterviewQuestions from './pages/InterviewQuestions'
import Profile from './pages/Profile'
import CompanySearch from './pages/CompanySearch'
import JobDetail from './pages/JobDetail'
import CompanyDetail from './pages/CompanyDetail'
import { EMPTY_PROFILE } from './data/mockData'
import { api } from './api'
import { SKILLS } from './data/skills'
import { useSessionState } from './hooks/useSessionState'

const MENU = [
  { id: 'analysis', label: 'AI 職缺分析' },
  { id: 'match', label: '技能媒合分析' },
  { id: 'tracker', label: '求職進度管理' },
  { id: 'interview', label: 'AI 面試題目' },
  { id: 'companies', label: '尋找公司' },
]

// 固定在選單最下方的項目
const PROFILE = { id: 'profile', label: '個人資料' }

// 右側模擬廣告（虛構品牌）
const ADS = [
  { src: '/ads/ad-course.svg', alt: '碼農學院 前端工程師養成班' },
  { src: '/ads/ad-resume.svg', alt: '履歷加油站 履歷健診' },
  { src: '/ads/ad-seminar.svg', alt: '職涯新視野 轉職線上講座' },
]

// 從瀏覽器的 localStorage 讀資料，讀不到就用預設值
function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback
  } catch {
    return fallback
  }
}

// 目前的頁面記在網址的 # 後面（例如 #tracker），重新整理後會停在同一頁
// 詳情頁：#job/編號、#company/編號 屬於「尋找公司」
//         #tracker/job/編號、#tracker/company/編號 屬於「求職進度管理」
const PAGE_IDS = [...MENU, PROFILE].map((item) => item.id)

function getRoute() {
  const hash = window.location.hash.slice(1)
  const m = hash.match(/^(tracker\/)?(job|company)\/(\d+)$/)
  if (m) {
    return {
      page: m[1] ? 'tracker' : 'companies',
      detail: { type: m[2], id: Number(m[3]) },
    }
  }
  return { page: PAGE_IDS.includes(hash) ? hash : MENU[0].id, detail: null }
}

function App() {
  const [route, setRoute] = useState(getRoute)
  const active = route.page
  const current = [...MENU, PROFILE].find((item) => item.id === active)

  // 換頁：改網址的 #，並標記這筆瀏覽紀錄是在網站裡點過來的
  function setActive(id) {
    window.location.hash = id
    window.history.replaceState({ fromApp: true }, '')
  }

  // 詳情頁的「← 返回」：在網站裡點過來的就回上一頁，
  // 直接開網址（沒有上一頁）就回到所屬的清單頁
  function goBack() {
    if (window.history.state?.fromApp) window.history.back()
    else setActive(active)
  }

  // 打開詳情頁，留在目前所屬的頁面（尋找公司或求職進度管理）底下
  function openDetail(type, id) {
    setActive(`${active === 'tracker' ? 'tracker/' : ''}${type}/${id}`)
  }

  // 網址的 # 改變時（點選單、瀏覽器上一頁／下一頁）切換頁面
  useEffect(() => {
    const onHashChange = () => setRoute(getRoute())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  // 最後一次的職缺分析結果，給「技能媒合分析」使用
  // 存在 sessionStorage，重新整理後還在，關掉分頁才清掉
  const [analysis, setAnalysis] = useSessionState('analysis', null)

  // 求職進度清單，存在後端（server/data/jobs.json）
  const [jobs, setJobs] = useState([])
  const [jobsError, setJobsError] = useState('')
  useEffect(() => {
    api
      .getJobs()
      .then(setJobs)
      .catch((err) => setJobsError(err.message))
  }, [])

  // 個人資料，也存在 localStorage（和預設值合併，避免缺欄位）
  // 不在專長清單裡的舊標籤會自動移除
  const [profile, setProfile] = useState(() => {
    const saved = { ...EMPTY_PROFILE, ...load('profile', {}) }
    return { ...saved, skills: saved.skills.filter((s) => SKILLS.includes(s)) }
  })
  useEffect(() => {
    try {
      localStorage.setItem('profile', JSON.stringify(profile))
    } catch {
      alert('資料太大存不下來，可能是頭像圖片太大，請換一張小一點的圖片。')
    }
  }, [profile])

  // 新增成功回傳 true，失敗跳出提示並回傳 false
  async function addJob(company, title) {
    try {
      const job = await api.addJob(company, title)
      setJobs((prev) => [...prev, job])
      setJobsError('')
      return true
    } catch (err) {
      alert(err.message)
      return false
    }
  }

  // 應徵：後端會把這筆改成（或新增成）「已投遞」
  async function applyJob(company, title) {
    try {
      const job = await api.applyJob(company, title)
      setJobs((prev) =>
        prev.some((j) => j.id === job.id)
          ? prev.map((j) => (j.id === job.id ? job : j))
          : [...prev, job],
      )
      return true
    } catch (err) {
      alert(err.message)
      return false
    }
  }

  async function deleteJob(id) {
    try {
      await api.deleteJob(id)
      setJobs((prev) => prev.filter((job) => job.id !== id))
    } catch (err) {
      alert(err.message)
    }
  }

  // 求職進度裡同公司同職稱的那一筆
  const findTrackerJob = (company, title) =>
    jobs.find((j) => j.company === company && j.title === title)

  // 目前要顯示的詳情頁（職缺或公司），沒有就是 null
  let detailView = null
  if (route.detail?.type === 'job') {
    detailView = (
      <JobDetail
        jobId={route.detail.id}
        findTrackerJob={findTrackerJob}
        onApply={applyJob}
        onAddJob={addJob}
        onOpenCompany={(id) => openDetail('company', id)}
        onAnalyze={(result) => {
          setAnalysis(result)
          setActive('analysis')
        }}
        onBack={goBack}
      />
    )
  } else if (route.detail?.type === 'company') {
    detailView = (
      <CompanyDetail
        companyId={route.detail.id}
        findTrackerJob={findTrackerJob}
        onAddJob={addJob}
        onApply={applyJob}
        onOpenJob={(id) => openDetail('job', id)}
        onBack={goBack}
      />
    )
  }

  function renderPage() {
    switch (active) {
      case 'analysis':
        return (
          <JobAnalysis
            analysis={analysis}
            onAnalyze={setAnalysis}
            onOpenJob={(id) => setActive(`job/${id}`)}
          />
        )
      case 'match':
        return <SkillMatch analysis={analysis} jobs={jobs} skills={profile.skills} />
      case 'tracker':
        return (
          <JobTracker
            jobs={jobs}
            error={jobsError}
            onAddJob={addJob}
            onDelete={deleteJob}
            detailView={detailView}
            onOpenJob={(id) => openDetail('job', id)}
            onOpenCompany={(id) => openDetail('company', id)}
          />
        )
      case 'interview':
        return <InterviewQuestions />
      case 'companies':
        return (
          <CompanySearch
            findTrackerJob={findTrackerJob}
            onAddJob={addJob}
            onApply={applyJob}
            detailView={detailView}
            onOpenJob={(id) => openDetail('job', id)}
            onOpenCompany={(id) => openDetail('company', id)}
            skills={profile.skills}
            onGoProfile={() => setActive(PROFILE.id)}
          />
        )
      case 'profile':
        return <Profile profile={profile} onSave={setProfile} />
      default:
        return <p>此功能尚未製作。</p>
    }
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h1 className="logo">AI Job Matcher</h1>
        <nav>
          <ul>
            {MENU.map((item) => (
              <li key={item.id}>
                <button
                  className={item.id === active ? 'active' : ''}
                  onClick={() => setActive(item.id)}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-bottom">
          <button
            className={active === PROFILE.id ? 'active' : ''}
            onClick={() => setActive(PROFILE.id)}
          >
            {PROFILE.label}
          </button>
        </div>
      </aside>

      <main className="content">
        <h2>{current.label}</h2>
        {renderPage()}
      </main>

      {/* 右側模擬廣告欄（圖片放在 public/ads） */}
      <aside className="ad-bar">
        <div className="ad-label">廣告</div>
        {ADS.map((ad) => (
          <img key={ad.src} src={ad.src} alt={ad.alt} />
        ))}
      </aside>
    </div>
  )
}

export default App
