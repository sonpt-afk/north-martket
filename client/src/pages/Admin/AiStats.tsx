import { Card, Statistic } from 'antd'
import { useEffect, useState } from 'react'
import { GetAiStats } from '../../apicalls/ai'

type Row = { _id: string, calls: number, failures: number, avgLatencyMs: number, inputTokens: number, outputTokens: number }

const AiStats = () => {
  const [rows, setRows] = useState<Row[]>([])
  useEffect(() => {
    GetAiStats().then((r) => r.success && setRows(r.data))
  }, [])
  return (
    <div className='flex gap-3 mb-4'>
      {rows.map((r) => (
        <Card key={r._id} size='small' title={`AI · ${r._id} · 7 days`}>
          <div className='flex gap-6'>
            <Statistic title='Calls' value={r.calls} />
            <Statistic title='Failures' value={r.failures} />
            <Statistic title='Avg latency (ms)' value={Math.round(r.avgLatencyMs)} />
            <Statistic title='Tokens in/out' value={`${r.inputTokens}/${r.outputTokens}`} />
          </div>
        </Card>
      ))}
    </div>
  )
}

export default AiStats