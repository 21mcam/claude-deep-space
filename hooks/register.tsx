import type { Register, SessionContextUsage, SessionRateLimit, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { makeStill } from './still'

const SCENE = 'deep-space'

// Near-black with a violet cast, lit in violet and gold. Dark only.
const { theme, problems } = makeColors({
  label: 'Deep space',
  only: 'dark',
  roles: { accent: '#a78bfa', danger: '#ff6b6b', success: '#5fc48f', warning: '#f0b445', pro: '#d9a441' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0c0915',
        'surface-1': '#130e20',
        'surface-2': '#181328',
        'surface-3': '#1d1730',
        'text-primary': '#eee9f8',
        'text-secondary': '#cdc4df',
        'text-muted': '#a99fc2',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: SCENE, glass: { blur: 14, tint: '#100b1c', opacity: 0.64 } },
}

const share = (percent: number): number => Math.min(1, Math.max(0, percent / 100))

export const register: Register = on => {
  // What the sky shows: `fill` is how full this window's context is and crowds
  // it, `hole` is how much of the 5-hour limit is used and grows the black hole,
  // and `done` changes sides each time Claude finishes, which sends a comet by.
  let fill = 0
  let hole = 0
  let done = 0
  let still = ''
  let phone = { key: '', source: '' }

  // Takes a measurement, and says whether the sky changes.
  const measure = (context: SessionContextUsage, limits: readonly SessionRateLimit[]): boolean => {
    const fiveHour = limits.find(limit => limit.kind === 'five_hour')
    const wasFill = fill
    const wasHole = hole

    // No percent means an empty window: a new session, or one just compacted.
    fill = share(context.percent ?? 0)
    // With no reading, the hole stays as it was.
    hole = fiveHour === undefined ? hole : share(fiveHour.percentUsed)

    return fill !== wasFill || hole !== wasHole
  }

  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const usage = await $.session.usage()

    measure(usage.context, usage.rateLimits)
    const set = await $.theme.set(LOOK)

    if (!set.isDrawn) {
      $.ui.log(set.reason)
    }

    return next(e)
  })

  on('session.measure', ($, e, next) => {
    if (measure(e.context, e.rateLimits)) {
      $.ui.invalidate('ui.render')
    }

    return next(e)
  })

  on('turn.complete', ($, e, next) => {
    // A helper's turn, or one the person stopped, sends no comet.
    if (e.agentId === undefined && e.reason === 'answer') {
      done = 1 - done
      $.ui.invalidate('ui.render')
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.props.scene !== SCENE) {
      return next(e)
    }

    if (e.surface === 'mobile') {
      // A phone draws the still picture alone, so there it follows the usage, in
      // steps of a twentieth.
      const { Svg } = $.ui.resolve(e)
      const steps = [Math.round(fill * 20) / 20, Math.round(hole * 20) / 20] as const

      if (phone.key !== steps.join()) {
        phone = { key: steps.join(), source: makeStill(steps[0], steps[1], true) }
      }

      return <Svg source={phone.source} alt="Deep space: a ringed planet, a black hole and drifting stars" />
    }

    if (e.surface !== 'desktop') {
      return next(e)
    }
    const { Shader, Svg } = $.ui.resolve(e)

    // The picture under the moving sky is drawn once and kept: a new one would
    // start the sky over, and a drop in usage would skip its big bang.
    if (still === '') {
      still = makeStill(fill, hole, false)
    }

    return (
      <Shader module="./sky.ts" values={{ fill, hole, done }}>
        <Svg source={still} alt="Deep space: a ringed planet, a black hole and drifting stars" />
      </Shader>
    )
  })
}
