import { useState } from 'react'
import TagEditor from '../components/TagEditor'
import ConfirmDialog from '../components/ConfirmDialog'

// 可以新增多筆的欄位：每筆有哪些輸入欄
const EDUCATION_FIELDS = [
  { key: 'school', placeholder: '學校' },
  { key: 'department', placeholder: '科系' },
  { key: 'degree', placeholder: '學位' },
]
const EXPERIENCE_FIELDS = [
  { key: 'company', placeholder: '公司' },
  { key: 'title', placeholder: '職稱' },
  { key: 'period', placeholder: '期間，例如 2022/07 ~ 2024/06' },
]
const PORTFOLIO_FIELDS = [
  { key: 'name', placeholder: '作品名稱' },
  { key: 'url', placeholder: '連結網址' },
  { key: 'description', placeholder: '簡短說明' },
]

// 頭像：有圖片就顯示圖片，沒有就顯示姓名第一個字
function Avatar({ src, name }) {
  return src ? (
    <img className="avatar" src={src} alt="頭像" />
  ) : (
    <div className="avatar">{name ? name[0] : '?'}</div>
  )
}

// 每一區的外框：右上角有「編輯」，按下後只有這一區變成輸入框
// keys：這一區負責的欄位；view / edit：檢視和編輯時要顯示的內容
function Section({ title, keys, profile, onSave, view, edit }) {
  const [draft, setDraft] = useState(null) // null 代表沒有在編輯

  function startEdit() {
    setDraft(Object.fromEntries(keys.map((k) => [k, profile[k]])))
  }

  function setField(key, value) {
    setDraft((d) => ({ ...d, [key]: value }))
  }

  function save() {
    onSave({ ...profile, ...draft })
    setDraft(null)
  }

  return (
    <div className="card">
      <div className="section-header">
        <h3>{title}</h3>
        {!draft && (
          <button className="text-btn" onClick={startEdit}>
            編輯
          </button>
        )}
      </div>

      {draft ? (
        <>
          {edit(draft, setField)}
          <div className="inline-form section-actions">
            <button className="primary-btn" onClick={save}>
              儲存
            </button>
            <button className="text-btn" onClick={() => setDraft(null)}>
              取消
            </button>
          </div>
        </>
      ) : (
        view()
      )}
    </div>
  )
}

