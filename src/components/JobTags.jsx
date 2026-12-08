// 職位標籤（例如「全端工程師」），和技能標籤用不同顏色區分
function JobTags({ tags }) {
  return (
    <div className="job-tags">
      {tags.map((t) => (
        <span key={t} className="tag tag-role">
          {t}
        </span>
      ))}
    </div>
  )
}

export default JobTags
