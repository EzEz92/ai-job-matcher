import { useState } from 'react'
import { api } from '../api'

// AI 面試題目產生器：貼上職缺內容 → 產生面試題目與回答方向
function InterviewQuestions() {
  const [text, setText] = useState('')
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleGenerate() {
    setLoading(true)
    setError('')
    try {
      const data = await api.interview(text) // 後端目前回傳固定假資料
      setQuestions(data.questions)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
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
        onClick={handleGenerate}
        disabled={!text.trim() || loading}
      >
        {loading ? '產生中…' : '產生題目'}
      </button>
      {error && <p className="error-text">{error}</p>}

      {questions.length > 0 && (
        <ol className="question-list">
          {questions.map((q) => (
            <li key={q.question} className="card">
              <strong>{q.question}</strong>
              <p className="hint">回答方向：{q.hint}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

export default InterviewQuestions