// 多筆資料的編輯器（學歷、工作經歷、作品集共用）
function ListEditor({ items, fields, onChange }) {
  const [deleting, setDeleting] = useState(null) // 準備刪除的那一筆的位置

  function update(index, key, value) {
    onChange(items.map((item, i) => (i === index ? { ...item, [key]: value } : item)))
  }

  function add() {
    const empty = Object.fromEntries(fields.map((f) => [f.key, '']))
    onChange([...items, empty])
  }

  return (
    <div>
      {items.map((item, index) => (
        <div key={index} className="inline-form list-row">
          {fields.map((f) => (
            <input
              key={f.key}
              placeholder={f.placeholder}
              value={item[f.key]}
              onChange={(e) => update(index, f.key, e.target.value)}
            />
          ))}
          <button className="text-btn" onClick={() => setDeleting(index)}>
            刪除
          </button>
        </div>
      ))}
      <button className="text-btn" onClick={add}>
        ＋ 新增一筆
      </button>

      {deleting !== null && (
        <ConfirmDialog
          message="確定要刪除這一筆嗎？"
          onConfirm={() => {
            onChange(items.filter((_, i) => i !== deleting))
            setDeleting(null)
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  )
}

// 單行輸入欄（左邊文字、下面輸入框）
function Field({ label, value, onChange }) {
  return (
    <label className="field">
      {label}
      <input value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

function Profile({ profile, onSave }) {
  const p = profile
  const common = { profile, onSave } // 每一區都要傳的東西

  return (
    <div className="page profile">
      <Section
        {...common}
        title="基本資料"
        keys={['avatar', 'name', 'email', 'phone']}
        view={() => (
          <div className="profile-header">
            <Avatar src={p.avatar} name={p.name} />
            <div>
              <div className="profile-name">{p.name || '（尚未填寫姓名）'}</div>
              <div className="hint">
                {p.email || '—'}・{p.phone || '—'}
              </div>
            </div>
          </div>
        )}
        edit={(d, set) => (
          <>
            <div className="inline-form">
              <Avatar src={d.avatar} name={d.name} />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files[0]
                  if (!file) return
                  const reader = new FileReader()
                  reader.onload = () => set('avatar', reader.result)
                  reader.readAsDataURL(file)
                }}
              />
              {d.avatar && (
                <button className="text-btn" onClick={() => set('avatar', '')}>
                  移除頭像
                </button>
              )}
            </div>
            <Field label="姓名" value={d.name} onChange={(v) => set('name', v)} />
            <Field label="Email" value={d.email} onChange={(v) => set('email', v)} />
            <Field label="電話" value={d.phone} onChange={(v) => set('phone', v)} />
          </>
        )}
      />

      <Section
        {...common}
        title="自我介紹"
        keys={['intro']}
        view={() => <p className="pre-line">{p.intro || '尚未填寫'}</p>}
        edit={(d, set) => (
          <textarea
            rows={4}
            value={d.intro}
            onChange={(e) => set('intro', e.target.value)}
          />
        )}
      />

      <Section
        {...common}
        title="求職意向"
        keys={['desiredTitle', 'desiredLocation']}
        view={() => (
          <>
            <p>希望職稱：{p.desiredTitle || '—'}</p>
            <p>希望地點：{p.desiredLocation || '—'}</p>
          </>
        )}
        edit={(d, set) => (
          <>
            <Field
              label="希望職稱"
              value={d.desiredTitle}
              onChange={(v) => set('desiredTitle', v)}
            />
            <Field
              label="希望地點"
              value={d.desiredLocation}
              onChange={(v) => set('desiredLocation', v)}
            />
          </>
        )}
      />

      <Section
        {...common}
        title="專長標籤"
        keys={['skills']}
        view={() =>
          p.skills.length > 0
            ? p.skills.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))
            : '尚未填寫'
        }
        edit={(d, set) => (
          <TagEditor tags={d.skills} onChange={(v) => set('skills', v)} />
        )}
      />

      <Section
        {...common}
        title="學歷"
        keys={['education']}
        view={() =>
          p.education.length > 0 ? (
            <ul>
              {p.education.map((e, i) => (
                <li key={i}>
                  {e.school} {e.department} {e.degree}
                </li>
              ))}
            </ul>
          ) : (
            '尚未填寫'
          )
        }
        edit={(d, set) => (
          <ListEditor
            items={d.education}
            fields={EDUCATION_FIELDS}
            onChange={(v) => set('education', v)}
          />
        )}
      />

      <Section
        {...common}
        title="工作經歷"
        keys={['experience']}
        view={() =>
          p.experience.length > 0 ? (
            <ul>
              {p.experience.map((e, i) => (
                <li key={i}>
                  {e.company} - {e.title}
                  {e.period && <span className="hint">（{e.period}）</span>}
                </li>
              ))}
            </ul>
          ) : (
            '尚未填寫'
          )
        }
        edit={(d, set) => (
          <ListEditor
            items={d.experience}
            fields={EXPERIENCE_FIELDS}
            onChange={(v) => set('experience', v)}
          />
        )}
      />

      <Section
        {...common}
        title="作品集"
        keys={['portfolio']}
        view={() =>
          p.portfolio.length > 0 ? (
            <ul>
              {p.portfolio.map((w, i) => (
                <li key={i}>
                  {/* 只有 http 開頭的網址才做成連結 */}
                  {/^https?:\/\//.test(w.url) ? (
                    <a href={w.url} target="_blank" rel="noreferrer">
                      {w.name || w.url}
                    </a>
                  ) : (
                    w.name
                  )}
                  {w.description && <div className="hint">{w.description}</div>}
                </li>
              ))}
            </ul>
          ) : (
            '尚未填寫'
          )
        }
        edit={(d, set) => (
          <ListEditor
            items={d.portfolio}
            fields={PORTFOLIO_FIELDS}
            onChange={(v) => set('portfolio', v)}
          />
        )}
      />
    </div>
  )
}

export default Profile
