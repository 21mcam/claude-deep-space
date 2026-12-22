// The sky behind the conversation, played on the GPU.
//
// `fill` is how full this window's context is, `hole` how much of the 5-hour
// limit is used, and `done` flips between 0 and 1 each time Claude finishes.
// Units: positions are in points with y up, unless a line says otherwise.
import {
  abs, atan, buffer, clamp, composer, cos, dot, dt, exp, floor, fract, int, length, log, max, min, mix, mod, normalize, picture,
  pointers, pow, px, shader, shapes, sign, signed, sin, size, smoothstep, sqrt, step, table, time, values, vec2, vec3, vec4,
} from 'claude-code/shader'
import type { Buffer } from 'claude-code/shader'

const v = values({ fill: [0, 1], hole: [0, 1], done: [0, 1] })

// ---- noise ------------------------------------------------------------------

const hash = (p: vec2): number => {
  let q = vec3(fract(vec3(p.x, p.y, p.x) * 0.1031))
  q = vec3(q + dot(q, q.yzx + 33.33))
  return fract((q.x + q.y) * q.z)
}

// Random lattice values. The second and fourth lanes are the first and third
// one layer up, so one filtered read gives two fields of smooth 3D noise.
const grain = buffer({ size: [128, 128], float: 16, once: true, wrap: 'repeat' }, p => {
  const up = vec2(mod(p.cell + vec2(37, 17), 128))
  return vec4(hash(p.cell), hash(up), hash(vec2(p.cell + 300)), hash(vec2(up + 300)))
})

const noise = (p: vec3): vec2 => {
  const i = vec3(floor(p))
  const f = vec3(fract(p))
  const u = vec3(f * f * (3 - 2 * f))
  const s = grain.sample(vec2((i.xy + vec2(37, 17) * i.z + u.xy + 0.5) / 128))
  return vec2(mix(s.xz, s.yw, u.z))
}

const turn3 = (p: vec3): vec3 =>
  vec3(p.y * 0.8 + p.z * 0.6, p.y * 0.36 - p.x * 0.8 - p.z * 0.48, p.z * 0.64 - p.x * 0.6 - p.y * 0.48)

const fbm = (p: vec3, octaves: number): vec2 => {
  let q = p
  let sum = vec2(0)
  let gain = 0.5
  for (let i = 0; i < octaves; i++) {
    sum = vec2(sum + noise(q) * gain)
    q = vec3(turn3(q) * 2.03)
    gain *= 0.5
  }
  return sum
}

// Clouds whose edges are torn by ever finer clouds: each size is pushed about
// by the size below it, from the smallest up.
const torn = (p: vec3, steps: number, push: number): vec2 => {
  let d = vec3(0)
  let k = pow(2, steps)
  for (let i = 0; i < steps; i++) {
    const a = noise(vec3(p * k + d))
    const b = noise(vec3(p.yzx * k + d + 7.7))
    d = vec3(vec3(a.x, a.y, b.x) * push)
    k *= 0.5
  }
  return noise(vec3(p * k + d))
}

const log2 = (x: number): number => log(max(x, 0.0001)) * 1.442695

const spin = (p: vec2, a: number): vec2 => vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a))

// Light to screen, with a soft shoulder like film.
const film = (c: vec3): vec3 => {
  const x = vec3(max(c, 0))
  return vec3(sqrt((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)))
}

// ---- drawn once, at the start -------------------------------------------------

// The Milky Way: star clouds, the dust in front of them, and far-off galaxies.
const deep = buffer({ scale: 1, once: true, filter: 'mipmap' }, p => {
  const q = vec2((p.point - size * 0.5) / size.y)
  const wide = size.x / size.y * 0.5
  const w = vec2(fbm(vec3(q * 1.6, 4), 3) - 0.44)
  const off = q.y * 0.87 - q.x * 0.49 + w.x * 0.32
  const band = exp(-off * off * 22)
  const heart = vec2(q - vec2(wide * 0.78, 0.36))
  const core = exp(-dot(heart, heart) * 8)

  const cloud = torn(vec3(vec2(q + w * 0.2) * 2.6, 9), 7, 1.1)
  const glow = band * (0.1 + cloud.x * cloud.x * 1.7) + core * (0.12 + cloud.y * cloud.y * 1.1)
  const d0 = torn(vec3(vec2(q.x * 0.87 + q.y * 0.49, off * 1.9) * 2.1, 21), 7, 1.15)
  const d1 = torn(vec3(q * 5, 27), 6, 1.1)
  const dust = smoothstep(0.42, 0.85, d0.x * 0.75 + d1.x * 0.32) * exp(-off * off * 45) * 4.2
  const tint = vec3(mix(vec3(0.46, 0.38, 0.95), vec3(1, 0.6, 0.27), clamp(core * 1.5 + (cloud.y - 0.5) * 0.7 + 0.08, 0, 1)))
  let c = vec3(tint * glow * 0.1 * exp(vec3(-0.7, -1, -1.25) * dust))
  c = vec3(c + vec3(0.0024, 0.0018, 0.0046))

  for (let i = 0; i < 9; i++) {
    const h = vec2(hash(vec2(i, 3)), hash(vec2(i, 7)))
    const k = vec2(hash(vec2(i, 11)), hash(vec2(i, 19)))
    const r = 1.6 + k.y * k.y * 5
    const e = vec2(spin(vec2(p.point - h * size), k.x * 6.28) * vec2(1, 1.4 + k.x * 2.4))
    const f = length(e) / r
    c = vec3(c + mix(vec3(0.5, 0.42, 0.9), vec3(1, 0.7, 0.4), k.y) * (exp(-f * 1.7) * 0.1 + exp(-f * f * 5) * 0.12) * (0.35 + k.y * 0.65))
  }
  return vec4(sqrt(c), 1)
})

// The nebula: violet gas, gold where the young stars inside it burn, and dust
// that hides both and catches their light on the near side.
const nebula = buffer({ scale: 1, once: true, filter: 'mipmap' }, p => {
  const q = vec2((p.point - size * 0.5) / size.y)
  const wide = size.x / size.y * 0.5
  const to = vec2(vec2(wide - 0.14, -0.13) - q)
  const far = length(to)
  const open = smoothstep(0.14, 1, abs(q.x + 0.09) / wide)
  const near = exp(-far * far * 13)

  // A slow bend first, so the clouds stretch along streams.
  const s = vec2(q + (fbm(vec3(q * 1.4, 85.8), 3) - 0.44) * 0.35)
  const a = torn(vec3(s * 1.6, 18.1), 7, 1.12)
  const b = torn(vec3(s * 2.6, 22.9), 7, 1.12)
  const e = torn(vec3(s * 5.5, 19.9), 6, 1.12)
  const d0 = torn(vec3(s * 2, 29.4), 7, 1.12).x
  const d1 = torn(vec3(vec2(s + to / max(far, 0.02) * 0.016) * 2, 29.4), 6, 1.12).x

  const g = vec4(smoothstep(0.22, 0.95, vec4(a, b)))
  let c = vec3(vec3(0.16, 0.085, 0.62) * g.x * g.x * 0.8 + vec3(0.52, 0.12, 0.5) * g.z * g.z * g.z)
  c = vec3(c * (open * 0.5 * (1 - near * 0.85)))
  c = vec3(c + vec3(1, 0.4, 0.1) * (g.w * g.w * near * 0.7) + vec3(1, 0.7, 0.36) * (g.y * g.y * near * near * 0.62))
  const dust = pow(smoothstep(0.42, 0.8, d0 * 0.78 + e.y * 0.22), 1.3) * 4.6
  c = vec3(c * (0.4 + e.x * 1.2) * exp(vec3(-0.75, -1.05, -1.1) * dust))
  // The dust's near side, lit by the stars it hides.
  const slope = clamp((d0 - d1) * 4 + 0.2, 0, 1)
  const reach = 0.03 / (0.03 + far * far)
  c = vec3(c + mix(vec3(0.26, 0.12, 0.46), vec3(1, 0.52, 0.2), clamp(reach * 1.5, 0, 1)) * (min(dust, 1) * slope * slope * (0.035 * open + reach * 0.2)))
  return vec4(sqrt(min(c, 1)), exp(-dust * max(open, near)))
})

// A spiral galaxy, tipped away from us and looked at through its thickness.
const island = buffer({ size: [512, 512], once: true, filter: 'mipmap' }, p => {
  const q = vec2(p.uv * 2.2 - 1.1)
  let light = vec3(0)
  let clear = vec3(1)
  for (let i = 0; i < 12; i++) {
    const h = 0.07 - (i + 0.5) * 0.0117
    const g = vec2(q.x, (q.y - h * 0.87) / 0.5)
    const r = max(length(g), 0.004)
    // Wind the clouds up with the arms, so they are drawn out along them.
    const wind = 5.2 * pow(r, 0.3) * 1.9
    const a = atan(g.y, g.x)
    const w = spin(g, wind * 0.9)
    const lump = torn(vec3(w * 3.4, 8.3), 4, 1)
    const fine = torn(vec3(g * 9, h * 3 + 14.3), 4, 1.1)
    const phase = 2 * (a + wind) + (lump.x - 0.5) * 2.6
    const arm = pow(0.5 + 0.5 * cos(phase), 1.6)
    const lane = pow(0.5 + 0.5 * cos(phase + 1.05), 4)
    const fray = 0.5 + 0.5 * cos(phase * 2 + lump.y * 5 + 1)
    const edge = smoothstep(1.02, 0.45, r)
    const thin = exp(-h * h * 1300) * exp(-r * 3.1) * edge
    const old = exp(-length(vec3(g.x, g.y, h * 2)) * 11)
    const young = arm * smoothstep(0.35, 0.8, fine.x) * (0.4 + 0.6 * fray)
    const pink = arm * smoothstep(0.69, 0.8, fine.y) * smoothstep(0.12, 0.3, r)
    const glow = vec3(vec3(0.8, 0.62, 0.5) * (thin * (0.16 + arm * 0.35)) + vec3(0.4, 0.46, 1) * (thin * young * 3.2) + vec3(1, 0.22, 0.42) * (thin * pink * 1) + vec3(1, 0.72, 0.4) * (old * 2.4))
    const murk = exp(-h * h * 5200) * (lane * (0.5 + fine.x) * 1.7 + smoothstep(0.5, 0.75, fine.y) * 0.5) * smoothstep(0.03, 0.14, r) * exp(-r * 1.5) * edge
    light = vec3(light + clear * glow * 0.5)
    clear = vec3(clear * exp(vec3(-1.6, -2.4, -3.1) * murk))
  }
  const speck = pow(hash(p.cell), 30) * exp(-length(vec2(q.x, q.y * 2)) * 3.2)
  return vec4(sqrt(min(light * 0.8 + speck * 0.3, 1)), 1 - clear.g)
})

