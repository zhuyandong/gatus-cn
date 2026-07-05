import type { MaintenanceWindow } from '../../types/gatus'

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const WEEKDAY_LABELS: Record<string, string> = {
  Monday: '周一',
  Tuesday: '周二',
  Wednesday: '周三',
  Thursday: '周四',
  Friday: '周五',
  Saturday: '周六',
  Sunday: '周日',
}

interface Props {
  value: MaintenanceWindow
  onChange: (v: MaintenanceWindow) => void
  title?: string
}

export function MaintenanceForm({ value, onChange, title = '全局维护窗口' }: Props) {
  const set = (patch: Partial<MaintenanceWindow>) => onChange({ ...value, ...patch })
  const every = value.every ?? []

  const toggleDay = (day: string) => {
    const next = every.includes(day) ? every.filter((d) => d !== day) : [...every, day]
    set({ every: next })
  }

  return (
    <div className="space-y-4">
      <h2 className="section-title">{title}</h2>
      <p className="text-sm text-gray-500">维护窗口期间不会发送告警通知。</p>

      <div className="flex items-center gap-2">
        <input type="checkbox" id="maint-enabled" checked={value.enabled ?? false} onChange={(e) => set({ enabled: e.target.checked })} />
        <label htmlFor="maint-enabled" className="text-sm text-gray-700">启用维护窗口</label>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="label">开始时间（HH:MM）</label>
          <input className="input" placeholder="23:00" value={value.start ?? ''} onChange={(e) => set({ start: e.target.value })} />
        </div>
        <div>
          <label className="label">持续时间</label>
          <input className="input" placeholder="4h" value={value.duration ?? ''} onChange={(e) => set({ duration: e.target.value })} />
        </div>
        <div>
          <label className="label">时区</label>
          <input className="input" placeholder="UTC" value={value.timezone ?? ''} onChange={(e) => set({ timezone: e.target.value })} />
        </div>
      </div>

      <div>
        <label className="label">重复日期（留空表示每天）</label>
        <div className="flex flex-wrap gap-2">
          {WEEKDAYS.map((day) => (
            <button
              key={day}
              type="button"
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                every.includes(day)
                  ? 'bg-brand-600 text-white border-brand-600'
                  : 'bg-white text-gray-600 border-gray-300 hover:border-brand-400'
              }`}
              onClick={() => toggleDay(day)}
            >
              {WEEKDAY_LABELS[day]}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
