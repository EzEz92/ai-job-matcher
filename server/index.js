import express from 'express'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { MOCK_ANALYSIS, MOCK_QUESTIONS, STATUSES } from './mockData.js'

const PORT = 3001
const app = express()
app.use(express.json())

// 模擬 AI 的等待時間（約 1 秒）
const AI_DELAY = 1000
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// ---------- AI 功能（目前回傳假資料） ----------

// AI 職缺分析：傳入職缺文字，回傳職位名稱、必要技能、加分技能、工作內容
app.post('/api/analyze', async (req, res) => {
  if (!req.body.text?.trim()) {
    return res.status(400).json({ error: '請提供職缺內容' })
  }
  await wait(AI_DELAY)
  res.json(MOCK_ANALYSIS)
})

// AI 面試題目：傳入職缺文字，回傳題目和回答方向
app.post('/api/interview', async (req, res) => {
  if (!req.body.text?.trim()) {
    return res.status(400).json({ error: '請提供職缺內容' })
  }
  await wait(AI_DELAY)
  res.json({ questions: MOCK_QUESTIONS })
})

// 技能媒合建議：傳入缺少的技能和職缺的必要技能，回傳每項技能的建議
app.post('/api/match-advice', async (req, res) => {
  const { missing = [], requiredSkills = [] } = req.body
  await wait(AI_DELAY)
  res.json({
    advice: missing.map((skill) =>
      requiredSkills.includes(skill)
        ? `${skill} 是必要技能，建議優先學習。`
        : `${skill} 是加分技能，有餘力再補強。`,
    ),
  })
})

// ---------- 求職進度（存在 server/data/jobs.json） ----------

const JOBS_FILE = new URL('./data/jobs.json', import.meta.url)

function readJobs() {
  if (!existsSync(JOBS_FILE)) return []
  return JSON.parse(readFileSync(JOBS_FILE, 'utf8'))
}

function writeJobs(jobs) {
  mkdirSync(new URL('./data/', import.meta.url), { recursive: true })
  writeFileSync(JOBS_FILE, JSON.stringify(jobs, null, 2))
}

app.get('/api/jobs', (req, res) => {
  res.json(readJobs())
})

app.post('/api/jobs', (req, res) => {
  const company = req.body.company?.trim()
  const title = req.body.title?.trim()
  if (!company || !title) {
    return res.status(400).json({ error: '請提供公司名稱和職稱' })
  }
  const job = { id: Date.now(), company, title, status: STATUSES[0] }
  writeJobs([...readJobs(), job])
  res.status(201).json(job)
})

// 應徵職缺：求職進度裡已有這筆就把狀態改成「已投遞」，沒有就新增一筆「已投遞」
// 已經投遞過（或狀態更後面）就不動
app.post('/api/jobs/apply', (req, res) => {
  const company = req.body.company?.trim()
  const title = req.body.title?.trim()
  if (!company || !title) {
    return res.status(400).json({ error: '請提供公司名稱和職稱' })
  }
  const jobs = readJobs()
  let job = jobs.find((j) => j.company === company && j.title === title)
  if (!job) {
    job = { id: Date.now(), company, title, status: STATUSES[1] }
    jobs.push(job)
  } else if (job.status === STATUSES[0]) {
    job.status = STATUSES[1]
  }
  writeJobs(jobs)
  res.json(job)
})

app.delete('/api/jobs/:id', (req, res) => {
  const id = Number(req.params.id)
  const jobs = readJobs()
  // 已應徵（狀態不是「尚未投遞」）的職缺不能刪除
  const target = jobs.find((job) => job.id === id)
  if (target && target.status !== STATUSES[0]) {
    return res.status(409).json({ error: '已應徵的職缺不能刪除' })
  }
  writeJobs(jobs.filter((job) => job.id !== id))
  res.status(204).end()
})

app.listen(PORT, () => {
  console.log(`後端已啟動：http://localhost:${PORT}`)
})