// What a burst star leaves: knots of its insides, the shock running ahead of
// them, fine threads, and a haze. Four strengths, coloured as it ages.
const remnant = buffer({ size: [512, 512], once: true, filter: 'mipmap' }, p => {
  const q = vec2(p.uv * 2 - 1)
  let sum = vec4(0)
  for (let i = 0; i < 12; i++) {
    const h = (i + 0.5) / 6 - 1
    const at = vec3(q, h)
    const r = max(length(at), 0.01)
    const dir = vec3(at / r)
    // The outline bulges where the gas it runs into is thin.
    const bulge = fbm(vec3(dir * 1.3 + 23.5), 3).x - 0.44
    const big = 0.74 + bulge * 0.46
    const d = r / big
    const a = torn(vec3(at * 2.2 + 32.5), 5, 1.15)
    const b = torn(vec3(at * 4.6 + 54.5), 4, 1.15)
    const ridge = vec2(1 - abs(vec2(a.x, b.x) * 2 - 1))
    const wall = exp(-(d - 0.8) * (d - 0.8) * 42)
    const threads = pow(ridge.x, 6) * 0.9 + pow(ridge.y, 9) * 0.9
    const knots = pow(smoothstep(0.5, 0.88, a.y * 0.6 + b.y * 0.4), 1.6)
    sum = vec4(sum + vec4(knots * wall * 2.4, 0, threads * wall * smoothstep(0.35, 0.75, a.y + bulge * 1.4), smoothstep(1, 0.3, d) * a.x * a.y) * 0.16)
  }
  // The shock shows where we look along it, at the edge.
  const r = max(length(q), 0.01)
  const dir = vec3(q / r, 0)
  const curl = torn(vec3(q * 3.1, 26.5), 4, 1.1)
  const big = 0.74 + (fbm(vec3(dir * 1.3 + 23.5), 3).x - 0.44) * 0.46 + (curl.x - 0.5) * 0.06
  const edge = r / big - 1.02
  const arcs = smoothstep(0.38, 0.72, noise(vec3(dir * 1.9 + 4)).x)
  const front = exp(-edge * edge * 5000) + exp(-(edge + 0.04) * (edge + 0.04) * 9000) * curl.y * 0.7 + smoothstep(-0.3, 0, edge) * smoothstep(0.02, 0, edge) * 0.12
  return vec4(sqrt(min(vec4(sum.x, front * (0.06 + arcs * curl.y * 1.1), sum.z, sum.w), 1)))
})

// How light falls past a black hole. Across: how far off centre a ray aims, in
// hole radii, finest near the rays that nearly orbit. Up: the angle it has swept.
// The value is one over its distance there, from the equation of its path.
const orbit = buffer({ size: [192, 256], float: 16, once: true }, p => {
  const w = p.uv.x * 3.2 - 1
  const b = max(2.598 + w * abs(w) * 2.598, 0.02)
  const goal = p.uv.y * 9.8
  const h = 9.8 / 256
  let u = 0
  let s = 1 / b
  let out = 0
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 64; i++) {
      const a1 = 1.5 * u * u - u
      const u2 = u + s * h * 0.5
      const s2 = s + a1 * h * 0.5
      const a2 = 1.5 * u2 * u2 - u2
      const u3 = u + s2 * h * 0.5
      const s3 = s + a2 * h * 0.5
      const a3 = 1.5 * u3 * u3 - u3
      const u4 = u + s3 * h
      const s4 = s + a3 * h
      const next = u + (s + 2 * s2 + 2 * s3 + s4) * h / 6
      const gone = (j * 64 + i) * h
      if (gone <= goal) {
        out = mix(u, next, clamp((goal - gone) / h, 0, 1))
      }
      s = clamp(s + (a1 + 2 * a2 + 2 * a3 + 1.5 * u4 * u4 - u4) * h / 6, -4, 4)
      u = clamp(next, -0.4, 1)
    }
  }
  return vec4(out, 0, 0, 1)
})

// Streaks for the hole's disk: across is once round it, up is outward. The last
// lane is how solid a planet's rings are, from the inside out.
const swirl = buffer({ size: [256, 256], once: true, filter: 'mipmap', wrap: 'repeat' }, p => {
  const a = p.uv.x * 6.28318
  const ring = vec2(cos(a), sin(a))
  const w = noise(vec3(ring * 1.6, p.uv.y * 5)).x
  const n = fbm(vec3(ring * 1.9, p.uv.y * 17 + w * 3), 5)
  const m = fbm(vec3(ring * 5, p.uv.y * 52 + w * 4 + 40), 4)
  const r = 1.2 + p.uv.y * 1.2
  const fine = noise(vec3(r * 70, 1, 5)).x * 0.6 + noise(vec3(r * 190, 2, 5)).x * 0.4
  const c = smoothstep(1.24, 1.3, r) * 0.2
  const b = smoothstep(1.5, 1.56, r) * smoothstep(1.965, 1.95, r) * 0.75
  const f = smoothstep(2.02, 2.035, r) * smoothstep(2.29, 2.275, r) * 0.6 * (1 - 0.85 * smoothstep(0.012, 0.004, abs(r - 2.22)))
  const solid = max(max(c * step(r, 1.53), b), f) * (0.55 + fine * 0.75) + smoothstep(0.008, 0.002, abs(r - 2.345)) * 0.3
  return vec4(n.x, m.x, n.y, solid)
})

// Skins for the planets, stacked: once round across, pole to pole up. From the
// bottom: a banded giant; a moon, as how bright, then its slopes east and north;
// and, twice as tall, a living world, as ground, clouds and city lights.
const skinAt = (from: number, tall: number, uv: vec2): vec2 => vec2(uv.x, from + clamp(uv.y, 0.012, 0.988) * tall)

const crater = (p: vec3, cells: number, seed: number): number => {
  // The nearest pit among this cell and its neighbours, as height.
  const q = vec3(p * cells)
  const c = vec3(floor(q))
  let h = 0
  for (let i = 0; i < 8; i++) {
    const o = vec3(vec3(mod(i, 2), mod(floor(i / 2), 2), floor(i / 4)) + floor(q - c + 0.5) - 1)
    const id = vec3(c + o)
    const r1 = hash(vec2(id.x + id.z * 17 + seed, id.y - id.z * 9))
    const r2 = hash(vec2(id.y + id.z * 13, id.x + seed * 3 + id.z))
    const at = vec3(id + 0.25 + vec3(r1, r2, fract(r1 * 7.7 + r2)) * 0.5)
    const r = 0.16 + 0.34 * r1 * r1
    const d = length(vec3(q - at)) / r
    h += (smoothstep(1.35, 1, d) * 0.55 - smoothstep(1.02, 0.55, d)) * r * step(0.35, r2)
  }
  return h
}

const moonHeight = (n: vec3): number =>
  crater(n, 2.2, 1) * 0.5 + crater(n, 4.6, 5) * 0.26 + crater(n, 10, 9) * 0.11 + fbm(vec3(n * 9), 4).x * 0.05

const skins = buffer({ size: [768, 1024], once: true, filter: 'mipmap', wrap: 'repeat' }, p => {
  const row = floor(p.uv.y * 4)
  const lon = p.uv.x * 6.28318
  const v = row < 1.5 ? fract(p.uv.y * 4) : p.uv.y * 2 - 1
  const lat = (v - 0.5) * 3.14159
  const n = vec3(cos(lon) * cos(lat), sin(lat), sin(lon) * cos(lat))
  if (row < 0.5) {
    // Bands sheared by jets, with curls where neighbours slide past each other.
    const curl = torn(vec3(n * 3.2 * vec3(1, 2.2, 1)), 4, 1)
    const wave = (curl.x - 0.5) * 0.12 + (noise(vec3(n * 9)).x - 0.5) * 0.03
    const y = n.y + wave * smoothstep(1, 0.4, abs(n.y))
    const wide = noise(vec3(y * 5.5, 3, 1)).x
    const fine = noise(vec3(y * 21, 7, 4)).x
    const hair = torn(vec3(n.x * 2.4, y * 30, n.z * 2.4), 2, 0.8).x
    const t = clamp(wide * 0.95 + (fine - 0.5) * 0.55 + (hair - 0.5) * 0.3, 0, 1)
    let c = vec3(mix(vec3(0.36, 0.2, 0.2), vec3(0.86, 0.66, 0.42), smoothstep(0.2, 0.6, t)))
    c = vec3(mix(c, vec3(1, 0.93, 0.8), smoothstep(0.58, 0.86, t)))
    c = vec3(mix(c, vec3(0.42, 0.34, 0.56), smoothstep(0.55, 0.95, abs(y)) * 0.8))
    // One long-lived storm.
    const s = vec2(vec2(lon - 2.2 + (curl.y - 0.5) * 0.15, (lat + 0.38) * 1.9) / 0.26)
    const eye = exp(-dot(s, s))
    c = vec3(mix(c, vec3(0.8, 0.36, 0.2), eye * 0.85))
    return vec4(sqrt(c), 1)
  }
  if (row < 1.5) {
    const e = 0.012
    const h = moonHeight(n)
    const east = moonHeight(normalize(vec3(n.x - n.z * e, n.y, n.z + n.x * e)))
    const north = moonHeight(normalize(vec3(n.x * (1 - n.y * e), n.y + e, n.z * (1 - n.y * e))))
    const sea = smoothstep(0.46, 0.6, fbm(vec3(n * 1.7 + 5), 4).x)
    const lit = 0.62 - sea * 0.3 + (fbm(vec3(n * 14), 3).x - 0.44) * 0.3
    return vec4(lit, 0.5 + (east - h) / e * 0.35, 0.5 + (north - h) / e * 0.35, 1)
  }
  // The world: across is a third of the way round it, up is out to its rim.
  const ring = vec2(cos(lon), sin(lon))
  const g = vec3(ring * 1.1, v * 2.6)
  const land = fbm(vec3(g * 1.5 + 3), 5)
  const height = smoothstep(0.47, 0.56, land.x)
  const swirlAt = torn(vec3(g * vec3(1.5, 1.5, 2.2) + 11), 6, 1.15)
  const streak = torn(vec3(g * 4 + 23), 4, 1.1)
  const cloud = smoothstep(0.48, 0.86, swirlAt.x * 0.7 + streak.x * 0.38)
  const town = noise(vec3(g * 9 + 31)).x * noise(vec3(g * 26 + 7)).x
  const lamp = noise(vec3(g * 70)).x * noise(vec3(g * 120 + 3)).y
  const city = height * smoothstep(0.26, 0.5, town) * (0.2 + smoothstep(0.25, 0.5, lamp)) + height * smoothstep(0.42, 0.6, lamp) * 0.25
  return vec4(height * (0.55 + land.y * 0.6), cloud, min(city, 1), streak.y)
})

