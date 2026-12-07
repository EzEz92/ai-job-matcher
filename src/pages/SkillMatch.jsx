import { useState } from 'react'
import TagEditor from '../components/TagEditor'

// 技能媒合分析：從專長清單選自己的技能，和「AI 職缺分析」最後一次的結果比較
// 預先帶入個人資料的專長標籤；在這裡增減只影響這次比對，不會改到個人資料
function SkillMatch({ analysis, skills }) {
  const [mySkills, setMySkills] = useState(skills)
  const [result, setResult] = useState(null)

  if (!analysis) {
    return <p>請先到「AI 職缺分析」分析一個職缺，再回來做技能媒合。</p>
  }

  function handleMatch() {
    const jobSkills = [...analysis.requiredSkills, ...analysis.bonusSkills]
    setResult({
      matched: jobSkills.filter((s) => mySkills.includes(s)),
      missing: jobSkills.filter((s) => !mySkills.includes(s)),
    })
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
        disabled={mySkills.length === 0}
      >
        開始比對
      </button>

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
          {result.missing.length > 0 ? (
            <ul>
              {result.missing.map((skill) => (
                <li key={skill}>
                  {analysis.requiredSkills.includes(skill)
                    ? `${skill} 是必要技能，建議優先學習。`
                    : `${skill} 是加分技能，有餘力再補強。`}
                </li>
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
