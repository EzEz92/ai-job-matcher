import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import { findCompanyId, findJobId } from '../data/jobLookup'

// 求職進度管理：清單顯示職缺和狀態，也可以手動新增
// 從「尋找公司」來的職缺可以點公司或職稱看詳情（detailView 有值時顯示詳情）
function JobTracker({
  jobs,
  error,
  onAddJob,
  onDelete,
  detailView,
  onOpenJob,
  onOpenCompany,
}) {
  const [company, setCompany] = useState('')
  const [title, setTitle] = useState('')
  const [deleting, setDeleting] = useState(null) // 準備刪除的職缺

  async function handleAdd() {
    if (await onAddJob(company.trim(), title.trim())) {
      setCompany('')
      setTitle('')
    }
  }

  if (detailView) {
    return <div className="page">{detailView}</div>
  }

  return (
    <div className="page">
      <div className="inline-form">
        <input
          placeholder="公司名稱"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />
        <input
          placeholder="職稱"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button
          className="primary-btn"
          onClick={handleAdd}
          disabled={!company.trim() || !title.trim()}
        >
          新增
        </button>
      </div>

      {error && <p className="error-text">{error}</p>}

      {jobs.length === 0 ? (
        <p>目前還沒有職缺。</p>
      ) : (
        <table className="tracker-table">
          <thead>
            <tr>
              <th>公司</th>
              <th>職稱</th>
              <th>狀態</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => {
              // 手動新增、公司資料裡找不到的職缺沒有詳情，維持純文字
              const detailId = findJobId(job.company, job.title)
              const companyId = findCompanyId(job.company)
              return (
                <tr key={job.id}>
                  <td>
                    {companyId ? (
                      <button className="job-link" onClick={() => onOpenCompany(companyId)}>
                        {job.company}
                      </button>
                    ) : (
                      job.company
                    )}
                  </td>
                  <td>
                    {detailId ? (
                      <button className="job-link" onClick={() => onOpenJob(detailId)}>
                        {job.title}
                      </button>
                    ) : (
                      job.title
                    )}
                  </td>
                  {/* 狀態只顯示，不讓使用者手動更改 */}
                  <td>{job.status}</td>
                  <td>
                    {/* 已應徵（狀態不是「尚未投遞」）的職缺不能刪除 */}
                    {job.status === '尚未投遞' && (
                      <button className="text-btn" onClick={() => setDeleting(job)}>
                        刪除
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}

      {deleting && (
        <ConfirmDialog
          message={`確定要刪除「${deleting.company}－${deleting.title}」嗎？刪除後無法復原。`}
          onConfirm={() => {
            onDelete(deleting.id)
            setDeleting(null)
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  )
}

export default JobTracker
