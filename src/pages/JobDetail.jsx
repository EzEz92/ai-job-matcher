import { useEffect, useState } from 'react'
import { findJob, formatK } from '../data/jobLookup'
import ConfirmDialog from '../components/ConfirmDialog'
import JobTags from '../components/JobTags'

const NOT_APPLIED = '尚未投遞' // 求職進度裡「只加入、還沒應徵」的狀態

// 職缺詳情頁：顯示職缺描述，可以應徵或加入求職進度
// findTrackerJob 用來找求職進度裡同公司同職稱的那一筆
// 公司名稱可以點，進到公司介紹頁（onOpenCompany）
// onAnalyze：用這個職缺的資料產生職缺分析結果，交給「AI 職缺分析」頁顯示
function JobDetail({
  jobId,
  findTrackerJob,
  onApply,
  onAddJob,
  onOpenCompany,
  onAnalyze,
  onBack,
}) {
  const [details, setDetails] = useState(null)
  const [confirming, setConfirming] = useState(false)
  const found = findJob(jobId)

  // 職缺描述資料比較大，進到詳情頁才載入
  useEffect(() => {
    window.scrollTo(0, 0)
    import('../data/jobDetails.json').then((m) => setDetails(m.default))
  }, [jobId])

  if (!found) {
    return (
      <div>
        <button className="text-btn" onClick={onBack}>
          ← 返回
        </button>
        <p>找不到這個職缺。</p>
      </div>
    )
  }

  const { job, company } = found
  const detail = details?.[job.id]
  const trackerJob = findTrackerJob(company.name, job.title)
  const applied = trackerJob && trackerJob.status !== NOT_APPLIED

  return (
    <div>
      <button className="text-btn" onClick={onBack}>
        ← 返回
      </button>

      <div className="card">
        <h3 className="company-name">{job.title}</h3>
        <JobTags tags={job.tags} />
        <div className="hint">
          <button className="job-link" onClick={() => onOpenCompany(company.id)}>
            {company.name}
          </button>
          ・{company.location}・月薪 {formatK(job.salaryMin)} ~{' '}
          {formatK(job.salaryMax)}
        </div>
        <div className="job-actions">
          {applied ? (
            <span className="hint">已應徵（目前狀態：{trackerJob.status}）</span>
          ) : (
            <button className="primary-btn" onClick={() => setConfirming(true)}>
              應徵
            </button>
          )}
          {!trackerJob && (
            <button className="text-btn" onClick={() => onAddJob(company.name, job.title)}>
              ＋ 加入求職進度
            </button>
          )}
          {trackerJob && !applied && <span className="hint">已加入求職進度</span>}
          <button
            className="text-btn"
            disabled={!detail}
            onClick={() =>
              onAnalyze({
                title: job.tags[0], // 職位名稱＝第一個職位標籤（職務類別）
                requiredSkills: job.skills,
                bonusSkills: [],
                duties: detail.duties,
              })
            }
          >
            分析這個職缺 →
          </button>
        </div>
      </div>

      {!detail ? (
        <p className="hint">載入職缺內容中…</p>
      ) : (
        <>
          <div className="card">
            <h3>工作內容</h3>
            <ul>
              {detail.duties.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>

          <div className="card">
            <h3>需求條件</h3>
            <p>
              <strong>學歷要求：</strong>
              {detail.education}
            </p>
            <p>
              <strong>工作經驗：</strong>
              {detail.experience}
            </p>
            <strong>擅長技能：</strong>
            {job.skills.map((s) => (
              <span key={s} className="tag">
                {s}
              </span>
            ))}
          </div>

          <div className="card">
            <h3>工作時間與休假</h3>
            <p>
              <strong>上班時段：</strong>
              {detail.workHours}
            </p>
            <p>
              <strong>休假制度：</strong>
              {detail.holiday}
            </p>
          </div>

          <div className="card">
            <h3>福利制度</h3>
            <ul>
              {detail.benefits.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        </>
      )}

      <div className="card">
        <h3>關於公司</h3>
        <p>
          <button className="job-link" onClick={() => onOpenCompany(company.id)}>
            {company.name}
          </button>
        </p>
        <div className="hint">
          {company.industry}・{company.location}・{company.size}
        </div>
        <p>{company.description}</p>
        <button className="text-btn" onClick={() => onOpenCompany(company.id)}>
          查看公司介紹 →
        </button>
      </div>

      {confirming && (
        <ConfirmDialog
          message={`確定要應徵「${company.name}－${job.title}」嗎？應徵後求職進度會顯示「已投遞」。`}
          confirmText="應徵"
          danger={false}
          onConfirm={async () => {
            setConfirming(false)
            await onApply(company.name, job.title)
          }}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  )
}

export default JobDetail
