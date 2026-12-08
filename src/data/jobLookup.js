import COMPANIES from './companies.json'

// 薪資顯示成 K，例如 45000 → 45K
export const formatK = (n) => `${n / 1000}K`

// 職缺編號 → { job, company }，找不到回傳 null
export function findJob(id) {
  for (const company of COMPANIES) {
    const job = company.jobs.find((j) => j.id === id)
    if (job) return { job, company }
  }
  return null
}

// 公司名稱＋職稱 → 職缺編號，找不到（例如手動新增的）回傳 null
export function findJobId(companyName, title) {
  const company = COMPANIES.find((c) => c.name === companyName)
  return company?.jobs.find((j) => j.title === title)?.id ?? null
}

// 公司編號 → 公司，找不到回傳 null
export function findCompany(id) {
  return COMPANIES.find((c) => c.id === id) ?? null
}

// 公司名稱 → 公司編號，找不到（例如手動新增的）回傳 null
export function findCompanyId(name) {
  return COMPANIES.find((c) => c.name === name)?.id ?? null
}

// 職位標籤 → 有這個標籤的職缺 [{ job, company }]
export function findJobsByTag(tag) {
  return COMPANIES.flatMap((company) =>
    company.jobs.filter((job) => job.tags.includes(tag)).map((job) => ({ job, company })),
  )
}
