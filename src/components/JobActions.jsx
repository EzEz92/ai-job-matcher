import { useState } from 'react'
import TrackerLabel from './TrackerLabel'
import ConfirmDialog from './ConfirmDialog'

// 職缺清單右邊的按鈕：已應徵只顯示文字；還沒應徵就顯示加入求職進度的狀態＋「應徵」
// 按「應徵」會先跳確認視窗
function JobActions({ companyName, jobTitle, trackerJob, onApply, onAdd }) {
  const [confirming, setConfirming] = useState(false)

  if (trackerJob && trackerJob.status !== '尚未投遞') {
    return <span className="hint">已應徵</span>
  }

  return (
    <div className="job-actions">
      <TrackerLabel trackerJob={trackerJob} onAdd={onAdd} />
      <button className="primary-btn small-btn" onClick={() => setConfirming(true)}>
        應徵
      </button>
      {confirming && (
        <ConfirmDialog
          message={`確定要應徵「${companyName}－${jobTitle}」嗎？應徵後求職進度會顯示「已投遞」。`}
          confirmText="應徵"
          danger={false}
          onConfirm={async () => {
            setConfirming(false)
            await onApply(companyName, jobTitle)
          }}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  )
}

export default JobActions
