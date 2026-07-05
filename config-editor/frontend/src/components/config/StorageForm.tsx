import type { StorageConfig } from '../../types/gatus'

interface Props {
  value: StorageConfig
  onChange: (v: StorageConfig) => void
}

export function StorageForm({ value, onChange }: Props) {
  const set = (patch: Partial<StorageConfig>) => onChange({ ...value, ...patch })

  return (
    <div className="space-y-4">
      <h2 className="section-title">存储</h2>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">类型</label>
          <select
            className="input"
            value={value.type ?? 'memory'}
            onChange={(e) => set({ type: e.target.value as StorageConfig['type'] })}
          >
            <option value="memory">memory（内存，不持久化）</option>
            <option value="sqlite">sqlite（文件存储）</option>
            <option value="postgres">postgres（PostgreSQL）</option>
          </select>
        </div>
        <div>
          <label className="label">路径 / 连接串</label>
          <input
            className="input"
            placeholder="data.db or postgres://user:pass@host/db"
            value={value.path ?? ''}
            onChange={(e) => set({ path: e.target.value })}
            disabled={value.type === 'memory'}
          />
        </div>
        <div>
          <label className="label">每条规则最大结果数</label>
          <input
            type="number"
            className="input"
            value={value['maximum-number-of-results'] ?? ''}
            onChange={(e) => set({ 'maximum-number-of-results': parseInt(e.target.value) || undefined })}
          />
        </div>
        <div>
          <label className="label">每条规则最大事件数</label>
          <input
            type="number"
            className="input"
            value={value['maximum-number-of-events'] ?? ''}
            onChange={(e) => set({ 'maximum-number-of-events': parseInt(e.target.value) || undefined })}
          />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="caching"
          checked={value.caching ?? false}
          onChange={(e) => set({ caching: e.target.checked })}
        />
        <label htmlFor="caching" className="text-sm text-gray-700">启用写穿缓存</label>
      </div>
    </div>
  )
}
