import { Plus, Trash2 } from 'lucide-react'
import type { Announcement } from '../../types/gatus'

interface Props {
  value: Announcement[]
  onChange: (v: Announcement[]) => void
}

const TYPES = ['none', 'outage', 'warning', 'information', 'operational'] as const
const TYPE_LABELS: Record<string, string> = {
  none: '无',
  outage: '故障',
  warning: '警告',
  information: '信息',
  operational: '正常',
}

export function AnnouncementsForm({ value, onChange }: Props) {
  const add = () =>
    onChange([
      ...value,
      { message: '', type: 'information', timestamp: new Date().toISOString() },
    ])
  const remove = (i: number) => onChange(value.filter((_, idx) => idx !== i))
  const update = (i: number, patch: Partial<Announcement>) =>
    onChange(value.map((a, idx) => (idx === i ? { ...a, ...patch } : a)))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="section-title mb-0">公告</h2>
        <button className="btn-secondary text-sm" onClick={add}>
          <Plus className="h-4 w-4" /> 添加公告
        </button>
      </div>

      {value.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-8 border border-dashed rounded-md">
          暂无公告。添加后会在状态页显示横幅。
        </p>
      )}

      <div className="space-y-4">
        {value.map((ann, i) => (
          <div key={i} className="border rounded-md p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">公告 {i + 1}</span>
              <button className="text-red-400 hover:text-red-600" onClick={() => remove(i)}>
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">类型</label>
                <select
                  className="input"
                  value={ann.type ?? 'none'}
                  onChange={(e) => update(i, { type: e.target.value as Announcement['type'] })}
                >
                  {TYPES.map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
                </select>
              </div>
              <div>
                <label className="label">时间</label>
                <input
                  type="datetime-local"
                  className="input"
                  value={ann.timestamp ? ann.timestamp.slice(0, 16) : ''}
                  onChange={(e) => update(i, { timestamp: new Date(e.target.value).toISOString() })}
                />
              </div>
            </div>
            <div>
              <label className="label">内容</label>
              <textarea
                className="input"
                rows={2}
                value={ann.message}
                onChange={(e) => update(i, { message: e.target.value })}
                placeholder="显示在状态页上的公告内容"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id={`ann-archived-${i}`}
                checked={ann.archived ?? false}
                onChange={(e) => update(i, { archived: e.target.checked })}
              />
              <label htmlFor={`ann-archived-${i}`} className="text-sm text-gray-700">已归档（显示在历史记录）</label>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