// ---- what the scene remembers ---------------------------------------------------

// How far the big bang's front has come after this many seconds.
const front = (age: number): number => size.x * (0.02 * smoothstep(0, 0.5, age) + 0.3 * max(age - 0.35, 0))

// One texel each: 0 the open area's left edge, the words' two sides, the prompt's
// top. 1 the hole: where, how big, and the big bang's front. 2 the usage shown
// now, a mark that this ran before, and the usage before the bang. 3 seconds
// since the bang, the hole's old size, the bang's swell and its front's
// strength. 4 the comet: its age, the last flip, its number. 5 to 8 shooting
// stars: where, how old, which way.
const state: Buffer = buffer({ size: [9, 1], float: 32, filter: 'nearest' }, p => {
  const i = p.cell.x
  const lay = state.at(vec2(0, 0))
  const mem = state.at(vec2(2, 0))
  const was = state.at(vec2(3, 0))
  const comet = state.at(vec2(4, 0))
  const ran = mem.z > 0.5
  const fell = ran && was.x > 9 && (v.fill < mem.x - 0.07 || v.hole < mem.y - 0.07)
  const age = fell ? 0 : ran ? min(was.x + dt, 99) : 99
  const ease = age < 9 ? 1 : 1 - exp(-dt * 0.9)

  if (i < 0.5) {
    const has = step(0.05, composer.z - composer.x)
    const l = mix(0.33, composer.x, has) * size.x
    const r = mix(0.84, composer.z, has) * size.x
    return vec4(max(l + r - size.x, 0), l, r, mix(0.13, composer.w, has) * size.y)
  }
  if (i < 1.5) {
    const h = mix(was.y, mem.y, smoothstep(0, 0.8, was.x))
    const u = min(min(size.y, size.x * 0.65) / 945, 1.15)
    // In a narrow window it's smaller and half off the edge, clear of the words.
    const m = size.x - lay.z
    const r = min(u, 1.1) * mix(0.58, 1, smoothstep(40, 170, m)) * smoothstep(0, 0.02, h) * (1.5 + 23 * pow(max(h, 0), 1.35))
    return vec4(lay.z + m * (0.46 + 0.6 * smoothstep(170, 60, m)), size.y * 0.68, r, was.x < 9 ? front(was.x) : 99999)
  }
  if (i < 2.5) {
    return vec4(ran ? mix(mem.x, v.fill, ease) : v.fill, ran ? mix(mem.y, v.hole, ease) : v.hole, 1, fell ? mem.x : mem.w)
  }
  if (i < 3.5) {
    const swell = smoothstep(0, 1, age) * exp(-max(age - 1, 0) * 1.05)
    const edge = smoothstep(0.5, 1.4, age) * exp(-max(age - 1, 0) * 0.42)
    return vec4(age, fell ? mem.y : was.y, swell, edge)
  }
  if (i < 4.5) {
    const side = step(0.5, v.done)
    // It also comes by on its own every two minutes.
    const starts = ran && (side !== comet.y || comet.x > 120 && comet.x < 900)
    return vec4(starts ? 0 : ran ? min(comet.x + dt, 999) : 99, side, comet.z + (starts ? 1 : 0), 0)
  }
  let hit = vec4(0, 0, hash(vec2(time * 7.3, 3)), 0)
  for (const q of pointers) {
    if (q.down > 0.5 && q.age === 0 && q.over < 0.5) {
      // From a margin it heads inward, where all of it shows.
      const left = step(q.where.x * size.x, lay.y)
      const right = step(lay.z, q.where.x * size.x)
      hit = vec4(q.where.xy, hit.z * mix(1, 0.5, max(left, right)) + 0.5 * left, 1)
    }
  }
  // Stray ones fall through the margins too, always away from the words: two a
  // minute, and one every seven seconds past four fifths full.
  const n = floor(time / 7)
  if (ran && (mem.x > 0.8 || mod(n, 4) < 0.5) && hit.w < 0.5 && n > floor((time - dt) / 7)) {
    const g = 0.04 + 0.5 * hash(vec2(n, 81))
    const right = step(0.4, hash(vec2(n, 82)))
    const x = mix(mix(lay.y, lay.x, g), mix(lay.z, size.x, g), right)
    hit = vec4(x / size.x, 0.45 + 0.5 * hash(vec2(n, 83)), (hit.z + right) * 0.5, 1)
  }
  const old = state.at(vec2(hit.w > 0.5 ? max(i - 1, 5) : i, 0))
  if (hit.w > 0.5 && i < 5.5) {
    return vec4(hit.xy, 0, hit.z)
  }
  return vec4(old.xy, ran ? min(old.z + dt, 99) : 99, old.w)
})

const hub = (): vec4 => state.at(vec2(1, 0))
const layout = (): vec4 => state.at(vec2(0, 0))

// How full the sky is at a place: the new usage behind the bang's front, the old
// usage still ahead of it.
const levelAt = (at: vec2): number => {
  const h = hub()
  const m = state.at(vec2(2, 0))
  return mix(m.w, m.x, smoothstep(-60, 60, h.w - length(at - h.xy)))
}

// 1 behind the words, 0 out in the margins.
const behind = (k: vec4, x: number): number => {
  const w = (size.x - k.z) * 0.55 + 20
  return smoothstep(k.y - w * 0.6, k.y + w * 0.4, x) * smoothstep(k.z + w * 0.6, k.z - w * 0.4, x)
}

// How bright things may be there.
const calmIn = (k: vec4, x: number): number => 1 - 0.72 * behind(k, x)

// This far into a margin, kept where something this wide still fits.
const within = (m: number, part: number, wide: number): number => min(m * part, max(m - wide, 0))

const scale = (): number => min(min(size.y, size.x * 0.65) / 945, 1.15)
const corner = (i: number): vec2 => vec2(mod(i, 2) * 2 - 1, floor(i / 2) * 2 - 1)
const clip = (at: vec2): vec2 => vec2(at / size * 2 - 1)
const rnd = (i: number, k: number): number => hash(vec2(i + 0.5, k))

// ---- the backdrop ------------------------------------------------------------------

const orbitAt = (b: number, angle: number): number => {
  const w = (b - 2.598) / 2.598
  return orbit.sample(vec2((sign(w) * sqrt(abs(w)) + 1) / 3.2, angle / 9.8)).x
}

// The two far layers together, as light. `q` is how far from the hole, in its radii.
const veil = (a: vec3, n: vec4, k: number, q: number): vec3 =>
  vec3(a * a * mix(1, n.a, k) + n.rgb * n.rgb * (k * (1 - 0.6 * smoothstep(17, 4, q))))

// The big bang's light: one swell round the hole, then a front running outward
// that lights up the dust it crosses. `bang` is its age, its swell, its front.
const blaze = (far: number, wave: number, bang: vec3, n: vec4): vec3 => {
  const wide = 50 + 75 * min(bang.x, 3)
  const ring = exp(-wave * wave / 1500) + 0.5 * smoothstep(-300, 0, wave) * smoothstep(16, 0, wave)
  const tint = vec3(mix(vec3(1, 0.56, 0.26), vec3(0.5, 0.3, 1), min(far / 750, 1)))
  const dust = 0.16 + (1 - n.a) * 0.75 + dot(n.rgb, n.rgb) * 0.7
  return vec3(vec3(1, 0.68, 0.36) * (bang.y * 1.35 * exp(-far * far / (wide * wide))) + vec3(0.42, 0.2, 0.75) * (bang.y * 0.4 * exp(-far / (wide * 1.5))) + tint * (bang.z * ring * dust * 1.1))
}

// The clouds roll slowly, never the same way twice.
const flow = (uv: vec2): vec2 =>
  vec2(uv + vec2(sin(time * 0.07 + uv.y * 5) + sin(time * 0.043 + uv.x * 7), cos(time * 0.059 + uv.x * 4) + sin(time * 0.037 - uv.y * 6)) * 0.007)

// A little grain, so dark slopes don't show steps.
const grit = (p: vec2): number => (fract(52.98 * fract(dot(p, vec2(0.0671, 0.00584)))) - 0.5) / 255

const sky = picture(p => {
  const h = hub()
  const m = state.at(vec2(2, 0))
  const d = vec2(p.point - h.xy)
  const far = max(length(d), 1)
  // Light passing the hole reaches us from somewhere else, and the big bang's
  // front bends it too.
  const wave = far - h.w
  const push = 44 * (1 - exp(-18 * h.z * h.z / (far * 44))) + 26 * exp(-wave * wave / 2400)
  const uv = vec2(p.uv - clamp(d * (push / far) / size, -0.05, 0.05))
  const k = smoothstep(0.3, 0.58, mix(m.x, m.w, smoothstep(-60, 60, wave)))
  const n = nebula.sample(flow(uv))
  const c = vec3(veil(deep.sample(uv).rgb, n, k, far / max(h.z, 0.05)) + blaze(far, wave, vec3(state.at(vec2(3, 0)).xzw), n))
  return vec4(film(vec3(c * calmIn(layout(), p.point.x))) + grit(p.pixel), 1)
})

// Close to the hole the bending is strong enough to fold the sky over itself.
const lens = shapes(
  { count: 4, cover: 0.15, draw: 'strip', blend: 'over' },
  j => {
    const h = hub()
    const m = state.at(vec2(2, 0))
    const q = vec2(corner(j) * 8.5)
    const bang = state.at(vec2(3, 0))
    return { at: clip(vec2(h.xy + q * h.z)), a: vec4(q, h.z, smoothstep(0.3, 0.58, m.x)), b: vec4(bang.x, bang.z, bang.w, h.w), hide: h.z < 1 }
  },
  s => {
    const q = length(s.a.xy)
    const b = max(q, 2.7)
    const on = smoothstep(8.4, 6.6, q)
    // The true turn close in, easing to the backdrop's gentler one at the edge.
    const push = mix(44 * (1 - exp(-18 * s.a.z / (b * 44))), min(2 / (b - 1.55), 1.75) * 9 * s.a.z, smoothstep(8, 4.5, b))
    const uv = vec2(s.uv - clamp(s.a.xy * (push / max(q, 0.1)) / size, -0.15, 0.15))
    const n = nebula.sample(flow(uv), 1)
    const far = q * s.a.z
    const c = vec3(veil(deep.sample(uv, 1).rgb, n, s.a.w, q) + blaze(far, far - s.b.w, s.b.xyz, n))
    return vec4(vec3((film(vec3(c * calmIn(layout(), s.point.x))) + grit(s.pixel)) * on), on)
  },
)

