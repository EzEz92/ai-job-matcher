import { useState } from 'react'
import TagEditor from '../components/TagEditor'
import { api } from '../api'

// 技能媒合分析：從專長清單選自己的技能，和「AI 職缺分析」最後一次的結果比較
// 預先帶入個人資料的專長標籤；在這裡增減只影響這次比對，不會改到個人資料
function SkillMatch({ analysis, skills }) {
  const [mySkills, setMySkills] = useState(skills)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!analysis) {
    return <p>請先到「AI 職缺分析」分析一個職缺，再回來做技能媒合。</p>
  }

  // 比對在前端做，「建議加強的方向」交給後端（之後由 AI 產生）
  async function handleMatch() {
    const jobSkills = [...analysis.requiredSkills, ...analysis.bonusSkills]
    const matched = jobSkills.filter((s) => mySkills.includes(s))
    const missing = jobSkills.filter((s) => !mySkills.includes(s))
    setLoading(true)
    setError('')
    try {
      const data = await api.matchAdvice(missing, analysis.requiredSkills)
      setResult({ matched, missing, advice: data.advice })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <p>
        比對的職缺：<strong>{analysis.title}</strong>
      </p>
      <div className="card">
        <h3>我的技能</h3>
        <TagEditor tags={mySkills} onChange={setMySkills} />
      </div>
      <button
        className="primary-btn"
        onClick={handleMatch}
        disabled={mySkills.length === 0 || loading}
      >
        {loading ? '分析中…' : '開始比對'}
      </button>
      {error && <p className="error-text">{error}</p>}

      {result && (
        <div className="card">
          <h3>媒合結果</h3>
          <p>
            <strong>已符合的技能：</strong>
            {result.matched.join('、') || '無'}
          </p>
          <p>
            <strong>尚未具備的技能：</strong>
            {result.missing.join('、') || '無'}
          </p>
          <strong>建議加強的方向：</strong>
          {result.advice.length > 0 ? (
            <ul>
              {result.advice.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          ) : (
            <p>技能都符合了，可以直接投遞！</p>
          )}
        </div>
      )}
    </div>
  )
}

export default SkillMatch
