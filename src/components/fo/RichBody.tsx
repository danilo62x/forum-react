import { Fragment, type ReactNode } from 'react'

interface Props {
  text: string
  /** Corta o corpo em N caracteres e vira um parágrafo único. */
  clamp?: number
  className?: string
}

/** `**negrito**` e `codigo` entre crases viram marcação de verdade. */
function inline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
  return parts.filter(Boolean).map((part, i) => {
    const key = `${keyPrefix}-${i}`
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={key} className="font-semibold text-heading">
          {part.slice(2, -2)}
        </strong>
      )
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={key}
          className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[0.85em] text-brand-600 dark:bg-gray-800 dark:text-brand-400"
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    return <Fragment key={key}>{part}</Fragment>
  })
}

/**
 * Corpo de tópico e de resposta. O texto é guardado como uma string simples e
 * ganha estrutura aqui: título de seção, lista, citação e bloco de código.
 */
export default function RichBody({ text, clamp, className = '' }: Props) {
  if (clamp) {
    const flat = text.replace(/[#>`*-]/g, '').replace(/\s+/g, ' ').trim()
    const short = flat.length > clamp ? `${flat.slice(0, clamp).trimEnd()}…` : flat
    return <p className={`text-sm text-muted ${className}`}>{short}</p>
  }

  const lines = text.split('\n')
  const nodes: ReactNode[] = []
  let list: string[] = []
  let code: string[] | null = null

  const flushList = (key: string) => {
    if (!list.length) return
    nodes.push(
      <ul key={key} className="my-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-body">
        {list.map((item, i) => (
          <li key={i}>{inline(item, `${key}-${i}`)}</li>
        ))}
      </ul>
    )
    list = []
  }

  lines.forEach((raw, index) => {
    const line = raw.trimEnd()
    const key = `b-${index}`

    if (line.trim().startsWith('```')) {
      if (code) {
        nodes.push(
          <pre
            key={key}
            className="my-3 overflow-x-auto rounded-lg bg-gray-900 p-4 text-xs leading-relaxed text-gray-100"
          >
            <code>{code.join('\n')}</code>
          </pre>
        )
        code = null
      } else {
        flushList(`${key}-l`)
        code = []
      }
      return
    }
    if (code) {
      code.push(raw)
      return
    }

    if (line.startsWith('- ')) {
      list.push(line.slice(2))
      return
    }
    flushList(`${key}-l`)

    if (!line.trim()) return

    if (line.startsWith('### ')) {
      nodes.push(
        <h3 key={key} className="mt-5 mb-2 text-base font-semibold text-heading first:mt-0">
          {inline(line.slice(4), key)}
        </h3>
      )
      return
    }
    if (line.startsWith('> ')) {
      nodes.push(
        <blockquote
          key={key}
          className="my-3 border-l-4 border-brand-200 pl-4 text-sm text-muted italic dark:border-brand-500/40"
        >
          {inline(line.slice(2), key)}
        </blockquote>
      )
      return
    }
    nodes.push(
      <p key={key} className="my-3 text-sm leading-relaxed text-body first:mt-0">
        {inline(line, key)}
      </p>
    )
  })

  flushList('tail')

  return <div className={`min-w-0 break-words ${className}`}>{nodes}</div>
}
