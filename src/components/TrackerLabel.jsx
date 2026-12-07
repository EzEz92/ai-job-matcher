// 職缺清單右邊的狀態：已應徵／已加入，還沒加入就顯示加入按鈕
function TrackerLabel({ trackerJob, onAdd }) {
  if (!trackerJob) {
    return (
      <button className="text-btn" onClick={onAdd}>
        ＋ 加入求職進度
      </button>
    )
  }
  return <span className="hint">{trackerJob.status === '尚未投遞' ? '已加入' : '已應徵'}</span>
}

export default TrackerLabel
