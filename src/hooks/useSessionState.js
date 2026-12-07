import { useEffect, useState } from 'react'

// 和 useState 一樣，但值會存在 sessionStorage，重新整理後還在
// （關掉瀏覽器分頁就會清掉）
export function useSessionState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = sessionStorage.getItem(key)
      return saved === null ? initial : JSON.parse(saved)
    } catch {
      return initial
    }
  })
  useEffect(() => {
    sessionStorage.setItem(key, JSON.stringify(value))
  }, [key, value])
  return [value, setValue]
}
