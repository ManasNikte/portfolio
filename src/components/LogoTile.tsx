import { forwardRef } from 'react'
import { LOGOS, tileFor, type Logo } from '../data/logos'

type Props = { name: string; size?: number; label?: boolean; className?: string; style?: React.CSSProperties }

export const LogoTile = forwardRef<HTMLSpanElement, Props>(function LogoTile({ name, size = 44, label, className, style }, ref) {
  const l: Logo = LOGOS[name] ?? { name, hex: '#9fb2c4', mono: name.slice(0, 2) }
  const tone = tileFor(l)
  return (
    <span
      ref={ref}
      className={'logo-tile logo-' + tone + (className ? ' ' + className : '')}
      style={{ width: size, height: size, ['--brand' as string]: l.hex, ...style }}
      title={l.name}
    >
      {l.path ? (
        <svg viewBox="0 0 24 24" width={size * 0.56} height={size * 0.56} aria-hidden="true">
          <path d={l.path} fill={l.hex} />
        </svg>
      ) : (
        <span className="logo-mono" style={{ fontSize: size * (l.mono!.length > 2 ? 0.28 : 0.36) }} aria-hidden="true">
          {l.mono}
        </span>
      )}
      {label ? <span className="logo-label">{l.name}</span> : <span className="sr-only">{l.name}</span>}
    </span>
  )
})
