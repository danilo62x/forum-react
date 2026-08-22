import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import ApexChart from '@/components/ui/ApexChart'
import type { SeriesPoint } from '@/data/types'

interface Props {
  topics: SeriesPoint[]
  replies: SeriesPoint[]
  height?: number
}

/** Atividade por dia: tópicos abertos e respostas publicadas. */
export default function ActivityChart({ topics, replies, height = 300 }: Props) {
  const { t } = useTranslation()

  const options = useMemo(
    () => ({
      chart: { stacked: false, toolbar: { show: false } },
      xaxis: { categories: topics.map((p) => p.label), axisBorder: { show: false }, axisTicks: { show: false } },
      yaxis: { labels: { formatter: (v: number) => String(Math.round(v)) } },
      fill: { type: 'gradient', gradient: { opacityFrom: 0.35, opacityTo: 0.02, shadeIntensity: 1 } },
      stroke: { curve: 'smooth' as const, width: 2 },
      legend: { position: 'top' as const, horizontalAlign: 'right' as const },
      colors: ['#465fff', '#12b76a'],
    }),
    [topics]
  )

  const series = useMemo(
    () => [
      { name: t('dashboard.chartTopics'), data: topics.map((p) => p.value) },
      { name: t('dashboard.chartReplies'), data: replies.map((p) => p.value) },
    ],
    [topics, replies, t]
  )

  return <ApexChart type="area" series={series} options={options} height={height} />
}

/** Atividade do membro por mês, no perfil público. */
export function MemberActivityChart({ data, height = 220 }: { data: SeriesPoint[]; height?: number }) {
  const { t } = useTranslation()

  const options = useMemo(
    () => ({
      chart: { toolbar: { show: false } },
      xaxis: { categories: data.map((p) => p.label), axisBorder: { show: false }, axisTicks: { show: false } },
      yaxis: { labels: { formatter: (v: number) => String(Math.round(v)) } },
      plotOptions: { bar: { borderRadius: 4, columnWidth: '45%' } },
      colors: ['#465fff'],
      legend: { show: false },
    }),
    [data]
  )

  return (
    <ApexChart
      type="bar"
      series={[{ name: t('member.activity'), data: data.map((p) => p.value) }]}
      options={options}
      height={height}
    />
  )
}