// A star's colour from cool to hot.
const heat = (t: number): vec3 =>
  vec3(mix(mix(vec3(1, 0.55, 0.26), vec3(1, 0.88, 0.72), smoothstep(0, 0.45, t)), vec3(0.66, 0.72, 1), smoothstep(0.45, 1, t)))

const stars = shapes(
  { count: 1, instances: 9000, cover: 0.08, draw: 'points', blend: 'add' },
  (_, i) => {
    const h = vec2(rnd(i, 1), rnd(i, 2))
    const g = vec2(rnd(i, 3), rnd(i, 4))
    // Two in three crowd into the band of the Milky Way.
    const s = (h.x - 0.5) * 2.2
    const o = (g.y + h.y + rnd(i, 5) - 1.5) * 0.3
    const band = vec2(vec2(s * 0.87 - o * 0.49, s * 0.49 + o * 0.87) * vec2(size.y / size.x, 1) + 0.5)
    const f = min(0.035 * pow(max(g.x, 0.0002), -0.74), 9)
    let uv = vec2(mix(band, h, step(mod(i, 3), 0.5)))
    // Near stars are bright, and slide past the far ones.
    uv.x = fract(uv.x + time * clamp(f - 0.12, 0, 3) * 0.0008)
    const k = layout()
    const hole = hub()
    const from = vec2(uv * size - hole.xy)
    const off = max(length(from), 0.01)
    const seen = (off + sqrt(off * off + 72 * hole.z * hole.z)) * 0.5
    const at = vec2(hole.xy + from * (seen / off))
    const pass = (off - hole.w) / 70
    const twinkle = 1 - 0.45 * step(0.45, g.y) * (0.5 + 0.5 * sin(time * (0.4 + g.y * 0.8) + i)) + 2.5 * exp(-pass * pass)
    const wide = clamp(2.4 + f * 3.4, 2.4, 26)
    return {
      at: clip(at),
      size: wide / px,
      a: vec4(heat(rnd(i, 6)), f * twinkle * mix(calmIn(k, at.x), 1, 0.25)),
      b: vec4(wide * 0.5, 0, 0, 0),
      hide: uv.y < 0 || uv.y > 1 || seen < 2.7 * hole.z,
    }
  },
  s => {
    const d = length(s.coord * 2 - 1)
    const r = d * s.b.x
    const psf = exp(-r * r * 3.2) + 0.05 / (1 + r * r * 1.4) * smoothstep(1, 0.4, d)
    return vec4(vec3(1 - exp(s.a.rgb * (s.a.w * psf * -2.6))), 0)
  },
)

// ---- small things: bright stars, shooting stars, moons ------------------------------

const asin1 = (x: number): number => atan(x, sqrt(max(1 - x * x, 0.0001)))

const moonlike = (q: vec2, aa: number, lod: number, tint: vec3, rough: number, turned: number): vec4 => {
  const r = length(q)
  const z = sqrt(max(1 - r * r, 0))
  const n = vec3(q, z)
  const t = skins.sample(skinAt(0.25, 0.25, vec2(atan(z, q.x) / 6.28318 + turned, asin1(q.y) / 3.14159 + 0.5)), lod)
  const slope = vec2((t.gb - 0.5) * (rough / 0.35))
  const bent = normalize(vec3(n - vec3(-z, 0, q.x) * slope.x - vec3(-q.x * q.y, 1 - q.y * q.y, -z * q.y) * slope.y))
  const face = dot(bent, vec3(-0.8, 0.5, 0.33))
  const day = pow(max(face, 0), 0.8) * smoothstep(-0.12, 0.12, dot(n, vec3(-0.8, 0.5, 0.33)))
  return vec4(vec4(tint * (t.r * t.r * 2.6 * day + 0.006), 1) * smoothstep(1 + aa, 1 - aa, r))
}

const small = shapes(
  { count: 4, instances: 20, cover: 0.05, draw: 'strip', blend: 'over' },
  (j, i) => {
    const c = corner(j)
    const k = layout()
    const m = size.x - k.z
    const u = scale()
    if (i < 14) {
      // The brightest stars, with the four points a telescope gives them. All
      // but the first four burn inside the nebula.
      const h = vec2(rnd(i, 31), rnd(i, 32))
      const inside = step(4, i)
      const heart = vec2(size.x - size.y * 0.14, size.y * 0.37)
      const open = vec2(size * vec2(0.08 + i * 0.27 + h.x * 0.1, 0.2 + h.y * 0.75))
      const at = vec2(mix(open, heart + (h + vec2(rnd(i, 33), rnd(i, 34)) - 1) * size.y * 0.15, inside))
      const lit = mix(1, smoothstep(0.38, 0.6, levelAt(at)), inside)
      const f = (0.35 + 0.65 * rnd(i, 35)) * mix(0.8, 1, inside) * lit
      return {
        at: clip(vec2(at + c * 34 * (0.5 + 0.5 * f))),
        a: vec4(heat(mix(0.4, 1, rnd(i, 36))), f * calmIn(k, at.x)),
        b: vec4(c, 0, 0),
        hide: lit < 0.01,
      }
    }
    if (i < 18) {
      // A click on the open sky sends one streaking down from there.
      const q = state.at(vec2(i - 9, 0))
      const t = q.z / 1.25
      const turned = -0.3 - 0.45 * fract(q.w * 7.7)
      const way = vec2((q.w > 0.5 ? 1 : -1) * cos(turned), sin(turned))
      const far = u * (330 + 210 * fract(q.w * 13.3))
      const head = 1 - (1 - t) * (1 - t)
      const tail = max(head - 0.5 * sin(3.14 * min(t, 1)) - 0.02, 0)
      const at = vec2(q.xy * size + way * (far * mix(tail, head, c.x * 0.5 + 0.5) + 7 * u * step(0, c.x)) + vec2(-way.y, way.x) * (c.y * 7 * u))
      return {
        at: clip(at),
        a: vec4(c, smoothstep(0, 0.12, t) * smoothstep(1, 0.55, t), (head - tail) * far / (7 * u) + 1),
        b: vec4(0, 0, 1, 0),
        hide: q.z > 1.25,
      }
    }
    // The giant's cratered moon, and a small rust-coloured world far off.
    const rust = step(18.5, i)
    const at = vec2(mix(vec2(k.x + m * 0.86, size.y * 0.435), vec2(k.z + m * 0.2, size.y * 0.915), rust))
    const f = levelAt(at)
    const lit = smoothstep(0.2, 0.32, f)
    const r = u * mix(mix(9, 19, smoothstep(0.2, 0.6, f)), mix(6, 12, smoothstep(0.22, 0.7, f)), rust)
    const q = vec2(c * 1.1)
    return {
      at: clip(vec2(at + q * r)),
      a: vec4(q, 0.75 * px / r, lit * mix(calmIn(k, at.x), 1, 0.12)),
      b: vec4(max(log2(122 * px / r), 0), rust, 2, lit),
      hide: lit < 0.004,
    }
  },
  s => {
    if (s.b.z < 0.5) {
      const q = vec2(s.b.xy)
      const r = length(q)
      const spikes = exp(-abs(q.x) * 85) * exp(-abs(q.y) * 5) + exp(-abs(q.y) * 85) * exp(-abs(q.x) * 5)
      const l = exp(-r * r * 900) * 3 + 0.0035 / (r * r + 0.004) + spikes * 0.55
      return vec4(vec3(1 - exp(s.a.rgb * (l * s.a.w * smoothstep(1, 0.6, r) * -1.6))), 0)
    }
    if (s.b.z < 1.5) {
      // Along in widths: 0 at the head, back is positive.
      const y = s.a.y
      const back = (0.5 - s.a.x * 0.5) * s.a.w - 1
      const x = clamp(1 - back / max(s.a.w - 1, 0.5), 0, 1)
      const wide = 0.035 + 0.13 * x * x
      const core = exp(-y * y / (wide * wide)) * x * x * x * smoothstep(-0.12, 0.05, back)
      const r2 = back * back + y * y
      const head = exp(-r2 * 60) * 2.2 + exp(-r2 * 6) * 0.35
      const haze = exp(-y * y * 9) * x * x * 0.1 * smoothstep(-0.3, 0.3, back)
      const c = vec3(mix(vec3(0.62, 0.42, 1), vec3(1, 0.84, 0.56), x) * (core * 1.3 + haze) + vec3(1, 0.96, 0.9) * head)
      const edge = smoothstep(1, 0.7, abs(y)) * smoothstep(-1, -0.6, back)
      return vec4(vec3(1 - exp(c * (s.a.z * edge * -1.5))), 0)
    }
    const c = moonlike(s.a.xy, s.a.z, s.b.x, mix(vec3(0.86, 0.8, 0.82), vec3(1, 0.46, 0.22), s.b.y), mix(1.25, 0.5, s.b.y), time * 0.005)
    return vec4(film(c.rgb) * s.a.w, c.a * s.b.w)
  },
)

// ---- the black hole ------------------------------------------------------------------

// The hue of something this hot, in thousands of kelvin, evened out in strength.
const ember = (t: number): vec3 => {
  const c = vec3(vec3(0.6, 1, 2.1) / (exp(vec3(23.6, 26.2, 30.9) / max(t, 0.8)) - 1))
  return vec3(c / (c.r * 0.5 + c.g * 0.42 + c.b * 0.08))
}

