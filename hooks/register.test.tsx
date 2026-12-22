import type { TestBody } from 'claude-code/testing'
import { expect, test } from 'claude-code/testing'

import { makeStill } from './still'

const WINDOW = 200_000
const limits = (fiveHour?: number) => [
  { kind: 'seven_day', percentUsed: 91 },
  ...(fiveHour === undefined ? [] : [{ kind: 'five_hour', percentUsed: fiveHour }]),
]
const SKY = {
  plugin: 'deep-space',
  component: 'Backdrop',
  props: { scene: 'deep-space', plugin: 'deep-space', glass: { blur: 14, opacity: 0.64 } },
} as const
const TURN = { answer: 'Done.', durationMs: 900, isAborted: false, turnId: 't1' } as const

type Kit = Parameters<TestBody>
type Engine = Kit[0]

// Stands in for the app: what it was told to wear, and the usage it reports.
const start = async ($: Engine, on: Kit[1], percent?: number, fiveHour?: number) => {
  const worn: unknown[] = []

  on('theme.set', (_, e) => {
    worn.push(e)

    return { value: { isDrawn: true, requestId: 'look' } }
  })
  on('session.usage', () => ({
    value: {
      startedAt: 0,
      context: { window: WINDOW, ...(percent === undefined ? {} : { percent, tokens: (WINDOW * percent) / 100 }) },
      rateLimits: limits(fiveHour),
    },
  }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.measure', (_, e) => ({ changed: e.changed }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  return worn
}

const measure = async ($: Engine, percent?: number, fiveHour?: number) =>
  $.session.measure({
    changed: ['context'],
    context: { window: WINDOW, ...(percent === undefined ? {} : { percent }) },
    rateLimits: limits(fiveHour),
  })

const look = async ($: Engine) => {
  const ui = await $.ui.mount({ ...SKY, surface: 'desktop' })
  const shader = await ui.find({ type: 'Shader' })
  const svg = await ui.find({ type: 'Svg' })
  await ui.unmount()

  return { values: shader?.props.values, module: shader?.props.module, still: svg?.props.source }
}

test('it dresses the app at the start, sound left out', async ($, on) => {
  const worn = await start($, on, 42, 30)

  expect(worn.length).toBe(1)
  expect(worn[0]).toEqual(expect.objectContaining({ backdrop: { scene: 'deep-space', glass: { blur: 14, tint: '#100b1c', opacity: 0.64 } } }))
  expect(Object.keys(worn[0] as object).includes('sound')).toBe(false)
})

test('the context window crowds the sky and the 5-hour limit grows the hole', async ($, on) => {
  await start($, on, 42, 30)
  expect((await look($)).values).toEqual({ fill: 0.42, hole: 0.3, done: 0 })

  await measure($, 77, 88.5)
  expect((await look($)).values).toEqual({ fill: 0.77, hole: 0.885, done: 0 })
})

test('a compacted window empties the sky; a missing limit keeps the hole', async ($, on) => {
  await start($, on, 90, 60)
  await measure($)

  expect((await look($)).values).toEqual({ fill: 0, hole: 0.6, done: 0 })
})

test('usage past its limit stays in range', async ($, on) => {
  await start($, on, 100, 130)

  expect((await look($)).values).toEqual({ fill: 1, hole: 1, done: 0 })
})

test('a comet for each finished turn, none for a helper or a stopped one', async ($, on) => {
  await start($, on, 10, 10)
  const done = async () => ((await look($)).values as { done: number }).done

  await $.turn.complete({ ...TURN, reason: 'answer' })
  expect(await done()).toBe(1)
  await $.turn.complete({ ...TURN, reason: 'answer', agentId: 'helper' })
  expect(await done()).toBe(1)
  await $.turn.complete({ ...TURN, reason: 'aborted', isAborted: true })
  expect(await done()).toBe(1)
  await $.turn.complete({ ...TURN, reason: 'answer' })
  expect(await done()).toBe(0)
})

test('the picture under the moving sky never changes, or the big bang is lost', async ($, on) => {
  await start($, on, 95, 80)
  const before = await look($)
  await measure($, 3, 2)
  const after = await look($)

  expect(before.module).toBe('hooks/sky.ts')
  expect(after.values).toEqual({ fill: 0.03, hole: 0.02, done: 0 })
  expect(after.still).toBe(before.still)
})

test('a phone gets a tall still picture that follows the usage', async ($, on) => {
  await start($, on, 5, 5)
  const phone = async () => {
    const ui = await $.ui.mount({ ...SKY, surface: 'mobile' })
    const svg = await ui.find({ type: 'Svg' })
    expect(await ui.find({ type: 'Shader' })).toBeUndefined()
    await ui.unmount()

    return String(svg?.props.source)
  }
  const quiet = await phone()
  await measure($, 95, 90)
  const full = await phone()

  expect(quiet.includes('viewBox="0 0 430 932"')).toBe(true)
  expect(full.length > quiet.length).toBe(true)
})

test("another mod's backdrop is left alone", async ($, on) => {
  on('ui.render', ($, e, next) => {
    if (e.surface !== 'desktop') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source="<svg xmlns='http://www.w3.org/2000/svg'/>" alt="not ours" />
  })
  await start($, on, 50, 50)
  const ui = await $.ui.mount({ ...SKY, surface: 'desktop', props: { ...SKY.props, scene: 'reef', plugin: 'reef' } })

  expect((await ui.find({ type: 'Svg' }))?.props.alt).toBe('not ours')
  expect(await ui.find({ type: 'Shader' })).toBeUndefined()
  await ui.unmount()
})

test('every still picture fits the app, spelled out in full', () => {
  for (const isTall of [false, true]) {
    for (let step = 0; step <= 20; step++) {
      const source = makeStill(step / 20, step / 20, isTall)
      const tags = source.match(/\/>/g)?.length ?? 0

      expect(source.length + tags * 16 < 131_072).toBe(true)
      expect(/NaN|undefined|Infinity|url\((?!#)|data:|<image/.test(source)).toBe(false)
    }
  }
})

// The desktop app plays the moving sky only over a picture made of these tags;
// one other, such as a lighting filter, and the picture shows alone, still.
const PLAYS = new Set(
  'animate animateMotion animateTransform set circle clipPath defs desc ellipse feBlend feColorMatrix feComponentTransfer feComposite feConvolveMatrix feDisplacementMap feDropShadow feFlood feFuncA feFuncB feFuncG feFuncR feGaussianBlur feMerge feMergeNode feMorphology feOffset feTurbulence filter g line linearGradient marker mask mpath path pattern polygon polyline radialGradient rect stop style svg symbol text textPath title tspan use'.split(' '),
)

test('the app will play the moving sky over every still picture', () => {
  for (let step = 0; step <= 20; step++) {
    const source = makeStill(step / 20, step / 20, false)
    const refused = [...source.matchAll(/<([A-Za-z][\w-]*)/g)].map(m => m[1] ?? '').filter(tag => !PLAYS.has(tag))
    const calls = [...source.matchAll(/([\w-]+)\(/g)].map(m => m[1] ?? '').filter(name => !['url', 'translate', 'rotate', 'scale'].includes(name))

    expect(refused).toEqual([])
    expect(calls).toEqual([])
  }
})
