import { Plus, Trash2 } from 'lucide-react'

const PLACEHOLDERS = [
  '[STATUS]',
  '[BODY]',
  '[CONNECTED]',
  '[RESPONSE_TIME]',
  '[IP]',
  '[CERTIFICATE_EXPIRATION]',
  '[DOMAIN_EXPIRATION]',
  '[DNS_RCODE]',
]

const COMPARATORS = ['==', '!=', '>', '<', '>=', '<=']

interface Props {
  value: string[]
  onChange: (v: string[]) => void
}

function parseCondition(condition: string) {
  const match = condition.match(/^(\S+)\s*(==|!=|>=|<=|>|<)\s*(.*)$/)
  if (!match) {
    return { placeholder: '', comparator: '==', expected: condition }
  }
  return { placeholder: match[1], comparator: match[2], expected: match[3] }
}

function buildCondition(placeholder: string, comparator: string, expected: string) {
  if (!placeholder && !expected) return ''
  if (!placeholder) return expected
  return `${placeholder} ${comparator || '=='} ${expected}`.trim()
}

export function ConditionsEditor({ value, onChange }: Props) {
  const add = () => onChange([...value, '[STATUS] == 200'])
  const remove = (i: number) => onChange(value.filter((_, idx) => idx !== i))
  const update = (i: number, condition: string) => onChange(value.map((c, idx) => (idx === i ? condition : c)))

  return (
    <section className="rounded-lg border border-gray-200 bg-white">
      <div className="flex items-start justify-between gap-3 border-b px-4 py-3">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">健康判断条件</h3>
          <p className="mt-0.5 text-xs text-gray-500">条件决定监控规则是否健康。多条条件需要全部通过。</p>
        </div>
        <button className="btn-secondary text-xs shrink-0" type="button" onClick={add}>
          <Plus className="h-3 w-3" /> 添加条件
        </button>
      </div>

      {value.length === 0 ? (
        <div className="px-4 py-6 text-center text-xs text-gray-400">
          没有条件时，此规则会始终被视为健康。
        </div>
      ) : (
        <div className="divide-y">
          {value.map((cond, i) => {
            const parsed = parseCondition(cond)
            const customPlaceholder = parsed.placeholder && !PLACEHOLDERS.includes(parsed.placeholder)
            return (
              <div key={i} className="grid gap-3 px-4 py-3 md:grid-cols-[1.4fr_0.7fr_1.6fr_auto]">
                <div>
                  <label className="label text-xs">占位符</label>
                  {customPlaceholder ? (
                    <input
                      className="input font-mono text-sm"
                      value={parsed.placeholder}
                      onChange={(e) => update(i, buildCondition(e.target.value, parsed.comparator, parsed.expected))}
                    />
                  ) : (
                    <select
                      className="input font-mono text-sm"
                      value={parsed.placeholder || '[STATUS]'}
                      onChange={(e) => update(i, buildCondition(e.target.value, parsed.comparator, parsed.expected))}
                    >
                      {PLACEHOLDERS.map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                  )}
                </div>
                <div>
                  <label className="label text-xs">比较符</label>
                  <select
                    className="input font-mono text-sm"
                    value={parsed.comparator}
                    onChange={(e) => update(i, buildCondition(parsed.placeholder || '[STATUS]', e.target.value, parsed.expected))}
                  >
                    {COMPARATORS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label text-xs">值</label>
                  <input
                    className="input font-mono text-sm"
                    value={parsed.expected}
                    onChange={(e) => update(i, buildCondition(parsed.placeholder || '[STATUS]', parsed.comparator, e.target.value))}
                    placeholder="200"
                  />
                </div>
                <div className="flex items-end justify-end">
                  <button className="p-2 text-red-400 hover:text-red-600" type="button" onClick={() => remove(i)} title="删除条件">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="md:col-span-4 rounded bg-gray-50 px-2 py-1 font-mono text-[11px] text-gray-500">
                  {cond || '尚未填写条件'}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
