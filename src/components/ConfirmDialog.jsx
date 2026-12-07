import { useEffect } from 'react'

// 自製確認對話框：蓋住整個畫面，中間一個白色框，有「確定」「取消」
// 點背景或按 Esc 也算取消；danger 為 false 時確定鈕改用一般的紫色按鈕
function ConfirmDialog({ message, confirmText = '刪除', danger = true, onConfirm, onCancel }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  return (
    <div className="dialog-backdrop" onClick={onCancel}>
      <div className="dialog" role="dialog" onClick={(e) => e.stopPropagation()}>
        <p>{message}</p>
        <div className="dialog-actions">
          <button className="text-btn" onClick={onCancel}>
            取消
          </button>
          <button className={danger ? 'danger-btn' : 'primary-btn'} onClick={onConfirm} autoFocus>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog
