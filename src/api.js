// 呼叫後端 API 的小工具
// 開發時 Vite 會把 /api 開頭的請求轉給後端（見 vite.config.js）
async function request(method, url, body) {
  let res
  try {
    res = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('無法連線到後端，請確認後端有啟動。')
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || `後端發生錯誤（${res.status}）`)
  }
  return res.status === 204 ? null : res.json()
}

export const api = {
  analyze: (text) => request('POST', '/api/analyze', { text }),
  interview: (text) => request('POST', '/api/interview', { text }),
  matchAdvice: (missing, requiredSkills) =>
    request('POST', '/api/match-advice', { missing, requiredSkills }),
  getJobs: () => request('GET', '/api/jobs'),
  addJob: (company, title) => request('POST', '/api/jobs', { company, title }),
  applyJob: (company, title) => request('POST', '/api/jobs/apply', { company, title }),
  deleteJob:(id) => request('DELETE', `/api/jobs/${id}`),
}
