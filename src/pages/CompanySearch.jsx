import { useState } from 'react'
import COMPANIES from '../data/companies.json'
import { useSessionState } from '../hooks/useSessionState'
import JobActions from '../components/JobActions'
import JobTags from '../components/JobTags'
import { formatK } from '../data/jobLookup'

const PAGE_SIZE = 20

// 下拉選單的選項，從資料裡整理出來
const INDUSTRIES = [...new Set(COMPANIES.map((c) => c.industry))]
const LOCATIONS = [...new Set(COMPANIES.map((c) => c.location))]

// 關鍵字比對：公司名稱、職稱、職位標籤、技能，不分大小寫
function matchKeyword(company, keyword) {
  if (!keyword) return true
  const k = keyword.toLowerCase()
  return (
    company.name.toLowerCase().includes(k) ||
    company.jobs.some(
      (job) =>
        job.title.toLowerCase().includes(k) ||
        job.tags.some((t) => t.toLowerCase().includes(k)) ||
        job.skills.some((s) => s.toLowerCase().includes(k)),
    )
  )
}

// 頁數輸入框：按 Enter 或點到別處時跳頁
// 超出範圍會自動調整到第一頁或最後一頁，不是數字就還原
function PageInput({ page, totalPages, onGo }) {
  const [value, setValue] = useState(String(page))

  function commit() {
    const n = parseInt(value, 10)
    if (Number.isNaN(n)) {
      setValue(String(page))
      return
    }
    const target = Math.min(Math.max(n, 1), totalPages)
    if (target === page) setValue(String(page))
    else onGo(target)
  }

  return (
    <input
      className="page-input"
      inputMode="numeric"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={(e) => e.key === 'Enter' && commit()}
      onBlur={commit}
    />
  )
}

// 所有職缺攤平成一個清單，每筆帶上公司資料
const ALL_JOBS = COMPANIES.flatMap((c) => c.jobs.map((job) => ({ ...job, company: c })))

// 為你推薦：依專長標籤找出最符合的 20 個職缺
// 排序：符合的專長個數多的在前；個數一樣時，薪資上限高的在前
function Recommended({
  skills,
  findTrackerJob,
  onAddJob,
  onApply,
  onOpenJob,
  onOpenCompany,
  onGoProfile,
}) {
  if (skills.length === 0) {
    return (
      <p>
        你還沒有設定專長標籤。
        <button className="text-btn" onClick={onGoProfile}>
          前往個人資料設定 →
        </button>
      </p>
    )
  }

  const jobs = ALL_JOBS.map((job) => ({
    ...job,
    matched: job.skills.filter((s) => skills.includes(s)),
  }))
    .filter((job) => job.matched.length > 0)
    .sort((a, b) => b.matched.length - a.matched.length || b.salaryMax - a.salaryMax)
    .slice(0, 20)

  if (jobs.length === 0) {
    return <p>目前沒有符合你專長的職缺，可以到個人資料多加幾個專長試試。</p>
  }

  return (
    <>
      <p className="hint">依你的專長：{skills.join('、')}，推薦最符合的 {jobs.length} 個職缺</p>
      {jobs.map((job) => (
        <div key={job.id} className="card">
          <div className="company-job-row">
            <h3 className="company-name">
              <button className="job-link" onClick={() => onOpenJob(job.id)}>
                {job.title}
              </button>
            </h3>
            <strong className="match-count">
              符合 {job.matched.length} / {job.skills.length}
            </strong>
          </div>
          <JobTags tags={job.tags} />
          <div className="hint">
            <button className="job-link" onClick={() => onOpenCompany(job.company.id)}>
              {job.company.name}
            </button>
            ・{job.company.industry}・{job.company.location}・月薪{' '}
            {formatK(job.salaryMin)} ~ {formatK(job.salaryMax)}
          </div>
          <div className="company-job-row recommend-footer">
            <div>
              {job.skills.map((s) => (
                <span key={s} className={job.matched.includes(s) ? 'tag' : 'tag tag-plain'}>
                  {s}
                </span>
              ))}
            </div>
            <JobActions
              companyName={job.company.name}
              jobTitle={job.title}
              trackerJob={findTrackerJob(job.company.name, job.title)}
              onApply={onApply}
              onAdd={() => onAddJob(job.company.name, job.title)}
            />
          </div>
        </div>
      ))}
    </>
  )
}

// 尋找公司頁：上方切換「全部公司／為你推薦」
// detailView 有值時（看職缺或公司詳情）改顯示詳情，清單先藏起來
function CompanySearch({
  findTrackerJob,
  onAddJob,
  onApply,
  skills,
  detailView,
  onOpenJob,
  onOpenCompany,
  onGoProfile,
}) {
  const [tab, setTab] = useSessionState('companySearch.tab', 'all')
  const listProps = { findTrackerJob, onAddJob, onApply, onOpenJob, onOpenCompany }

  return (
    <div className="page">
      {detailView}

      {/* 看詳情時清單用 hidden 隱藏，返回時搜尋條件、展開的公司都還在 */}
      <div hidden={Boolean(detailView)}>
        <div className="tabs">
          <button className={tab === 'all' ? 'active' : ''} onClick={() => setTab('all')}>
            全部公司
          </button>
          <button
            className={tab === 'recommend' ? 'active' : ''}
            onClick={() => setTab('recommend')}
          >
            為你推薦
          </button>
        </div>

        {/* 全部公司用 hidden 隱藏而不是移除，切回來時搜尋條件和頁數還在 */}
        <div hidden={tab !== 'all'}>
          <AllCompanies {...listProps} />
        </div>
        {tab === 'recommend' && (
          <Recommended {...listProps} skills={skills} onGoProfile={onGoProfile} />
        )}
      </div>
    </div>
  )
}

