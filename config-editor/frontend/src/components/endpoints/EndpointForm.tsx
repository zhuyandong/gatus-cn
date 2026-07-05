import { useEffect, useMemo, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import type { Endpoint, DNSConfig, SSHConfig, ClientConfig } from '../../types/gatus'
import { ConditionsEditor } from './ConditionsEditor'
import { AlertsEditor } from './AlertsEditor'
import { MaintenanceForm } from '../config/MaintenanceForm'

const TYPE_OPTIONS = [
  { value: 'https://', label: 'HTTP', targetPrefix: 'https://' },
  { value: 'icmp://', label: 'ICMP', targetPrefix: '' },
  { value: 'tcp://', label: 'TCP', targetPrefix: '' },
  { value: 'udp://', label: 'UDP', targetPrefix: '' },
  { value: 'dns://', label: 'DNS', targetPrefix: '' },
  { value: 'tls://', label: 'TLS', targetPrefix: '' },
  { value: 'starttls://', label: 'STARTTLS', targetPrefix: '' },
  { value: 'sctp://', label: 'SCTP', targetPrefix: '' },
  { value: 'ssh://', label: 'SSH', targetPrefix: '' },
  { value: 'grpc://', label: 'GRPC', targetPrefix: '' },
  { value: 'grpcs://', label: 'GRPCS', targetPrefix: '' },
  { value: 'ws://', label: 'WEBSOCKET', targetPrefix: '' },
  { value: 'wss://', label: 'WEBSOCKET TLS', targetPrefix: '' },
]

const METHOD_OPTIONS = ['GET', 'POST', 'DELETE', 'PUT', 'PATCH', 'OPTIONS', 'TRACE']
const INTERVAL_OPTIONS = ['1h', '30m', '10m', '5m', '3m', '2m', '1m', '30s']

interface Props {
  value: Endpoint
  onChange: (v: Endpoint) => void
  onCancel: () => void
  onSave: () => void
  configuredProviders: string[]
}

type PairRow = { id: string; key: string; value: string }

function getScheme(url: string) {
  const match = url.match(/^([a-z-]+:\/\/)/)
  return match ? match[1] : 'https://'
}

function stripScheme(url: string, scheme: string) {
  return url.startsWith(scheme) ? url.slice(scheme.length) : url
}

function pairsFromRecord(record?: Record<string, string>): PairRow[] {
  const rows = Object.entries(record ?? {}).map(([key, value], index) => ({ id: `${key}-${index}`, key, value }))
  return rows.length ? rows : [{ id: 'empty-0', key: '', value: '' }]
}

function recordFromPairs(rows: PairRow[]) {
  const out: Record<string, string> = {}
  rows.forEach((row) => {
    if (row.key.trim()) out[row.key.trim()] = row.value
  })
  return out
}

function nextPairId() {
  return `row-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function EndpointForm({ value, onChange, onCancel, onSave, configuredProviders }: Props) {
  const [scheme, setScheme] = useState(getScheme(value.url || ''))
  const [headers, setHeaders] = useState<PairRow[]>(() => pairsFromRecord(value.headers))
  const [labels, setLabels] = useState<PairRow[]>(() => pairsFromRecord(value['extra-labels']))
  const [advancedOpen, setAdvancedOpen] = useState(false)

  const set = (patch: Partial<Endpoint>) => onChange({ ...value, ...patch })

  useEffect(() => {
    setScheme(getScheme(value.url || ''))
    setHeaders(pairsFromRecord(value.headers))
    setLabels(pairsFromRecord(value['extra-labels']))
  }, [value.name])

  const typeOption = useMemo(
    () => TYPE_OPTIONS.find((option) => option.value === scheme) ?? TYPE_OPTIONS[0],
    [scheme],
  )

  const target = stripScheme(value.url || '', scheme)
  const isHTTP = scheme === 'http://' || scheme === 'https://'
  const isDNS = scheme === 'dns://'
  const isSSH = scheme === 'ssh://'

  const handleTypeChange = (newScheme: string) => {
    const option = TYPE_OPTIONS.find((item) => item.value === newScheme)
    const nextTarget = target || option?.targetPrefix || ''
    setScheme(newScheme)
    set({ url: `${newScheme}${stripScheme(nextTarget, newScheme)}` })
  }

  const handleTargetChange = (nextTarget: string) => {
    set({ url: `${scheme}${stripScheme(nextTarget, scheme)}` })
  }

  const updateHeaderRows = (rows: PairRow[]) => {
    setHeaders(rows)
    set({ headers: recordFromPairs(rows) })
  }

  const updateLabelRows = (rows: PairRow[]) => {
    setLabels(rows)
    set({ 'extra-labels': recordFromPairs(rows) })
  }

  return (
    <div className="flex max-h-[calc(92dvh-7rem)] flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        <div className="space-y-5">
          <section className="rounded-lg border border-gray-200 bg-white">
            <div className="flex items-start justify-between gap-3 border-b px-4 py-3">
              <div>
                <h3 className="text-sm font-semibold text-gray-900">基础信息</h3>
                <p className="mt-0.5 text-xs text-gray-500">设置监控对象、检测周期和请求方式。</p>
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input type="checkbox" checked={value.enabled !== false} onChange={(e) => set({ enabled: e.target.checked })} />
                启用
              </label>
            </div>

            <div className="space-y-4 p-4">
              <div className="grid gap-4 md:grid-cols-[1fr_0.38fr]">
                <div>
                  <label className="label">名称</label>
                  <input className="input" value={value.name} onChange={(e) => set({ name: e.target.value })} placeholder="example" required />
                </div>
                <div>
                  <label className="label">分组</label>
                  <input className="input" value={value.group ?? ''} onChange={(e) => set({ group: e.target.value })} placeholder="可选" />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-[0.7fr_0.7fr_1.8fr_0.65fr]">
                <div>
                  <label className="label">类型</label>
                  <select className="input" value={scheme} onChange={(e) => handleTypeChange(e.target.value)}>
                    {TYPE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">方法</label>
                  <select
                    className="input"
                    value={value.method ?? 'GET'}
                    onChange={(e) => set({ method: e.target.value })}
                    disabled={!isHTTP}
                  >
                    {METHOD_OPTIONS.map((method) => <option key={method} value={method}>{method}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">目标</label>
                  <input
                    className="input font-mono"
                    value={target}
                    onChange={(e) => handleTargetChange(e.target.value)}
                    placeholder={typeOption.targetPrefix || 'example.com:443'}
                  />
                </div>
                <div>
                  <label className="label">间隔</label>
                  <select className="input" value={value.interval ?? '5m'} onChange={(e) => set({ interval: e.target.value })}>
                    {INTERVAL_OPTIONS.map((interval) => <option key={interval} value={interval}>{interval}</option>)}
                  </select>
                </div>
              </div>

              {isHTTP && (
                <div className="grid gap-4 md:grid-cols-[1fr_auto]">
                  <div>
                    <label className="label">Body</label>
                    <textarea className="input font-mono text-xs" rows={4} value={value.body ?? ''} onChange={(e) => set({ body: e.target.value })} />
                  </div>
                  <label className="flex items-end gap-2 pb-2 text-sm text-gray-700">
                    <input type="checkbox" checked={value.graphql ?? false} onChange={(e) => set({ graphql: e.target.checked })} />
                    GraphQL
                  </label>
                </div>
              )}
            </div>
          </section>

          {isHTTP && (
            <section className="rounded-lg border border-gray-200 bg-white">
              <div className="flex items-center justify-between border-b px-4 py-3">
                <h3 className="text-sm font-semibold text-gray-900">Headers</h3>
                <button
                  className="btn-secondary text-xs"
                  type="button"
                  onClick={() => updateHeaderRows([...headers, { id: nextPairId(), key: '', value: '' }])}
                >
                  <Plus className="h-3 w-3" /> 添加 Header
                </button>
              </div>
              <div className="divide-y">
                {headers.map((row) => (
                  <div key={row.id} className="grid gap-3 px-4 py-3 md:grid-cols-[1fr_1.4fr_auto]">
                    <div>
                      <label className="label text-xs">Key</label>
                      <input
                        className="input font-mono text-sm"
                        value={row.key}
                        onChange={(e) => updateHeaderRows(headers.map((item) => item.id === row.id ? { ...item, key: e.target.value } : item))}
                        placeholder="Authorization"
                      />
                    </div>
                    <div>
                      <label className="label text-xs">Value</label>
                      <input
                        className="input font-mono text-sm"
                        value={row.value}
                        onChange={(e) => updateHeaderRows(headers.map((item) => item.id === row.id ? { ...item, value: e.target.value } : item))}
                        placeholder="Bearer token"
                      />
                    </div>
                    <div className="flex items-end justify-end">
                      <button
                        className="p-2 text-red-400 hover:text-red-600"
                        type="button"
                        onClick={() => updateHeaderRows(headers.filter((item) => item.id !== row.id))}
                        title="删除 Header"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <ConditionsEditor value={value.conditions ?? []} onChange={(conditions) => set({ conditions })} />

          <section className="rounded-lg border border-gray-200 bg-white p-4">
            <AlertsEditor
              value={value.alerts ?? []}
              onChange={(alerts) => set({ alerts })}
              configuredProviders={configuredProviders}
            />
          </section>

          {(isDNS || isSSH) && (
            <section className="rounded-lg border border-gray-200 bg-white p-4">
              {isDNS && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-gray-900">DNS 配置</h3>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div>
                      <label className="label">查询名称</label>
                      <input className="input" value={value.dns?.['query-name'] ?? ''} onChange={(e) => set({ dns: { ...value.dns, 'query-name': e.target.value } as DNSConfig })} placeholder="example.com" />
                    </div>
                    <div>
                      <label className="label">查询类型</label>
                      <select className="input" value={value.dns?.['query-type'] ?? 'A'} onChange={(e) => set({ dns: { ...value.dns, 'query-type': e.target.value } as DNSConfig })}>
                        {['A', 'AAAA', 'CNAME', 'MX', 'NS', 'PTR', 'SOA', 'SRV', 'TXT'].map((type) => <option key={type}>{type}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              )}
              {isSSH && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-gray-900">SSH 认证</h3>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div>
                      <label className="label">用户名</label>
                      <input className="input" value={value.ssh?.username ?? ''} onChange={(e) => set({ ssh: { ...value.ssh, username: e.target.value } as SSHConfig })} />
                    </div>
                    <div>
                      <label className="label">密码</label>
                      <input type="password" className="input" value={value.ssh?.password ?? ''} onChange={(e) => set({ ssh: { ...value.ssh, password: e.target.value } as SSHConfig })} />
                    </div>
                    <div className="md:col-span-2">
                      <label className="label">私钥</label>
                      <textarea className="input font-mono text-xs" rows={4} value={value.ssh?.['private-key'] ?? ''} onChange={(e) => set({ ssh: { ...value.ssh, 'private-key': e.target.value } as SSHConfig })} />
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}

          <section className="rounded-lg border border-gray-200 bg-white">
            <button
              type="button"
              className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-gray-900"
              onClick={() => setAdvancedOpen(!advancedOpen)}
            >
              高级设置
              <span className="text-xs font-normal text-gray-400">{advancedOpen ? '收起' : '展开'}</span>
            </button>
            {advancedOpen && (
              <div className="space-y-5 border-t p-4">
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-gray-900">客户端选项</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="label">超时时间</label>
                      <input className="input" placeholder="10s" value={value.client?.timeout ?? ''} onChange={(e) => set({ client: { ...value.client, timeout: e.target.value } as ClientConfig })} />
                    </div>
                    <div>
                      <label className="label">DNS 解析器</label>
                      <input className="input" placeholder="tcp://8.8.8.8:53" value={value.client?.['dns-resolver'] ?? ''} onChange={(e) => set({ client: { ...value.client, 'dns-resolver': e.target.value } as ClientConfig })} />
                    </div>
                    <div>
                      <label className="label">代理 URL</label>
                      <input className="input" value={value.client?.['proxy-url'] ?? ''} onChange={(e) => set({ client: { ...value.client, 'proxy-url': e.target.value } as ClientConfig })} />
                    </div>
                    <div>
                      <label className="label">网络</label>
                      <select className="input" value={value.client?.network ?? ''} onChange={(e) => set({ client: { ...value.client, network: e.target.value } as ClientConfig })}>
                        <option value="">默认</option>
                        <option value="ip">ip（任意）</option>
                        <option value="ip4">ip4（IPv4）</option>
                        <option value="ip6">ip6（IPv6）</option>
                      </select>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-6">
                    <label className="flex items-center gap-2 text-sm text-gray-700">
                      <input type="checkbox" checked={value.client?.insecure ?? false} onChange={(e) => set({ client: { ...value.client, insecure: e.target.checked } as ClientConfig })} />
                      跳过 TLS 校验
                    </label>
                    <label className="flex items-center gap-2 text-sm text-gray-700">
                      <input type="checkbox" checked={value.client?.['ignore-redirect'] ?? false} onChange={(e) => set({ client: { ...value.client, 'ignore-redirect': e.target.checked } as ClientConfig })} />
                      忽略重定向
                    </label>
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 text-sm font-semibold text-gray-900">额外标签</h3>
                  <div className="space-y-2">
                    {labels.map((row) => (
                      <div key={row.id} className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                        <input className="input font-mono text-sm" placeholder="env" value={row.key} onChange={(e) => updateLabelRows(labels.map((item) => item.id === row.id ? { ...item, key: e.target.value } : item))} />
                        <input className="input font-mono text-sm" placeholder="production" value={row.value} onChange={(e) => updateLabelRows(labels.map((item) => item.id === row.id ? { ...item, value: e.target.value } : item))} />
                        <button className="p-2 text-red-400 hover:text-red-600" type="button" onClick={() => updateLabelRows(labels.filter((item) => item.id !== row.id))} title="删除标签">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    <button className="btn-secondary text-xs" type="button" onClick={() => updateLabelRows([...labels, { id: nextPairId(), key: '', value: '' }])}>
                      <Plus className="h-3 w-3" /> 添加标签
                    </button>
                  </div>
                </div>

                <div>
                  <p className="mb-3 text-sm text-gray-500">规则级维护窗口会覆盖全局设置。</p>
                  {(value['maintenance-windows'] ?? []).map((mw, index) => (
                    <div key={index} className="mb-3 rounded-md border p-3">
                      <MaintenanceForm
                        value={mw}
                        onChange={(nextWindow) => {
                          const next = [...(value['maintenance-windows'] ?? [])]
                          next[index] = nextWindow
                          set({ 'maintenance-windows': next })
                        }}
                        title={`维护窗口 ${index + 1}`}
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    className="btn-secondary text-sm"
                    onClick={() => set({ 'maintenance-windows': [...(value['maintenance-windows'] ?? []), {}] })}
                  >
                    添加维护窗口
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      <div className="sticky bottom-0 mt-5 flex items-center justify-end gap-3 border-t bg-white pt-4">
        <button type="button" className="btn-secondary" onClick={onCancel}>取消</button>
        <button type="button" className="btn-primary" onClick={onSave}>保存规则</button>
      </div>
    </div>
  )
}
