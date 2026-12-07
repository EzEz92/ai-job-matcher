import { useState } from 'react'
import { searchSkills } from '../data/skills'

// 專長標籤編輯：輸入文字 → 列出清單裡符合的專長讓使用者點選，按 × 刪除
// 只能選清單裡的專長，不能自己新增
function TagEditor({ tags, onChange }) {
  const [input, setInput] = useState('')
  const suggestions = searchSkills(input, tags)

  function add(skill) {
    onChange([...tags, skill])
    setInput('')
  }

  function handleKeyDown(e) {
    // 按 Enter 選第一個建議；中文輸入法選字時的 Enter 不算
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
    if (suggestions.length > 0) add(suggestions[0])
  }

  return (
    <div>
      <div>
        {tags.map((tag) => (
          <span key={tag} className="tag">
            {tag}
            <button
              className="tag-remove"
              onClick={() => onChange(tags.filter((t) => t !== tag))}
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <input
        placeholder="輸入專長，例如 React、JS、設計"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
      />
      {input.trim() && (
        <div className="suggestions">
          {suggestions.length > 0 ? (
            suggestions.map((s) => (
              <button key={s} className="suggestion" onClick={() => add(s)}>
                ＋ {s}
              </button>
            ))
          ) : (
            <span className="hint">找不到符合的專長</span>
          )}
        </div>
      )}
    </div>
  )
}

export default TagEditor