// 全部公司：關鍵字＋產業＋地點篩選，分頁顯示，點開看職缺
function AllCompanies({ findTrackerJob, onAddJob, onApply, onOpenJob, onOpenCompany }) {
  // 搜尋條件和頁數都要記住，只記頁數的話條件不同時頁數會對不上
  const [keyword, setKeyword] = useSessionState('companySearch.keyword', '')
  const [industry, setIndustry] = useSessionState('companySearch.industry', '')
  const [location, setLocation] = useSessionState('companySearch.location', '')
  const [savedPage, setPage] = useSessionState('companySearch.page', 1)
  const [expanded, setExpanded] = useState([]) // 展開職缺的公司 id

  const results = COMPANIES.filter(
    (c) =>
      matchKeyword(c, keyword.trim()) &&
      (!industry || c.industry === industry) &&
      (!location || c.location === location),
  )
  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE))
  // 記住的頁數超過總頁數時（例如資料變少），改顯示最後一頁
  const page = Math.min(savedPage, totalPages)
  const shown = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  // 改條件時回到第 1 頁
  function changeFilter(setter) {
    return (e) => {
      setter(e.target.value)
      setPage(1)
    }
  }

  function toggle(id) {
    setExpanded(expanded.includes(id) ? expanded.filter((x) => x !== id) : [...expanded, id])
  }

  function goToPage(p) {
    setPage(p)
    window.scrollTo(0, 0)
  }

  return (
    <div>
      <div className="inline-form search-bar">
        <input
          placeholder="搜尋公司名稱、職稱、職位標籤或技能"
          value={keyword}
          onChange={changeFilter(setKeyword)}
        />
        <select value={industry} onChange={changeFilter(setIndustry)}>
          <option value="">全部產業</option>
          {INDUSTRIES.map((i) => (
            <option key={i}>{i}</option>
          ))}
        </select>
        <select value={location} onChange={changeFilter(setLocation)}>
          <option value="">全部地點</option>
          {LOCATIONS.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
      </div>

      <p className="hint">共 {results.length} 家公司</p>

      {shown.map((c) => (
        <div key={c.id} className="card">
          <h3 className="company-name">
            <button className="job-link" onClick={() => onOpenCompany(c.id)}>
              {c.name}
            </button>
          </h3>
          <div className="hint">
            {c.industry}・{c.location}・{c.size}
          </div>
          <p>{c.description}</p>
          <button className="text-btn" onClick={() => toggle(c.id)}>
            {expanded.includes(c.id) ? '收起職缺 ▲' : `查看職缺（${c.jobs.length}）▼`}
          </button>

          {expanded.includes(c.id) && (
            <ul className="company-jobs">
              {c.jobs.map((job) => (
                <li key={job.id}>
                  <div className="company-job-row">
                    <div>
                      <button className="job-link" onClick={() => onOpenJob(job.id)}>
                        {job.title}
                      </button>
                      <span className="hint">
                        {' '}
                        月薪 {formatK(job.salaryMin)} ~ {formatK(job.salaryMax)}
                      </span>
                    </div>
                    <JobActions
                      companyName={c.name}
                      jobTitle={job.title}
                      trackerJob={findTrackerJob(c.name, job.title)}
                      onApply={onApply}
                      onAdd={() => onAddJob(c.name, job.title)}
                    />
                  </div>
                  <JobTags tags={job.tags} />
                  {job.skills.map((s) => (
                    <span key={s} className="tag">
                      {s}
                    </span>
                  ))}
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}

      {results.length > 0 && (
        <div className="inline-form pagination">
          <button className="text-btn" disabled={page === 1} onClick={() => goToPage(1)}>
            « 第一頁
          </button>
          <button className="text-btn" disabled={page === 1} onClick={() => goToPage(page - 1)}>
            ◀ 上一頁
          </button>
          <span>
            第{' '}
            {/* key 綁頁數：換頁時輸入框會重設成新的頁數 */}
            <PageInput key={page} page={page} totalPages={totalPages} onGo={goToPage} />{' '}
            / {totalPages} 頁
          </span>
          <button
            className="text-btn"
            disabled={page === totalPages}
            onClick={() => goToPage(page + 1)}
          >
            下一頁 ▶
          </button>
          <button
            className="text-btn"
            disabled={page === totalPages}
            onClick={() => goToPage(totalPages)}
          >
            最後一頁 »
          </button>
        </div>
      )}
    </div>
  )
}

export default CompanySearch