// One look through the disk: s is off centre in hole radii, seen near edge-on.
// The far side shows over the top, and its underside below; the rays that go
// round more than that pile up in one bright thread at the rim.
const disk = (s: vec2, fine: number, bold: number): vec4 => {
  const b = max(length(s), 0.001)
  const dir = vec2(s / b)
  // The ray first meets the disk's plane this far round; then half a turn on.
  const first = atan(0.17, dir.y * -0.985)
  const run = 1 / sqrt(0.0289 + 0.970225 * dir.y * dir.y)
  const about = atan((0.0289 * dir.y + 0.970225 * dir.y) * run, 0.17 * run * dir.x) / 6.28318 - time * 0.016
  // Two copies wind up and fade in turn, so the streaks never tangle.
  const beat = vec2(fract(vec2(time / 16, time / 16 + 0.5)))
  let light = vec3(0)
  let clear = 1
  for (let k = 0; k < 2; k++) {
    const r = 1 / max(orbitAt(b, first + k * 3.14159), 0.02)
    const edge = smoothstep(2.7, 3.2, r) * smoothstep(13, 6, r)
    const speed = 1 / (r * sqrt(r))
    const out = (r - 2.6) / 10.4
    const n1 = swirl.sample(vec2(about + k * 0.5 - speed * 8.6 * (beat.x - 0.5), out)).xy
    const n2 = swirl.sample(vec2(about + k * 0.5 - speed * 8.6 * (beat.y - 0.5) + 0.37, out)).xy
    const n = vec2(mix(n1, n2, abs(beat.x * 2 - 1)))
    const knots = clamp(mix(0.42, (n.x - 0.29) * 2.4 + (n.y - 0.46) * 1.3, bold), 0.06, 1.5)
    // Matter coming toward us is brighter and whiter.
    const shift = mix(1, sqrt(max(1 - 1.5 / r, 0.02)) / (1 + 0.6965 * speed * b * dir.x), 0.85)
    const warm = shift * sqrt(3.5 / r)
    const thick = 1 - exp(-knots * edge * (0.6 + 7 / r))
    light = vec3(light + ember(3.5 * warm) * (warm * warm * warm * clear * thick * (0.22 + knots * knots) * 1.9))
    clear *= 1 - thick * 0.95
  }
  // The thread, never thinner than the screen can show.
  const thin = max(0.014, fine)
  const thread = exp(-(b - 2.625) * (b - 2.625) / (thin * thin)) * min(0.03 / thin, 1)
  light = vec3(light + vec3(1, 0.72, 0.36) * (thread * clear * (1.5 - dir.x) * 1.1))
  return vec4(light, 1 - clear * smoothstep(2.6 - fine, 2.6 + fine, b))
}

const lean = (d: vec2): vec2 => vec2(d.x * 0.966 + d.y * 0.259, d.y * 0.966 - d.x * 0.259)

const gargantua = shapes(
  { count: 4, cover: 0.26, draw: 'strip', blend: 'over' },
  j => {
    const h = hub()
    const q = vec2(corner(j) * vec2(14.2, 9) + vec2(0, 1))
    return { at: clip(vec2(h.xy + q * h.z)), a: vec4(q, 0.6 * px / max(h.z, 0.1), smoothstep(1, 17, h.z / px * 0.5)), hide: h.z < 0.05 }
  },
  s => {
    const q = vec2(s.a.xy)
    const l = lean(q)
    const d = disk(l, s.a.z, s.a.w)
    // The glare round it, strongest on the bright side.
    const r = length(q)
    const fade = smoothstep(1, 0.35, length((q - vec2(0, 1)) / vec2(14.2, 9))) * mix(0.03, 1, smoothstep(2.35, 2.9, r))
    const lobe = vec2(l - vec2(-2.6, 0.5))
    const band = vec2(l.x + 1.6, l.y * 2.4)
    const bloom = vec3(vec3(1, 0.6, 0.27) * (0.2 * exp(-dot(lobe, lobe) * 0.05) + 0.09 * exp(-dot(band, band) * 0.018)))
    return vec4(film(vec3((d.rgb + bloom * fade) * calmIn(layout(), s.point.x))), d.a)
  },
)

// ---- far lights: a spiral galaxy, and a slow supernova ------------------------------------

const galaxy = shapes(
  { count: 4, cover: 0.056, draw: 'strip', blend: 'over' },
  j => {
    const k = layout()
    const m = size.x - k.z
    const at = vec2(k.x + m * 0.5, size.y * 0.79)
    const lit = smoothstep(0.38, 0.54, levelAt(at))
    const q = vec2(corner(j) * vec2(1, 0.62))
    return {
      at: clip(vec2(at + spin(vec2(q * min(155 * scale(), m * 0.8)), 0.5))),
      a: vec4(q * 0.5 + 0.5, lit * calmIn(k, at.x), lit),
      hide: lit < 0.01,
    }
  },
  s => {
    const t = island.sample(s.a.xy)
    return vec4(film(vec3(t.rgb * t.rgb)) * s.a.z, t.a * s.a.w)
  },
)

// One star's end takes five minutes: it swells for ten seconds, dims, and its
// insides spread as a torn shell until they fade. Then another star goes.
const supernova = shapes(
  { count: 4, cover: 0.035, draw: 'strip', blend: 'over' },
  j => {
    const k = layout()
    const cycle = time / 300 + 0.12
    const n = floor(cycle)
    const at = vec2(k.x + (size.x - k.z) * (0.24 + 0.3 * rnd(n, 51)), size.y * (0.53 + 0.08 * rnd(n, 52)))
    const lit = smoothstep(0.58, 0.72, levelAt(at))
    const c = corner(j)
    return {
      at: clip(vec2(at + c * 96 * scale())),
      a: vec4(c, fract(cycle), lit * mix(calmIn(k, at.x), 1, 0.3)),
      b: vec4(cos(n * 2.4), sin(n * 2.4), 0, 0),
      hide: lit < 0.01,
    }
  },
  s => {
    const q = vec2(s.a.xy)
    const r = length(q)
    const t = s.a.z
    const star = smoothstep(0, 0.034, t) * (exp(-max(t - 0.034, 0) * 17) * 0.95 + 0.05) * smoothstep(1, 0.8, t)
    const spikes = exp(-abs(q.x) * 80) * exp(-abs(q.y) * 4.6) + exp(-abs(q.y) * 80) * exp(-abs(q.x) * 4.6)
    const flare = exp(-r * r * 800) * 3 + 0.009 * (1 / (r * r + 0.008) - 0.99) + spikes * 0.9
    let c = vec3(vec3(1, 0.88, 0.74) * (star * max(flare, 0) * 0.9))
    // Fast at first, then slower as it sweeps up what is in its way.
    const wide = 0.06 + 0.84 * pow(max(t - 0.02, 0) / 0.98, 0.42)
    const p = vec2(vec2(q.x * s.b.x - q.y * s.b.y, q.x * s.b.y + q.y * s.b.x) / wide)
    const g = remnant.sample(vec2(clamp(p * 0.5 + 0.5, 0, 1)))
    const l = vec4(g * g * (0.12 + 1.2 * g))
    const old = smoothstep(0.08, 0.75, t)
    const glow = vec3(mix(vec3(1, 0.66, 0.34), vec3(1, 0.36, 0.14), old) * (l.x * 0.95) + vec3(0.4, 0.34, 1) * (l.y * 0.62) + mix(vec3(1, 0.86, 0.66), vec3(1, 0.62, 0.4), old) * (l.z * 1.25) + vec3(0.44, 0.17, 0.78) * (l.w * 0.5 + 0.045 * exp(-dot(p, p) * 1.7)))
    c = vec3(c + glow * (smoothstep(0.03, 0.08, t) * smoothstep(1, 0.7, t) * mix(1.5, 0.8, old)))
    return vec4(film(vec3(c * (s.a.w * smoothstep(1, 0.75, r)))), 0)
  },
)

// ---- the comet --------------------------------------------------------------------------------

const comet = shapes(
  { count: 4, cover: 0.11, draw: 'strip', blend: 'over' },
  j => {
    const m = state.at(vec2(4, 0))
    const t = m.x / 16
    const u = scale()
    const h = vec2(rnd(m.z, 61), rnd(m.z, 62))
    // Climbs toward the sun at the upper left, its tails blown back from it.
    const from = vec2(vec2(1.12, 0.16 + 0.5 * h.x) * size)
    const to = vec2(vec2(0.16 + 0.3 * h.y, 1.24) * size)
    const bow = vec2(vec2(-0.12, -0.2) * size.y * (4 * t * (1 - t)))
    const at = vec2(mix(from, to, t) + bow)
    const way = normalize(vec2(at - vec2(-0.25, 1.5) * size))
    const c = vec2(corner(j) * 0.5 + 0.5)
    const q = vec2(mix(-0.12, 1, c.x), mix(-0.34, 0.12, c.y))
    return {
      at: clip(vec2(at + (way * q.x + vec2(-way.y, way.x) * q.y) * (480 * u))),
      a: vec4(q, smoothstep(0, 0.06, t) * smoothstep(1, 0.9, t), h.x * 9),
      hide: m.x > 16,
    }
  },
  s => {
    const x = s.a.x
    const y = s.a.y
    const back = max(x, 0)
    const r2 = x * x + y * y
    // Gas streams off dead straight, in threads that ripple outward.
    const thin = 0.0032 + 0.05 * back
    const line = noise(vec3(y / thin * 1.7 + 5, back * 3 - time * 0.16, s.a.w))
    const kink = noise(vec3(back * 9 - time * 0.35, 3, s.a.w + 4)).x - 0.5
    const off = (y + kink * 0.03 * back) / thin
    const gas = exp(-off * off) * exp(-back * 2.6) * (0.0034 / thin * 0.8 + 0.045) * (0.2 + line.x * line.x * 3.2)
    // Dust is heavier: it lags behind and fans out in a curve.
    const lag = y + 0.05 * back + 0.27 * back * back
    const wide = 0.0045 + 0.09 * back
    const fan = lag / wide
    const band = 0.75 + 0.5 * noise(vec3(fan * 2.2, back * 1.4, s.a.w + 8)).x
    const dust = exp(-fan * fan) * exp(-back * 3.1) * (0.0046 / wide + 0.05) * band
    const start = smoothstep(-0.004, 0.012, x)
    const coma = exp(-r2 * 60000) * 2.4 + 0.000022 / (r2 + 0.000022) * 0.75 + exp(-sqrt(r2) * 46) * 0.16
    const c = vec3(vec3(1, 0.76, 0.46) * (dust * start * 3.2) + vec3(0.44, 0.4, 1) * (gas * start * 5) + vec3(0.8, 0.86, 0.95) * coma)
    const edge = smoothstep(-0.12, -0.06, x) * smoothstep(1, 0.7, x) * smoothstep(0.12, 0.08, y) * smoothstep(-0.34, -0.26, y)
    return vec4(film(vec3(c * (s.a.z * edge * mix(calmIn(layout(), s.point.x), 1, 0.3)))), 0)
  },
)

// ---- planets ---------------------------------------------------------------------------

// How solid the giant's rings are this far out, in its radii, evened out over
// `wide`, the stretch one pixel covers: seen edge-on that is many ringlets.
const ringAt = (r: number, wide: number): number =>
  swirl.sample(vec2(0.5, clamp((r - 1.2) / 1.2, 0.004, 0.996)), log2(max(wide * 213, 1))).a * smoothstep(1.2 - wide, 1.2 + wide, r) * smoothstep(2.4 + wide, 2.4 - wide, r)

