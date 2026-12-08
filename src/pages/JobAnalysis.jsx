import { useState } from 'react'
import { api } from '../api'
import { findJobsByTag, formatK } from '../data/jobLookup'

// AI 職缺分析：貼上職缺內容 → 整理出職位名稱、必要技能、加分技能、工作內容
// 也可以從職缺詳情頁按「分析這個職缺」，直接用職缺資料產生結果
// 職位名稱對應職缺的職位標籤（tags），用來找出有這個職缺的公司
// 想加入求職進度或應徵，點公司清單進到職缺詳情頁操作
function JobAnalysis({ analysis, onAnalyze, onOpenJob }) {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleAnalyze() {
    setLoading(true)
    setError('')
    try {
      onAnalyze(await api.analyze(text)) // 後端目前回傳固定假資料
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // 職位標籤裡有這個職位名稱的職缺
  const openings = analysis ? findJobsByTag(analysis.title) : []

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

          <strong>有這個職缺的公司（{openings.length}）：</strong>
          {openings.length > 0 ? (
            <ul>
              {openings.map(({ job, company: c }) => (
                <li key={job.id}>
                  <button className="job-link" onClick={() => onOpenJob(job.id)}>
                    {c.name}－{job.title}
                  </button>
                  <span className="hint"> 月薪 {formatK(job.salaryMin)} ~ {formatK(job.salaryMax)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="hint">目前資料裡沒有公司在徵這個職缺。</p>
          )}
        </div>
      )}
    </div>
  )
}

export default JobAnalysis
