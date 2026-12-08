import { useState } from 'react'
import { api } from '../api'
import COMPANIES from '../data/companies.json'

const COMPANY_NAMES = COMPANIES.map((c) => c.name)

// AI 職缺分析：貼上職缺內容 → 整理出職位名稱、必要技能、加分技能、工作內容
// 也可以從職缺詳情頁按「分析這個職缺」，直接用職缺資料產生結果（會帶公司名稱）
function JobAnalysis({ analysis, onAnalyze, onAddJob }) {
  const [text, setText] = useState('')
  const [company, setCompany] = useState(analysis?.company ?? '')
  const [added, setAdded] = useState(false)
  const [showList, setShowList] = useState(false) // 公司名稱的下拉選單
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleAnalyze() {
    setLoading(true)
    setError('')
    try {
      onAnalyze(await api.analyze(text)) // 後端目前回傳固定假資料
      setAdded(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // 公司名稱要和資料裡的公司完全一樣才能加入求職進度
  const keyword = company.trim()
  const isKnownCompany = COMPANY_NAMES.includes(keyword)
  const suggestions = keyword
    ? COMPANY_NAMES.filter((name) => name.includes(keyword) && name !== keyword)
    : []

  async function handleAdd() {
    if (await onAddJob(company.trim(), analysis.title)) {
      setCompany('')
      setAdded(true)
    }
  }

  return (
    <div className="page">
      <textarea
        rows={8}
        placeholder="請貼上職缺內容…"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button
        className="primary-btn"
        onClick={handleAnalyze}
        disabled={!text.trim() || loading}
      >
        {loading ? '分析中…' : '分析'}
      </button>
      {error && <p className="error-text">{error}</p>}

      {analysis && (
        <div className="card">
          <h3>分析結果</h3>
          {analysis.company && (
            <p>
              <strong>公司：</strong>
              {analysis.company}
            </p>
          )}
          <p>
            <strong>職位名稱：</strong>
            {analysis.title}
          </p>
          <p>
            <strong>必要技能：</strong>
            {analysis.requiredSkills.join('、')}
          </p>
          <p>
            <strong>加分技能：</strong>
            {analysis.bonusSkills.join('、') || '無'}
          </p>
          <strong>工作內容：</strong>
          <ul>
            {analysis.duties.map((duty) => (
              <li key={duty}>{duty}</li>
            ))}
          </ul>

          <div className="inline-form">
            <div className="company-picker">
              <input
                placeholder="輸入公司名稱搜尋"
                value={company}
                onChange={(e) => {
                  setCompany(e.target.value)
                  setShowList(true)
                }}
                onFocus={() => setShowList(true)}
                onBlur={() => setShowList(false)}
              />
              {showList && suggestions.length > 0 && (
                <ul className="suggest-list">
                  {suggestions.map((name) => (
                    // 用 onMouseDown：比輸入框的 onBlur 先執行，點得到選項
                    <li
                      key={name}
                      onMouseDown={(e) => {
                        e.preventDefault()
                        setCompany(name)
                        setShowList(false)
                      }}
                    >
                      {name}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <button className="primary-btn" onClick={handleAdd} disabled={!isKnownCompany}>
              加入求職進度
            </button>
          </div>
          {keyword && !isKnownCompany && (
            <p className="hint">找不到這間公司，請從下拉選單選擇資料裡有的公司。</p>
          )}
          {added && <p className="hint">已加入求職進度管理。</p>}
        </div>
      )}
    </div>
  )
}

export default JobAnalysis