// `q` is off centre in radii, `aa` a pixel in the same, `lod` how blurred a skin.
const giant = (at: vec2, aa: number, lod: number): vec4 => {
  const q = spin(at, 0.4)
  const sun = vec3(spin(vec2(-0.8, 0.5), 0.4), 0.33)
  const up = vec3(0, 0.956, 0.292)
  // Where this pixel's ray meets the plane of the rings.
  const p = vec3(q.x, q.y, q.y * -3.274)
  const far = length(p)
  const along = dot(p, sun)
  const shade = 1 - step(along, 0) * smoothstep(1.03, 0.97, sqrt(max(far * far - along * along, 0)))
  const solid = ringAt(far, aa * 1.5 * length(vec2(q.x, q.y * 11.72)) / max(far, 0.1))
  const tint = vec3(mix(vec3(0.72, 0.56, 0.46), vec3(1, 0.87, 0.68), smoothstep(1.4, 1.9, far)))
  const ring = vec4(vec4(tint * (0.72 * (0.04 + 0.96 * shade)), 1) * solid)

  const r = length(q)
  const on = smoothstep(1 + aa, 1 - aa, r)
  const z = sqrt(max(1 - r * r, 0))
  const n = vec3(q, z)
  const lat = dot(n, up)
  const lon = atan(z * 0.956 - q.y * 0.292, q.x) / 6.28318
  const t = skins.sample(skinAt(0, 0.25, vec2(lon + time * 0.007, asin1(lat) / 3.14159 + 0.5)), lod).rgb
  const face = dot(n, sun)
  const day = smoothstep(-0.05, 0.3, face) * (0.2 + 0.8 * max(face, 0))
  // The rings' shadow falls across the globe.
  const reach = -lat / dot(sun, up)
  const dark = 1 - 0.88 * step(0, reach) * ringAt(length(vec3(n + sun * reach)), 0.012 + aa)
  let c = vec3(t * t * (day * dark * mix(0.55, 1, sqrt(z)) * 1.15))
  c = vec3(c + vec3(0.42, 0.3, 0.62) * (pow(1 - z, 3) * day * 0.5) + vec3(0.008, 0.006, 0.014))
  const globe = vec4(vec4(c, 1) * on)
  const front = step(q.y, 0)
  const under = vec4(globe + ring * ((1 - front) * (1 - globe.a)))
  return vec4(under * (1 - ring.a * front) + ring * front)
}

// The near one: the sun is behind it, so we see its night and a bright rim.
const world = (q: vec2, aa: number): vec4 => {
  const r = length(q)
  const z = sqrt(max(1 - r * r, 0))
  const n = vec3(q, z)
  const sun = vec3(-0.52, 0.46, -0.72)
  const face = dot(n, sun)
  const t = skins.sample(skinAt(0.5, 0.5, vec2(atan(q.y, q.x) * 0.47746 + time * 0.003, (atan(r, z) - 0.42) / 1.151)))
  const day = smoothstep(-0.06, 0.3, face)
  const dusk = smoothstep(-0.14, 0.02, face) * smoothstep(0.24, 0.02, face)
  const ground = vec3(mix(vec3(0.012, 0.016, 0.055), vec3(0.17, 0.095, 0.085), t.r))
  let c = vec3(mix(ground, vec3(0.72, 0.66, 0.86), t.g * 0.92) * (day * (0.25 + max(face, 0))))
  // Glint on the sea, gold in the low sun.
  c = vec3(c + vec3(1, 0.5, 0.2) * (dusk * (0.05 + t.g * 0.3)))
  c = vec3(c + vec3(1, 0.62, 0.24) * (t.b * t.b * 1.5 * smoothstep(0.02, -0.1, face) * (1 - t.g * 0.85)))
  c = vec3(c + vec3(0.02, 0.014, 0.045) * (t.g * (1 - day)))
  // Air: thin overhead, thick at the rim, warm where the light comes in low.
  const air = exp(-z * 5.5)
  const low = smoothstep(-0.32, 0.12, face)
  const sky = vec3(mix(vec3(1, 0.42, 0.16), vec3(0.42, 0.36, 1), smoothstep(-0.1, 0.32, face)))
  c = vec3(mix(c, sky * low * 1.05, air * 0.86))
  const on = smoothstep(1 + aa, 1 - aa, r)
  const halo = exp(-max(r - 1, 0) / 0.0085) * 0.85 + exp(-max(r - 1, 0) / 0.03) * 0.16
  const glow = vec3(sky * (halo * low * smoothstep(1.13, 1.07, r)))
  return vec4(c * on + glow * (1 - on), on)
}

// There from the start, small and far; it nears as the window fills.
const ringed = shapes(
  { count: 4, cover: 0.042, draw: 'strip', blend: 'over' },
  j => {
    const k = layout()
    const m = size.x - k.z
    const at = vec2(k.x + m * 0.44, size.y * 0.29)
    const r = scale() * mix(27, 58, smoothstep(0, 0.6, levelAt(at)))
    const q = vec2(corner(j) * vec2(2.32, 1.42))
    return { at: clip(vec2(at + q * r)), a: vec4(q, 0.75 * px / r, max(log2(122 * px / r), 0)) }
  },
  s => {
    const c = giant(s.a.xy, s.a.z, s.a.w)
    return vec4(film(c.rgb) * mix(calmIn(layout(), s.point.x), 1, 0.12), c.a)
  },
)

// Rises out of the corner.
const near = shapes(
  { count: 4, cover: 0.068, draw: 'strip', blend: 'over' },
  j => {
    const f = levelAt(vec2(size.x - 60, 90))
    const u = scale()
    const r = 330 * u
    const at = vec2(size.x + 46 * u, u * mix(-400, -152, smoothstep(0.2, 0.42, f)))
    const c = corner(j)
    const p = vec2(mix(at.x - r * 1.13, size.x, c.x * 0.5 + 0.5), mix(-1, at.y + r * 1.13, c.y * 0.5 + 0.5))
    return { at: clip(p), a: vec4((p - at) / r, 0.75 * px / r, 0), hide: f < 0.2 }
  },
  s => {
    const c = world(s.a.xy, s.a.z)
    return vec4(film(c.rgb) * mix(calmIn(layout(), s.point.x), 1, 0.12), c.a)
  },
)

// ---- the asteroid belt --------------------------------------------------------------------------

// How strongly the hole drags on what drifts nearby, once the 5-hour limit is
// more than half gone.
const drag = (at: vec2): vec2 => {
  const h = hub()
  const to = vec2(h.xy - at)
  const d = max(length(to), 1)
  const pull = smoothstep(6, 26, h.z) * 0.42 * exp(-d / (size.y * 0.5))
  return vec2(at + to * pull)
}

// Keeps a thing this wide clear of the hole itself.
const skirt = (at: vec2, wide: number): vec2 => {
  const h = hub()
  const from = vec2(at - h.xy)
  const d = max(length(from), 1)
  const room = h.z * 3.4 + wide
  return vec2(at + from / d * (room * exp(-d * d / (room * room)) * 1.3))
}

// Nothing small shows against the hole itself: 0 in front of it, 1 clear of it.
const apart = (at: vec2): number => {
  const h = hub()
  return smoothstep(3.1, 4.3, length(at - h.xy) / max(h.z, 0.1))
}

const belt = shapes(
  { count: 1, instances: 3500, cover: 0.03, draw: 'points', blend: 'over' },
  (_, i) => {
    const h = vec4(rnd(i, 71), rnd(i, 72), rnd(i, 73), rnd(i, 74))
    const hole = hub()
    const u = scale()
    const tall = u * (0.7 + 3.6 * pow(h.y, 7))
    const tone = vec3(mix(vec3(0.42, 0.34, 0.3), mix(vec3(0.5, 0.42, 0.52), vec3(0.62, 0.46, 0.3), h.z), h.w))
    if (i < 300) {
      // Those the hole has caught: they wind in, and glow as they are torn.
      const t = fract(h.x + time * (0.011 + 0.008 * h.z))
      const r = hole.z * mix(29, 9.5, pow(t, 0.7)) * (0.93 + 0.14 * h.y)
      const a = step(0.5, h.w) * 3.1416 + h.y * 0.5 + 7.5 * t + time * 0.03
      const flat = vec2(cos(a) * r, sin(a) * r * 0.3)
      const at = vec2(hole.xy + spin(flat, 0.262))
      const shown = smoothstep(0, 0.15, t) * smoothstep(1, 0.8, t) * smoothstep(7, 15, hole.z) * step(0, hole.w - 90000)
      return {
        at: clip(at),
        size: clamp(tall * mix(0.8, 0.5, t) * 2.4 / px, 2, 40),
        a: vec4(mix(tone, vec3(1, 0.62, 0.34), t * 0.8), h.z * 6.283 + time * (h.w - 0.5)),
        b: vec4(h.x * 9, shown * calmIn(layout(), at.x) * apart(at), 0, 0),
        hide: shown < 0.01 || (sin(a) > 0 && length(flat) < hole.z * 14 && abs(flat.x) < hole.z * 7),
      }
    }
    if (i > 2799) {
      // Strays: loose rubble adrift in the margins, once the sky is nearly full.
      const right = step(0.42, h.z)
      const x = mix(layout().x + (layout().y - layout().x) * (h.x * 1.05 - 0.05), mix(layout().z, size.x, h.x * 1.05), right)
      const y = fract(h.w + time * (0.004 + 0.009 * h.y) * (h.x > 0.5 ? 1 : -1)) * 1.06 - 0.03
      const at = drag(vec2(x + sin(time * 0.03 + i) * 10, y * size.y))
      const many = smoothstep(0.68, 1, levelAt(at))
      const shown = smoothstep(0, 0.05, many - (i - 2800) / 700)
      return {
        at: clip(at),
        size: clamp(u * (0.8 + 5.2 * pow(rnd(i, 77), 5)) * 2.4 / px, 2, 48),
        a: vec4(tone * (0.55 + 0.6 * h.y), h.z * 6.283 + time * (h.w - 0.5) * 0.9),
        b: vec4(h.x * 9, shown * calmIn(layout(), at.x) * apart(at), 0, 0),
        hide: shown < 0.01,
      }
    }
    // A tilted ring round something out of sight: near rocks pass below, big
    // and quick; far ones above, small and dim.
    const lane = 1 + (h.z + h.w + rnd(i, 75) - 1.5) * 0.17
    const a = h.x * 6.283 - time * 0.018 / pow(lane, 1.5)
    const close = 0.5 - 0.5 * sin(a)
    const ring = vec2(cos(a) * size.x * 0.68 * lane, sin(a) * size.y * 0.15 * lane + (rnd(i, 76) - 0.5) * size.y * 0.035)
    const at = drag(vec2(size * vec2(0.5, 0.47) + spin(ring, 0.2)))
    const f = levelAt(at)
    // Fewer cross behind the words.
    const many = (smoothstep(0.4, 0.62, f) * 0.5 + smoothstep(0.74, 1, f) * 0.5) * (1 - 0.6 * behind(layout(), at.x))
    const shown = smoothstep(0, 0.05, many - (i - 300) / 2500)
    return {
      at: clip(at),
      size: clamp(tall * mix(0.7, 1.7, close) * 2.4 / px, 2, 40),
      a: vec4(tone * mix(0.4, 1, close), h.z * 6.283 + time * (h.w - 0.5) * 0.8),
      b: vec4(h.x * 9, shown * calmIn(layout(), at.x) * apart(at), 0, 0),
      hide: shown < 0.01,
    }
  },
  s => {
    const q = spin(vec2(s.coord * 2 - 1), s.a.w)
    const r = length(q)
    const a = atan(q.y, q.x)
    const rim = 0.7 + 0.13 * sin(a * 2 + s.b.x) + 0.08 * sin(a * 3 + s.b.x * 3) + 0.05 * sin(a * 5 + s.b.x * 7)
    const on = smoothstep(rim + 0.12, rim - 0.12, r)
    const p = vec2((s.coord * 2 - 1) / rim)
    const n = vec3(p, sqrt(max(1 - dot(p, p), 0.02)))
    const day = max(dot(n, vec3(-0.78, 0.52, 0.34)) + 0.12 * sin(a * 4 + s.b.x * 5) * r, 0)
    const c = vec3(s.a.rgb * (day * 0.95 + 0.02))
    return vec4(film(c) * (on * s.b.y), on * min(s.b.y * 3, 1))
  },
)

