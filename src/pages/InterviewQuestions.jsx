import { useState } from 'react'
import { api } from '../api'

// AI 面試題目：貼上職缺內容 → 產生題目 → 一次一題作答 → 送出後對照回答方向
function InterviewQuestions() {
  const [text, setText] = useState('')
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState([]) // 每題的回答，順序和題目一樣
  const [step, setStep] = useState(0) // 目前在第幾題（從 0 開始）
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleGenerate() {
    setLoading(true)
    setError('')
    try {
      const data = await api.interview(text) // 後端目前回傳固定假資料
      setQuestions(data.questions)
      restart(data.questions)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // 清空回答，回到第 1 題
  function restart(list = questions) {
    setAnswers(list.map(() => ''))
    setStep(0)
    setSubmitted(false)
  }

  function changeAnswer(value) {
    setAnswers(answers.map((a, i) => (i === step ? value : a)))
  }

  const isLast = step === questions.length - 1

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

      {/* 作答中：一次只顯示一題 */}
      {questions.length > 0 && !submitted && (
        <div className="card">
          <p className="hint">
            第 {step + 1} / {questions.length} 題
          </p>
          <strong>{questions[step].question}</strong>
          <textarea
            className="answer-box"
            rows={6}
            placeholder="在這裡輸入你的回答…"
            value={answers[step]}
            onChange={(e) => changeAnswer(e.target.value)}
          />
          <div className="interview-nav">
            <button className="text-btn" disabled={step === 0} onClick={() => setStep(step - 1)}>
              ◀ 上一題
            </button>
            {isLast ? (
              <button className="primary-btn" onClick={() => setSubmitted(true)}>
                送出回答
              </button>
            ) : (
              <button className="text-btn" onClick={() => setStep(step + 1)}>
                下一題 ▶
              </button>
            )}
          </div>
        </div>
      )}

      {/* 送出後：每題列出自己的回答和參考的回答方向 */}
      {submitted && (
        <>
          <ol className="question-list">
            {questions.map((q, i) => (
              <li key={q.question} className="card">
                <strong>{q.question}</strong>
                <p className="answer-text">
                  <strong>你的回答：</strong>
                  {answers[i].trim() || '（未作答）'}
                </p>
                <p className="hint">回答方向：{q.hint}</p>
              </li>
            ))}
          </ol>
          <button className="primary-btn" onClick={() => restart()}>
            重新作答
          </button>
        </>
      )}
    </div>
  )
}

export default InterviewQuestions
