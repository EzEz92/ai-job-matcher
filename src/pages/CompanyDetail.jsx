import { useEffect } from 'react'
import { findCompany, formatK } from '../data/jobLookup'
import JobActions from '../components/JobActions'
import JobTags from '../components/JobTags'

// 公司介紹頁：公司簡介、基本資料、福利、徵才職缺（可以直接應徵）
function CompanyDetail({ companyId, findTrackerJob, onAddJob, onApply, onOpenJob, onBack }) {
  const company = findCompany(companyId)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [companyId])

  if (!company) {
    return (
      <div>
        <button className="text-btn" onClick={onBack}>
          ← 返回
        </button>
        <p>找不到這間公司。</p>
      </div>
    )
  }

  return (
    <div>
      <button className="text-btn" onClick={onBack}>
        ← 返回
      </button>

      <div className="card">
        <h3 className="company-name">{company.name}</h3>
        <div className="hint">
          {company.industry}・{company.location}・{company.size}
        </div>
      </div>

      <div className="card">
        <h3>公司簡介</h3>
        {company.about.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      <div className="card">
        <h3>基本資料</h3>
        <p>
          <strong>產業類別：</strong>
          {company.industry}
        </p>
        <p>
          <strong>員工人數：</strong>
          {company.size}
        </p>
        <p>
          <strong>成立年份：</strong>
          {company.founded} 年
        </p>
        <p>
          <strong>資本額：</strong>
          新台幣 {company.capital}
        </p>
        <p>
          <strong>公司地址：</strong>
          {company.address}
        </p>
      </div>

      <div className="card">
        <h3>公司福利</h3>
        <ul>
          {company.benefits.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      </div>

      <div className="card">
        <h3>徵才職缺（{company.jobs.length}）</h3>
        <ul className="company-jobs">
          {company.jobs.map((job) => (
            <li key={job.id}>
              <div className="company-job-row">
                <div>
                  <button className="job-link" onClick={() => onOpenJob(job.id)}>
                    {job.title}
                  </button>
                  <span className="hint">
                    {' '}
                    月薪 {formatK(job.salaryMin)} ~ {formatK(job.salaryMax)}
                  </span>
                </div>
                <JobActions
                  companyName={company.name}
                  jobTitle={job.title}
                  trackerJob={findTrackerJob(company.name, job.title)}
                  onApply={onApply}
                  onAdd={() => onAddJob(company.name, job.title)}
                />
              </div>
              <JobTags tags={job.tags} />
              {job.skills.map((s) => (
                <span key={s} className="tag">
                  {s}
                </span>
              ))}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default CompanyDetail