// ---- big rocks ------------------------------------------------------------------------------------

// How far from a rock's skin: a squashed ball, pushed about by noise, with pits.
const stone = (p: vec3, seed: number, fine: number): number => {
  const q = vec3(p / vec3(1, 0.68 + 0.22 * fract(seed * 3.1), 0.84))
  const a = noise(vec3(q * 1.25 + seed * 11)).x
  const b = noise(vec3(q * 3.1 + seed * 7))
  let d = length(q) - 0.56 - a * 0.52 - b.x * 0.16
  const at = vec3(0.62 * sin(seed * 9), 0.45 * cos(seed * 7), 0.6 * cos(seed * 9))
  const p1 = length(vec3(q - at)) / 0.42
  const p2 = length(vec3(q + at.zxy * 1.05)) / 0.34
  d += 0.13 * (smoothstep(1, 0.35, p1) + smoothstep(1, 0.4, p2)) - 0.03 * (smoothstep(1.3, 1.02, p1) + smoothstep(1.35, 1.02, p2))
  return d - (noise(vec3(q * 8 + seed * 5)).x * 0.05 + noise(vec3(q * 19 + seed)).x * 0.022) * fine
}

const turnTo = (p: vec3, a: vec4): vec3 => {
  const q = vec3(p.x * a.x + p.z * a.y, p.y, p.z * a.x - p.x * a.y)
  return vec3(q.x, q.y * a.z - q.z * a.w, q.y * a.w + q.z * a.z)
}
const turnBack = (p: vec3, a: vec4): vec3 => {
  const q = vec3(p.x, p.y * a.z + p.z * a.w, p.z * a.z - p.y * a.w)
  return vec3(q.x * a.x - q.z * a.y, q.y, q.z * a.x + q.x * a.y)
}

const rocks = shapes(
  { count: 4, instances: 14, cover: 0.05, draw: 'strip', blend: 'over' },
  (j, i) => {
    const k = layout()
    const m = size.x - k.z
    const x = i / 13
    // They come up through the margins; the small arrive first, the big last.
    const right = mod(i, 2)
    const h = vec3(rnd(i, 81), rnd(i, 82), rnd(i, 83))
    const r = scale() * (10 + 34 * x * x * (0.75 + 0.25 * h.z))
    const y = fract(h.y + i * 0.31 + time * (0.006 + 0.0065 * h.z)) * 1.24 - 0.12
    const side = mix(k.x + within(m, 0.04 + 0.8 * h.x, r * 1.2), size.x - within(m, 0.03 + 0.72 * h.x, r * 1.2), right)
    const at = skirt(drag(vec2(side + sin(time * 0.02 + i) * min(14, m * 0.08), y * size.y)), r)
    const f = levelAt(at)
    const from = 0.42 + 0.5 * x
    const shown = smoothstep(from, from + 0.05, f)
    const q = vec2(corner(j) * 1.24)
    return {
      at: clip(vec2(at + q * (r * mix(0.7, 1, shown)))),
      a: vec4(q, 1.2 * px / r, i + 1.37),
      b: vec4(time * (0.13 + 0.17 * h.x) * (h.y > 0.5 ? 1 : -1) + i, time * 0.07 + i * 2, smoothstep(520, 90, length(at - hub().xy)) * smoothstep(3, 24, hub().z), shown * mix(calmIn(k, at.x), 1, 0.3)),
      hide: shown < 0.01,
    }
  },
  s => {
    const seed = s.a.w * 0.37
    const a = vec4(cos(s.b.x), sin(s.b.x), cos(s.b.y), sin(s.b.y))
    // Start on a ball just round it, so grazing rays have less far to go.
    let p = turnTo(vec3(s.a.xy, sqrt(max(1.5 - dot(s.a.xy, s.a.xy), 0))), a)
    const way = turnTo(vec3(0, 0, -1), a)
    let near = 1
    let d = 0
    for (let i = 0; i < 11; i++) {
      d = stone(p, seed, 0)
      near = min(near, d)
      p = vec3(p + way * max(d * 0.72, 0.003))
    }
    const on = smoothstep(s.a.z, s.a.z * 0.2, near)
    const e = 0.022
    const n0 = vec3(
      vec3(1, -1, -1) * stone(vec3(p + vec3(e, -e, -e)), seed, 1) + vec3(-1, -1, 1) * stone(vec3(p + vec3(-e, -e, e)), seed, 1)
      + vec3(-1, 1, -1) * stone(vec3(p + vec3(-e, e, -e)), seed, 1) + vec3(1, 1, 1) * stone(vec3(p + e), seed, 1))
    const n = turnBack(normalize(n0), a)
    const dirt = noise(vec3(p * 5 + seed))
    const tone = vec3(mix(vec3(0.34, 0.27, 0.24), vec3(0.6, 0.5, 0.45), dirt.x * 0.7 + dirt.y * dirt.y * 0.5))
    const day = max(dot(n, vec3(-0.76, 0.54, 0.36)), 0)
    const warm = max(dot(n, vec3(0.5, 0.35, 0.5)), 0) * s.b.z
    const c = vec3(tone * (day * 1.15 + vec3(0.022, 0.016, 0.04) + vec3(1, 0.5, 0.18) * (warm * 0.4)))
    return vec4(film(c) * (on * s.b.w), on * min(s.b.w * 3, 1))
  },
)

// ---- satellites and junk ------------------------------------------------------------------------------

// Where a ray meets a box: the way that face looks, and how far along. 99 is a miss.
const boxHit = (o: vec3, way: vec3, half: vec3): vec4 => {
  const inv = vec3(1 / (way + vec3(0.00011, 0.00013, 0.00017)))
  const mid = vec3(inv * o * -1)
  const wide = vec3(abs(inv) * half)
  const a = vec3(mid - wide)
  const b = vec3(mid + wide)
  const near = max(max(a.x, a.y), a.z)
  const far = min(min(b.x, b.y), b.z)
  const face = vec3(step(a.yzx, a.xyz) * step(a.zxy, a.xyz) * sign(way) * -1)
  return vec4(face, near < far ? near : 99)
}

const eggHit = (o0: vec3, way0: vec3, half: vec3): vec4 => {
  const o = vec3(o0 / half)
  const way = vec3(way0 / half)
  const a = dot(way, way)
  const b = dot(o, way)
  const c = b * b - a * (dot(o, o) - 1)
  const t = (-b - sqrt(max(c, 0))) / a
  return vec4(normalize(vec3((o + way * t) / half)), c > 0 ? t : 99)
}

