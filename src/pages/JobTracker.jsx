import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'

// 求職進度管理：清單顯示職缺和狀態，也可以手動新增
function JobTracker({ jobs, error, onAddJob, onDelete }) {
  const [company, setCompany] = useState('')
  const [title, setTitle] = useState('')
  const [deleting, setDeleting] = useState(null) // 準備刪除的職缺

  async function handleAdd() {
    if (await onAddJob(company.trim(), title.trim())) {
      setCompany('')
      setTitle('')
    }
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
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>{job.company}</td>
                <td>{job.title}</td>
                {/* 狀態只顯示，不讓使用者手動更改 */}
                <td>{job.status}</td>
                <td>
                  <button className="text-btn" onClick={() => setDeleting(job)}>
                    刪除
                  </button>
                </td>
              </tr>
            ))}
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
