import { useState } from 'react'
import TagEditor from '../components/TagEditor'
import { api } from '../api'
import { findJob, findJobId } from '../data/jobLookup'

// 可以比對的職缺：「AI 職缺分析」最後一次的結果＋求職進度裡找得到職缺資料的那些
function buildTargets(analysis, jobs) {
  const targets = []
  if (analysis) {
    const name = analysis.company ? `${analysis.company}－${analysis.title}` : analysis.title
    targets.push({
      key: 'analysis',
      label: `AI 職缺分析的結果：${name}`,
      title: name,
      requiredSkills: analysis.requiredSkills,
      bonusSkills: analysis.bonusSkills,
    })
  }
  for (const t of jobs) {
    const id = findJobId(t.company, t.title)
    if (id === null) continue // 手動新增、假資料裡沒有的職缺沒有技能資料，不能比對
    const { job } = findJob(id)
    targets.push({
      key: `job-${id}`,
      label: `求職進度：${t.company}－${t.title}`,
      title: `${t.company}－${t.title}`,
      requiredSkills: job.skills,
      bonusSkills: [],
    })
  }
  return targets
}

// 技能媒合分析：選一個職缺，和自己的技能比較
// 預先帶入個人資料的專長標籤；在這裡增減只影響這次比對，不會改到個人資料
function SkillMatch({ analysis, jobs, skills }) {
  const [mySkills, setMySkills] = useState(skills)
  const [selectedKey, setSelectedKey] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const targets = buildTargets(analysis, jobs)
  if (targets.length === 0) {
    return (
      <p>
        還沒有可以比對的職缺。請先到「AI 職缺分析」分析一個職缺，或在「尋找公司」把職缺加入求職進度。
      </p>
    )
  }
  // 沒選過（或選的那筆不見了）就用第一個
  const target = targets.find((t) => t.key === selectedKey) ?? targets[0]

  function changeTarget(e) {
    setSelectedKey(e.target.value)
    setResult(null) // 換職缺時清掉上一次的結果
  }

  // 比對在前端做，「建議加強的方向」交給後端（之後由 AI 產生）
  async function handleMatch() {
    const jobSkills = [...target.requiredSkills, ...target.bonusSkills]
    const matched = jobSkills.filter((s) => mySkills.includes(s))
    const missing = jobSkills.filter((s) => !mySkills.includes(s))
    setLoading(true)
    setError('')
    try {
      const data = await api.matchAdvice(missing, target.requiredSkills)
      setResult({ title: target.title, matched, missing, advice: data.advice })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <div className="card">
        <h3>比對的職缺</h3>
        <select className="target-select" value={target.key} onChange={changeTarget}>
          {targets.map((t) => (
            <option key={t.key} value={t.key}>
              {t.label}
            </option>
          ))}
        </select>
        <p className="hint">職缺需要的技能：{target.requiredSkills.join('、')}</p>
      </div>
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
          <h3>媒合結果：{result.title}</h3>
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
