import { Fragment } from 'react'
import { motion, useReducedMotion } from 'motion/react'

const EASE = [0.23, 1, 0.32, 1] as const

/**
 * A heading whose words rise out of a mask, one after another, the first time it scrolls into view.
 * Screen readers get the plain text; the split words are hidden from them.
 */
export function MaskTitle({ id, className = 'h2', children }: { id?: string; className?: string; children: string }) {
  const reduce = useReducedMotion()
  const words = children.split(' ')
  if (reduce) return <h2 id={id} className={className}>{children}</h2>
  return (
    <motion.h2
      id={id}
      className={className}
      aria-label={children}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ staggerChildren: 0.06 }}
    >
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="mask-word" aria-hidden="true">
            <motion.span
              className="mask-inner"
              variants={{ hidden: { y: '110%', rotate: 4 }, shown: { y: '0%', rotate: 0 } }}
              transition={{ duration: 0.9, ease: EASE }}
            >
              {w}
            </motion.span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </motion.h2>
  )
}
