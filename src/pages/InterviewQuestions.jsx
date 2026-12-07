import { useState } from 'react'
import { MOCK_QUESTIONS } from '../data/mockData'

// AI 面試題目產生器：貼上職缺內容 → 產生面試題目與回答方向
function InterviewQuestions() {
  const [text, setText] = useState('')
  const [questions, setQuestions] = useState([])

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
        onClick={() => setQuestions(MOCK_QUESTIONS)} // 目前用固定假資料
        disabled={!text.trim()}
      >
        產生題目
      </button>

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
