import { useState } from 'react'
import { MOCK_ANALYSIS } from '../data/mockData'

// AI 職缺分析：貼上職缺內容 → 整理出職位名稱、必要技能、加分技能、工作內容
function JobAnalysis({ analysis, onAnalyze, onAddJob }) {
  const [text, setText] = useState('')
  const [company, setCompany] = useState('')
  const [added, setAdded] = useState(false)

  function handleAnalyze() {
    onAnalyze(MOCK_ANALYSIS) // 目前用固定假資料
    setAdded(false)
  }

  function handleAdd() {
    onAddJob(company.trim(), analysis.title)
    setCompany('')
    setAdded(true)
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
        disabled={!text.trim()}
      >
        分析
      </button>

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
            {analysis.bonusSkills.join('、')}
          </p>
          <strong>工作內容：</strong>
          <ul>
            {analysis.duties.map((duty) => (
              <li key={duty}>{duty}</li>
            ))}
          </ul>

          <div className="inline-form">
            <input
              placeholder="公司名稱"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
            <button
              className="primary-btn"
              onClick={handleAdd}
              disabled={!company.trim()}
            >
              加入求職進度
            </button>
          </div>
          {added && <p className="hint">已加入求職進度管理。</p>}
        </div>
      )}
    </div>
  )
}

export default JobAnalysis