// Kinds: 0 a satellite, 1 a spent rocket stage, 2 a snapped-off panel.
const wreck = (q: vec2, kind: number, a: vec4, seed: number): vec4 => {
  const o = turnTo(vec3(q, 4), a)
  const way = turnTo(vec3(0, 0, -1), a)
  let best = vec4(0, 0, 1, 99)
  let what = 0
  if (kind < 0.5) {
    const bus = boxHit(o, way, vec3(0.27, 0.35, 0.27))
    const left = boxHit(vec3(o + vec3(1.04, 0, 0)), way, vec3(0.62, 0.24, 0.014))
    const right = boxHit(vec3(o - vec3(1.04, 0, 0)), way, vec3(0.62, 0.24, 0.014))
    const boom = boxHit(o, way, vec3(0.45, 0.016, 0.016))
    const mast = boxHit(vec3(o + vec3(0.1, 0.5, 0)), way, vec3(0.013, 0.26, 0.013))
    const dish = eggHit(vec3(o - vec3(0, 0.47, 0)), way, vec3(0.29, 0.07, 0.29))
    best = bus
    if (left.w < best.w) { best = left; what = 1 }
    if (right.w < best.w) { best = right; what = 1 }
    if (boom.w < best.w) { best = boom; what = 2 }
    if (mast.w < best.w) { best = mast; what = 2 }
    if (dish.w < best.w) { best = dish; what = 3 }
  } else if (kind < 1.5) {
    // A tube standing on its engine bell.
    const f = way.x * way.x + way.z * way.z + 0.00001
    const g = o.x * way.x + o.z * way.z
    const c = g * g - f * (o.x * o.x + o.z * o.z - 0.09)
    const t = (-g - sqrt(max(c, 0))) / f
    const y = o.y + way.y * t
    const cap = (sign(way.y) * -0.75 - o.y) / (abs(way.y) < 0.0001 ? 0.0001 : way.y)
    const e = vec2(o.xz + way.xz * cap)
    if (c > 0 && abs(y) < 0.75) { best = vec4(normalize(vec3(o.x + way.x * t, 0, o.z + way.z * t)), t); what = 4 }
    if (dot(e, e) < 0.09 && cap < best.w) { best = vec4(0, -sign(way.y), 0, cap); what = way.y > 0 ? 5 : 2 }
    const bell = eggHit(vec3(o + vec3(0, 0.8, 0)), way, vec3(0.2, 0.36, 0.2))
    if (bell.w < best.w) { best = bell; what = 5 }
  } else {
    best = boxHit(o, way, vec3(0.62, 0.32, 0.014))
    what = 1
    const p = vec3(o + way * best.w)
    if (p.x + 0.5 * p.y > 0.2 + 0.34 * noise(vec3(p.xy * 5 + seed, 1)).x) { best = vec4(0, 0, 1, 99) }
    const strut = boxHit(vec3(o - vec3(0.25, -0.06, 0)), way, vec3(0.42, 0.02, 0.02))
    if (strut.w < best.w) { best = strut; what = 2 }
  }
  if (best.w > 90) {
    return vec4(0)
  }
  const p = vec3(o + way * best.w)
  const sun = turnTo(vec3(-0.74, 0.55, 0.39), a)
  let n = vec3(best.xyz)
  let base = vec3(0.5, 0.48, 0.52)
  let shine = 0.5
  if (what < 0.5) {
    // Gold foil, crumpled over the works.
    const w = noise(vec3(p * 17 + seed))
    const w2 = noise(vec3(p.yzx * 34 + seed))
    n = normalize(vec3(n + (vec3(w.x, w.y, w2.x) - 0.5) * 0.85))
    base = vec3(vec3(0.95, 0.56, 0.19) * (0.7 + 0.6 * w2.y))
    shine = 1.8
  } else if (what < 1.5) {
    // Cells on the front; amber film and ribs behind.
    const cell = vec2(abs(fract(p.xy * vec2(9.7, 8.3)) - 0.5))
    const line = smoothstep(0.42, 0.47, max(cell.x, cell.y))
    const rib = vec2(abs(fract(p.xy * vec2(3.2, 4.1) + 0.5) - 0.5))
    const front = step(0.5, n.z)
    const film1 = vec3(vec3(0.46, 0.25, 0.09) * (0.75 + 0.5 * noise(vec3(p * 21 + seed)).x))
    base = vec3(mix(mix(film1, vec3(0.5, 0.46, 0.44), smoothstep(0.05, 0.03, min(rib.x, rib.y))), mix(vec3(0.05, 0.035, 0.2), vec3(0.42, 0.38, 0.5), line), front))
    shine = mix(0.5, 1.7, front)
  } else if (what > 2.5 && what < 3.5) {
    base = vec3(0.82, 0.8, 0.84)
  } else if (what > 3.5 && what < 4.5) {
    // White paint, black bands, soot toward the engine.
    const band = step(0.52, p.y) * step(p.y, 0.6) + step(-0.2, p.y) * step(p.y, -0.13)
    base = vec3(vec3(0.84, 0.82, 0.8) * (1 - 0.9 * min(band, 1)) * mix(0.35, 1, smoothstep(-0.8, -0.1, p.y + 0.3 * noise(vec3(p * 5 + seed)).x)))
    shine = 0.35
  } else if (what > 4.5) {
    base = vec3(0.16, 0.12, 0.12)
    shine = 0.9
  }
  const day = max(dot(n, sun), 0)
  const glint = pow(max(dot(n, normalize(vec3(sun - way))), 0), 38) * shine
  return vec4(base * (day * 1.1 + 0.07) + vec3(1, 0.92, 0.8) * glint, 1)
}

const craft = shapes(
  { count: 4, instances: 8, cover: 0.032, draw: 'strip', blend: 'over' },
  (j, i) => {
    const k = layout()
    const m = size.x - k.z
    const h = vec3(rnd(i, 91), rnd(i, 92), rnd(i, 93))
    // A satellite, a panel, a stage, a panel, then the same again.
    const turnOf = mod(i, 4)
    const kind = turnOf < 0.5 ? 0 : turnOf > 1.5 && turnOf < 2.5 ? 1 : 2
    const wide = kind < 0.5 ? 1.72 : kind < 1.5 ? 1.25 : 0.76
    const r = scale() * (kind < 0.5 ? 25 : kind < 1.5 ? 27 : 19) * (i > 3 ? 0.72 : 1)
    const right = mod(i + floor(i / 4), 2) < 0.5 ? 1 : 0
    // Slow orbits: down one margin, back up the next time round.
    const y = 1.14 - 1.28 * fract(h.x * 0.5 + i * 0.29 + 0.42 + time * (0.005 + 0.004 * h.y))
    const x = mix(k.x + within(m, 0.14 + 0.66 * h.z, r * wide), size.x - within(m, 0.16 + 0.68 * h.z, r * wide), right)
    const at = skirt(drag(vec2(x + sin(time * 0.017 + i * 2) * min(18, m * 0.08), y * size.y)), r * wide)
    const from = 0.6 + 0.045 * i
    const shown = smoothstep(from, from + 0.04, levelAt(at))
    const q = vec2(corner(j) * wide)
    return {
      at: clip(vec2(at + q * r)),
      a: vec4(q, kind, 0.27 * px / r),
      b: vec4(time * (0.11 + 0.1 * h.y) + h.x * 6, time * (0.07 + 0.06 * h.z) + h.y * 6 + 0.4, i, shown * mix(calmIn(k, at.x), 1, 0.3)),
      hide: shown < 0.01,
    }
  },
  s => {
    const a = vec4(cos(s.b.x), sin(s.b.x), cos(s.b.y), sin(s.b.y))
    const e = s.a.w
    let c = vec4(0)
    for (let i = 0; i < 3; i++) {
      c = vec4(c + wreck(vec2(s.a.xy + vec2(i - 1, mod(i * 2, 3) - 1) * e), s.a.z, a, s.b.z))
    }
    c = vec4(c / 3)
    return vec4(film(c.rgb) * s.b.w, c.a * min(s.b.w * 3, 1))
  },
)

// ---- easter eggs, in pixels ------------------------------------------------------------------------------

// Twenty rows each of an astronaut, a saucer, a teapot and a baseball: two
// numbers a row, ten pixels a number, three bits a pixel.
const sprites = table(
  [
    0, 0, 153354240, 1, 306741248, 2359306, 459870208, 21528658, 613486592, 21528660,
    632431104, 19468964, 615916032, 2691748, 613556736, 336548, 613486592, 336468, 306778112, 42058,
    460165632, 38025, 316220480, 38034, 379131016, 81, 306779272, 594, 325653640, 82,
    306741824, 10, 289964032, 10, 289964032, 10, 290000896, 82, 19173376, 585,
    0, 0, 0, 0, 153092096, 73, 612630528, 804, 632324096, 6436,
    615911424, 51492, 613814272, 51492, 613552128, 51492, 153391616, 299593, 306783296, 2696338,
    460174472, 21608155, 913270417, 175750555, 913270481, 192527771, 460175048, 23967451, 1073741376, 4194303,
    1073517056, 303103, 153354240, 585, 0, 0, 0, 0, 0, 0,
    0, 0, 134217728, 1, 553648128, 12, 553648128, 12, 150994944, 9,
    304087040, 90, 306446336, 18875090, 613454336, 189012260, 306521152, 189301394, 313074824, 23630994,
    307565201, 23667862, 844436113, 2958516, 306778769, 2958486, 306788040, 374418, 306787904, 46810,
    440963584, 5851, 612630528, 804, 153092096, 73, 0, 0, 0, 0,
    0, 0, 153092096, 73, 306479104, 4754, 306778112, 42130, 306790912, 402578,
    306857024, 3032210, 306848832, 2966674, 307373192, 23677074, 307307656, 23668882, 307373192, 23677074,
    307307656, 23931026, 307373192, 23939218, 307307656, 23963794, 306857024, 3032210, 306849856, 3261586,
    306782720, 374418, 306810880, 46810, 459571200, 4827, 153092096, 73, 0, 0,
  ],
  'int',
)

const paintOf = (kind: number, c: number): vec3 => {
  if (c < 1.5) { return vec3(0.05, 0.035, 0.1) }
  if (c < 2.5) { return vec3(0.93, 0.91, 0.97) }
  if (c < 3.5) { return vec3(0.6, 0.55, 0.78) }
  if (c < 4.5) { return kind > 2.5 ? vec3(0.86, 0.16, 0.22) : kind > 0.5 && kind < 1.5 ? vec3(0.55, 0.4, 1) : vec3(1, 0.72, 0.24) }
  if (c < 5.5) { return kind > 0.5 && kind < 1.5 ? vec3(0.86, 0.8, 1) : vec3(1, 0.93, 0.66) }
  if (c < 6.5) { return kind > 0.5 && kind < 1.5 ? vec3(1, 0.78, 0.3) : vec3(0.48, 0.28, 0.85) }
  return vec3(0.3, 0.26, 0.45)
}

const eggs = shapes(
  { count: 4, cover: 0.003, draw: 'strip', blend: 'over' },
  j => {
    const k = layout()
    const m = size.x - k.z
    // One drifts by every three minutes or so; the first comes soon.
    const beat = time / 170 + 0.88
    const n = floor(beat)
    const t = fract(beat) / 0.24
    const kind = mod(n * 3 + 1, 4)
    const right = mod(n, 2)
    const x = mix(k.x + within(m, 0.3 + 0.4 * rnd(n, 97), 40 * scale()), size.x - within(m, 0.3 + 0.4 * rnd(n, 98), 40 * scale()), right)
    const at = skirt(vec2(x + sin(t * 5 + n) * min(24, m * 0.1), size.y * mix(-0.08, 1.1, t)), 34)
    const lean = kind > 2.5 ? time * 0.5 : kind > 0.5 && kind < 1.5 ? 0.12 * sin(time * 1.1) : 0.3 * sin(time * 0.21 + n)
    const c = corner(j)
    return {
      at: clip(vec2(at + spin(c, lean) * (25 * scale()))),
      a: vec4(c * 10 + 10, kind, 0),
      hide: t > 1 || n < 0.5,
    }
  },
  s => {
    const x = min(floor(s.a.x), 19)
    const y = min(19 - floor(s.a.y), 19)
    const word = sprites.at(s.a.z * 40 + max(y, 0) * 2 + step(10, x))
    const c = signed((word >> int(mod(max(x, 0), 10) * 3)) & 7)
    if (c < 0.5) {
      return vec4(0)
    }
    // The saucer's lights take turns.
    const blink = s.a.z > 0.5 && s.a.z < 1.5 && c > 5.5 && c < 6.5 ? 0.6 + 0.4 * sin(time * 2.2 - floor(x / 4) * 1.6) : 1
    return vec4(paintOf(s.a.z, c) * (0.92 * blink), 1)
  },
)

export default shader({
  fps: 30,
  passes: [
    grain, deep, nebula, island, remnant, orbit, swirl, skins, state,
    sky, lens, stars, small, galaxy, supernova, gargantua, comet, ringed, near, belt, rocks, craft, eggs,
  ],
})
