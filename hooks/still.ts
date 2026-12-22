// The scene as one still picture: what shows on a phone, under Reduce Motion, and
// wherever the moving sky can't play. All of it is plain vector art.

// The sky's colors, sampled 32 across and 22 down: first bare, then with its
// nebula. Six hex digits each.
const ACROSS = 32
const DOWN = 22
const BARE = '0605090605090605090605090605090605090605090605090705090605090504070403050303050303050403050404060605070806080a08090b090a0d0a0a0f0b0c140e0d1b130e1f150d1f150d2a1c11402b1a5439225a3d24513620462f1d0605090605090605090605090605090605090605090705090705090605090504070403050303050303050403050504060605070907090c090b0f0b0c100b0b110c0b170f0d1d130d1e140c1f140d2f20134c331e50331e3b2114492f1c452e1c0605090605090605090605090605090605090705090705090705090605090504080403060303050403050403050504070706080b080b0f0b0d140e0f140e0d120c0a140d091a100a1e130c261a10352415533921442717361c113a2114462c1a06050906050906050906050907050907050907050907050907060a06050905040804030604030504040605040606050809070a0d0a0d110d0f150f0f150d0c100a080e0907140c081e130c22170e3523154d321d4224154627164d2f1b4b311d06050906050906050906050907050907050907050a07050a07050a06050906050805040605040605050706050808060a0c0a0d100c0f120d0f130d0d120b0a0f0907100a07110a071b100a21150d342314472d1a4c2f1b4227173c2415442d1b07050907050907050907050907050907050a07050a07050a07060a07060a06050906050806050707060909070b0b090e0f0c10100c0f0d090a0c08080f09080e0807110a081009071c110b1e130c2c1c11432b194b2f1c4329193a231639251807050907050907050907050907060a07060a07060a07060a08070b09070d08070b07060907060909070b0b090d0e0b110e0b100b0709090709090708130d0e130c0a0b06060f0906160d08110a071f130c3b26175237214b321e3e291a34231707050a07050a07060a07060a07060a07060b07060b08070c0a080f0b0a120a080f08070a0806090a080c0d0b100d0a0f0805070a080a0b090c0b080a0c090a0905060b07061b110c150c081109071d110b3a24154f352047301e3927192d1f1707060a07060a07060a07060b07060b08070b09070c09080d0c0a120e0c170d0b120b090e09070a0b090d0c0a0e0c090d0a080b100d130c0a0e070507070506110c0d0e0909140e0b140c09160e0924170e3e2919462f1d402b1b352419271b1707060a07060b07060b08060b08070c09070c09080d0b090e0f0c14120f1b120f180d0a100a080c0d0a100c0a100b090d0f0c130e0c1309080c08070a0b080b0e0a0c0e0a0a120d0c140e0c160f0c1e150f2a1d1630211a31211a2b1e191e151607060b08060b08070c08070c09080d09080d0a080e0c0a10120e1819142216111d0e0b110a070a0b090d0a090e0b090f100d160c0a1008070a0806090706080b080a0d0a0b120d0e110d0d100c0c140e0e1b13141e16171e16181b1416140f1408070c08070d08070c09080e0a080e0b090f0c0a10100d15191421211a2d1c16250e0b100b090d0d0b100c0a0f0a080e0b090f09070c0706090605070605070807090c090c0d0a0c0c090b0b090a0d0a0d130e12161115161015130f14110d130a080f09080e09070d0a090f0c0a120f0c150e0c14110d162019292a2138251d31151019110d150c090d0b090f09080d07060906050705040605040706050809070b0a080c0a080b09070a09070a0b080b0e0b10110d13110d13100c120f0c110b09110a09110a09100c0a12100d1616121e120f19100c161612201f1a3019152715101c110e160d0a0f0a080d08070b07060906050805040706050806050908070b09070b08060908060908060909070a0b090e0d0b100d0a100c0a100b090f0c0b140d0b150c0a130d0b15100d171b162514101a0f0b13130f1c1d182d1e192d120f1b0f0c130c0a0f0c0a100a080d09080d07060a05040706050807060907060a07060906050806050806050807060909070c0b090e0b090e0a080e0a080d0f0d180e0c180e0c170e0c17110e1c191423100c130e0a101b14222e243b292033191420100c130d0a1109080d08070b07060a07060b06050806050806060906050805050705040705040705040606050807060a09080d09080d09070d09070c130f1d100d180f0d180e0b140f0d18120e1a0e0a100d090d21172341314835293b201823130f170b090f08070b08070b06050907060a07060a06050905050805040705040604040604040604030605040707060908070b08070c08070c08070b130f1a100c140e0a110d0a110d0a11110d17120d170f0a101f17252e233a211a2c14101a0f0c1309080d08070b07060a06050806050806050805040705040604040604030504030504030504030504040606050907060a07060b07060b07060b120d15130e19120d17110d170b080c140f1b1b152917111f1a13221c172a120f1c0c0a110a080d06050806050906050905050805040705040704040604030604030504030503030504030503030504040606050807060a07060a07060a07060a130c131e15221913211c15281a14261b15291e182f19132218122114101d0e0c150a080d08070a07060906050805040705040704040604030604030504030503030503030503030503030503030504030605050806050a07060a07060a07060a1b1119251a291b1322241c361f182f1b162b1b162a16111d130f1b0e0c150a091007060a05050805040705040604040604040604030504030503030503030503030503030503030503030503030504030605040806050a07050a07050a07050a1f1521120b10120c1220182d1b152617111e171221151120110e190c0a1209070d05050804040604040604030504030504030503030503030503030503030503030403030403030403030503030504030505040806050907050a07050a07050a'
const NEBULA = '0a050d0b071505040810081d140b29130a230f08190a050b0705090604070504070403050303050303050403050404060605070806080a080a0b090a0d0a0b0f0b0e150f121e151c251823251925302029442e2c593c355f403b53382b472f201f0c200f071005030503020307040911091d11091c0f07110a050a06050805040704030503030503030504030505040606050709070a0d0a0c0f0b0c100b0b110c0c18101220151821151722161733221f4f352955362c452738513437482f1e3d13381d0919080306030203050306170a1f1508170f060f0a050a0705090604080403060303050403050403060504070706080b090b0f0b0e140e0f140e0d130c0b160e121e131a211519291b1938251d573b274b2b224223344528374b2f221a07100b03050602040502040603050803070f050c0e050c1108140d071208050a04040604030504040605040706050809070a0d0a0d110d0f150f0f150e0d120b0d120b12180e1622151727192039261f53352447271e512d3457343352352114050a0d03070903060602050603050703060f050c0c050a170919180b230b060e05040705040605050706050808060a0c0a0d100c10120d11130d0f140c0f130b12160d18170d1a22141e2517163b26285133335634344f2e354829264d31201204080e04080903050802050703050904081e0a1b270d291e0c231c0d2a0e081306050806050707060909070b0b090e0f0c10100c0f0d090c0e090c120a0f140b13180e19160d182816252c18263620225233385e393f52312b4b2b224a2e1e0f03070a03050802050602050e060e220c242b0f2d381442240f2d110a1c0d081308060a07060909070b0b090d0e0b110f0b100b08090a070a0b070b170f151a0f17130b15160c162212211f10202d181f5430377f495e85486b5d363a54331e0d03070d040a0a040a070408220e2e3b174c3915432b1132130a180c09110e0a1309070b0806090a080c0e0b100d0a0f0805070b080b0c090d0d090d110b11110a12130b1522151c1b0e171e0d1a381a2869364b874e6386476c6a39475733241e0b260b050e0a050e0e07142b13432a123e371542230d250b0810130d1b110c170b090e09070a0b090d0c0a0e0c090d0a080b100d130e0a100d080d0f0911180f16170d151b10180f080a10080a30191d633a2b8d54328a55347543427241352d134311081b10092012091b16091c150a1c261031170d230f0b16140f1d140f1b0d0a100a080c0d0a100c0a100b090d0f0c130f0c130b090d0f0a0f160e171a101a120b0f190f110805040e070630180f753e1f964d25a26033a96b3faa6a4f210e33190e36160c2e0d071608050b0e0817160e2c120d250f0b1517122116111e0e0b120a070a0b090d0a090e0b090f110d160d0a100b080c110a10180e181c0f190b06072111100f0807180a074720127f4728b77039c5864acc915db37157412074341d732818661e134d100a23130c27150f31130e23191325211a301d16270e0b100b090d0d0b100c0a0f0a080e0b090f0a080c0c080d120a101c0f19170b1310080a321817200d0a461e12824425b97740d8a45ed89f56d19757c284555229913a21822d1b70281a67170f321d14421811351510272119312c223e251d3215101a110d150c090d0b090f09080d07060a0805080b070b120a101e0f18180b110b05071c0c0c30130d471e11884522c37e42c27337c3763ed19453c98d554324832d1c6e23165a281962231854241a4d1d143c150f2819132b211b361a152815101c110e160d0a0f0a080e08070b0706090706080a070a110a0f1a0d1414090c15090b1e0c0c1909081607055f2c16b36a34a04a23903d209d5029b06b3e371c622c174b2b164c27164c2518562a1e551c1437120d201611251e19321f192e120f1c0f0c130d0a0f0c0a100a080d0a080d09070b0705080b070911090b140a0b160a0a220e0e250e0c15070631120a672713531d10451c11431a1484422934194d3517402c153821143f231854251b4b18112f130c1f1e162c2f2540292035191420100c130d0a1109080d08070b07060a08060a0605080806080c070a100909150a0915090a220d0c0e05041609062d0f09200d091e100a27140c471b132a163a1a10231c12311a102e1811331a1334160f2c160e2e261a3643324d36293d201823130f170b090f08070b08070b0706090706090706090705080705090a060a0d07080f07091207070a04040e06051d0b081d0d081c1009160c08220d0a231329180e1d150c1c160e2b1810331a12361f14401b11392419362f2441221b2f14101b0f0c1309080d08070b07060a0605080605080705080605080504070604070905070904050a04040703030a0404150908220d091608061107061407081d0f1f170f1c130e1918112f160e3024184b281d5222173c2016341e183213101f0c0a110a080d0605080605090605090505080504070504070504060303040403040503040603040503030502030703040e0606190808200a08260c0a19080b140d141e15221a1324241a402c1e5d2c1e5b2a1d512719412216361611250f0c180a080e08070a0706090605080504070504070404060504060403050303040302040302030302030402040403050603070d070a170a0f37181b6c36373b19231b111a251a291d15292e21532e215d281c51271b4b2215381b1129110d1c0b091207060b05050805040705040704040604040604030504030504030503030404030604020504030504030505030606040709060a10090f32192e43202c3217281f1522130c131b0f2324193e261a49241848281a491d1434130e1e0f0b170a080f06050804040604040604030504030504030504030503030404030403030404030504030605030605030705040806040a0704090a060f221231371b35221025'

// Twenty rows of the astronaut, a digit a pixel: which paint, 0 for none.
const ASTRONAUT = '0000000000000000000000000011111000000000000001222221000011000000122333221001221000001244444210012210000124455444211221100001245544442112210000012444444421221000000012444442112210000000122222211221000000011333331122110000001222662222221100000122126462121000000001221222222211000000012212233222100000000011012222210000000000000122122100000000000001221221000000000000122212221000000000001111101111000000'
const PAINTS = ['', '#0d091a', '#ede8f7', '#998cc7', '#ffb83d', '#ffeda8', '#7a47d9', '#4d4273']

type Spot = readonly [x: number, y: number, size: number]

type Frame = {
  w: number
  h: number
  hole: Spot
  giant: Spot
  moon: Spot
  rust: Spot
  world: Spot
  galaxy: Spot
  nova: Spot
  belt: Spot
  rocks: readonly Spot[]
  craft: readonly Spot[]
  astronaut: Spot
  // Where the words sit, kept dark: from, to, how dark.
  words: Spot
}

const WIDE: Frame = {
  w: 1512,
  h: 945,
  hole: [1384, 302, 1],
  giant: [384, 671, 1],
  moon: [483, 534, 1],
  rust: [1323, 80, 1],
  world: [1558, 1097, 330],
  galaxy: [398, 198, 1],
  nova: [355, 408, 1],
  belt: [756, 501, 1],
  rocks: [[1412, 585, 34], [452, 112, 26], [318, 838, 15], [1452, 92, 30], [466, 398, 20], [1338, 498, 17], [330, 560, 13], [1398, 806, 21], [430, 905, 12], [1476, 446, 15], [306, 118, 14], [1330, 690, 12]],
  craft: [[1352, 778, 24], [430, 322, 21], [1444, 662, 20], [330, 742, 15]],
  astronaut: [1328, 610, 46],
  words: [500, 1290, 0.62],
}

const TALL: Frame = {
  w: 430,
  h: 932,
  hole: [338, 172, 0.64],
  giant: [86, 668, 0.86],
  moon: [196, 560, 0.8],
  rust: [262, 66, 0.9],
  world: [420, 1106, 268],
  galaxy: [92, 150, 0.68],
  nova: [92, 402, 0.8],
  belt: [215, 500, 0.5],
  rocks: [[372, 430, 25], [44, 262, 18], [54, 812, 12], [398, 58, 20], [176, 300, 13], [310, 520, 12], [36, 540, 10], [330, 742, 15], [140, 850, 9], [398, 330, 11], [150, 62, 11], [276, 640, 10]],
  craft: [[262, 768, 19], [168, 226, 16], [390, 604, 15], [40, 900, 11]],
  astronaut: [330, 610, 40],
  words: [30, 400, 0.4],
}

const round = (x: number): number => Math.round(x * 10) / 10
const fade = (from: number, to: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)))

  return t * t * (3 - 2 * t)
}

const dice = (seed: number): (() => number) => {
  let n = seed

  return () => {
    n = (n * 16807) % 2147483647

    return n / 2147483647
  }
}

const part = (at: number, k: number): number => {
  const a = parseInt(BARE.slice(at, at + 2), 16)
  const b = parseInt(NEBULA.slice(at, at + 2), 16)

  return Math.round(a + (b - a) * k)
}

const hex = (n: number): string => (n < 16 ? '0' : '') + n.toString(16)

// The sky: a row of colors to each band, blurred together and torn into cloud.
const sky = (f: Frame, k: number): string => {
  const tall = f.h / DOWN
  let defs = ''
  let bands = ''

  for (let y = 0; y < DOWN; y++) {
    let stops = ''
    let last = ''

    for (let x = 0; x < ACROSS; x++) {
      const at = (y * ACROSS + x) * 6
      const color = `#${hex(part(at, k))}${hex(part(at + 2, k))}${hex(part(at + 4, k))}`

      if (color !== last || x === ACROSS - 1) {
        stops += `<stop offset="${Math.round(((x + 0.5) / ACROSS) * 1000) / 1000}" stop-color="${color}"/>`
      }
      last = color
    }
    defs += `<linearGradient id="s${y}">${stops}</linearGradient>`
    bands += `<rect x="-60" y="${round(y * tall - (y === 0 ? 60 : 0.5))}" width="${f.w + 120}" height="${round(tall + (y === 0 || y === DOWN - 1 ? 60 : 1))}" fill="url(#s${y})"/>`
  }

  return `<defs>${defs}</defs><g filter="url(#cloud)">${bands}</g>`
}

const stars = (f: Frame): string => {
  const roll = dice(77)
  const sets = [
    { many: 330, wide: 1, color: '#cfd2ff', dim: 0.55 },
    { many: 110, wide: 1.5, color: '#ffe9d2', dim: 0.8 },
    { many: 26, wide: 2.3, color: '#ffffff', dim: 0.95 },
  ]
  let out = ''

  for (const set of sets) {
    let d = ''

    for (let i = 0; i < set.many; i++) {
      d += `M${round(roll() * f.w)} ${round(roll() * f.h)}h0`
    }
    out += `<path d="${d}" stroke="${set.color}" stroke-width="${set.wide}" stroke-linecap="round" opacity="${set.dim}"/>`
  }

  for (let i = 0; i < 6; i++) {
    const x = round((0.07 + 0.17 * i + roll() * 0.08) * f.w)
    const y = round((0.06 + roll() * 0.86) * f.h)
    const s = round(5 + roll() * 8)
    out += `<g transform="translate(${x} ${y})"><circle r="${s}" fill="url(#gleam)" opacity=".7"/><path d="M0-${s}L.6-.6L${s} 0L.6 .6L0 ${s}L-.6 .6L-${s} 0L-.6-.6Z" fill="#fff3df" opacity=".85"/></g>`
  }

  return out
}

// The ring of the black hole as many fine circles, bright and pale close in.
const threads = (from: number, to: number, many: number, seed: number): string => {
  const roll = dice(seed)
  let out = ''

  for (let i = 0; i < many; i++) {
    const t = i / (many - 1)
    const r = from + (to - from) * t
    const color = t < 0.25 ? '#ffe3a6' : t < 0.55 ? '#f6b54c' : t < 0.8 ? '#d97f2e' : '#9a4a2c'
    out += `<circle r="${round(r * 10) / 10}" stroke="${color}" stroke-width="${round((0.05 + roll() * 0.16) * 100) / 100}" opacity="${round((0.25 + roll() * 0.65) * (1 - t * 0.55) * 10) / 10}"/>`
  }

  return out
}

const blackHole = (at: Spot, used: number): string => {
  const r = round((1.5 + 23 * Math.pow(used, 1.35)) * at[2] * 10) / 10

  if (used < 0.015) {
    return ''
  }

  return `<g transform="translate(${at[0]} ${at[1]}) scale(${r}) rotate(-15)" fill="none">
<ellipse rx="15" ry="9.5" fill="url(#glare)"/>
<g filter="url(#silk)"><ellipse cx="-.6" cy=".3" rx="12.8" ry="2.5" fill="url(#sheet)"/><ellipse cx="-3.4" cy=".5" rx="6.4" ry="1.5" fill="url(#hot)"/></g>
<g transform="translate(0 -.8) scale(1.16 .86)"><circle r="6.6" fill="url(#halo)"/>${threads(2.75, 5.9, 34, 5)}</g><ellipse cx="-3.7" cy=".1" rx="2.6" ry="1.5" fill="url(#hot)" opacity=".8"/>
<circle r="2.6" fill="#040208"/>
<circle r="2.64" stroke="#ffb95e" stroke-width=".3" opacity=".35"/><circle r="2.63" stroke="#ffefcf" stroke-width=".08"/>
<g filter="url(#silk)"><path d="M-9.5 .75C-6 .2 -4 .12 0 .1S6 .02 9.8 .1C7 .66 4 .98 0 1.08S-6.4 1.3 -9.5 .75Z" fill="url(#plate)"/>
<path d="M-7.6 .8C-4 .5 0 .5 6 .34M-8.6 .66C-5 .3 0 .3 7 .2M-5 .98C-2 .8 2 .82 6 .5" stroke="#4a1c06" stroke-width=".07" opacity=".75"/>
<path d="M-8 .72C-5 .36 0 .38 6 .26M-6 .9C-3 .66 1 .66 6 .42" stroke="#fff4d6" stroke-width=".07" opacity=".9"/></g></g>`
}

// Half of a ring: the far side with 1, the near side with 0.
const arc = (r: number, wide: number, color: string, dim: number, far: 0 | 1): string =>
  `<path d="M${far === 1 ? -r : r} 0A${r} ${r} 0 0 1 ${far === 1 ? r : -r} 0" stroke="${color}" stroke-width="${wide}" opacity="${dim}"/>`

const ringHalf = (far: 0 | 1): string =>
  `<g transform="scale(1 .3)" fill="none">${arc(1.38, 0.27, '#7d6a66', 0.45, far)}${arc(1.63, 0.2, '#d8c6b2', 0.92, far)}${arc(1.84, 0.2, '#e9d9c4', 0.96, far)}${arc(1.73, 0.025, '#8f7c70', 0.8, far)}${arc(2.1, 0.15, '#cdbcae', 0.85, far)}${arc(2.23, 0.07, '#bfae a2'.replace(' ', ''), 0.7, far)}${arc(2.35, 0.014, '#d8c9ba', 0.6, far)}</g>`

const giant = (at: Spot, fill: number): string => {
  const r = round((27 + 31 * fade(0, 0.6, fill)) * at[2])

  return `<g transform="translate(${at[0]} ${at[1]}) rotate(23) scale(${r})">${ringHalf(1)}
<path d="M.62 -.34L2.08 -.24L2.26 .02L.9 .1Z" fill="#07050f" opacity=".86"/>
<g clip-path="url(#ball)"><g filter="url(#storm)"><rect x="-1.2" y="-1.2" width="2.4" height="2.4" fill="url(#bands)"/></g>
<path d="M-1 .16Q0 .5 1 .16V.3Q0 .66 -1 .3Z" fill="#2a1c26" opacity=".5"/><circle r="1.01" fill="url(#night)" transform="rotate(-23)"/></g>${ringHalf(0)}</g>`
}

const ball = (at: Spot, r: number, paint: string, seed: string): string =>
  `<g transform="translate(${at[0]} ${at[1]}) scale(${round((r * at[2])) / 100})"><circle r="100" fill="${paint}" filter="url(#${seed})"/><circle r="101" fill="url(#night)"/></g>`

const world = (at: Spot, fill: number): string => {
  const [x, y, r] = at
  const low = round((1 - fade(0.2, 0.42, fill)) * r * 0.74)
  const roll = dice(41)
  let lights = ''

  for (let i = 0; i < 90; i++) {
    const town = i % 6
    const a = -2.28 + town * 0.13
    const out = r * (0.6 + 0.09 * ((town * 7) % 4))
    lights += `M${round(Math.cos(a) * out + (roll() - 0.5) * r * 0.1)} ${round(Math.sin(a) * out + (roll() - 0.5) * r * 0.08)}h0`
  }

  return `<g transform="translate(${x} ${y + low})"><circle r="${round(r * 1.035)}" fill="url(#air)"/><circle r="${r}" fill="url(#sea)"/>
<g clip-path="url(#globe)"><circle r="${r}" fill="#8f7fc4" filter="url(#weather)" opacity=".9"/><circle r="${r}" fill="url(#dusk)"/></g>
<path d="${lights}" stroke="#ffc265" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>
<circle r="${r}" fill="none" stroke="url(#rim)" stroke-width="5" filter="url(#soft)"/><circle r="${r}" fill="none" stroke="url(#rim)" stroke-width="1.6"/></g>`
}

const galaxy = (at: Spot, lit: number): string => {
  let arms = ''
  let specks = ''

  for (let arm = 0; arm < 2; arm++) {
    let d = ''

    for (let i = 0; i <= 26; i++) {
      const a = i * 0.27
      const r = 17 * Math.exp(a * 0.27)
      d += `${i === 0 ? 'M' : 'L'}${round(Math.cos(-a + arm * 3.1416) * r)} ${round(Math.sin(-a + arm * 3.1416) * r)}`
    }
    arms += `<path d="${d}" stroke="#6f63e6" stroke-width="40" opacity=".22"/><path d="${d}" stroke="#a79bff" stroke-width="20" opacity=".34"/><path d="${d}" stroke="#ece0ff" stroke-width="7" opacity=".5"/>`
    specks += `<path d="${d}" stroke="#fff" stroke-width="2" stroke-dasharray=".5 7 .5 16 1 5 .5 23" stroke-linecap="round" opacity=".55"/>`
  }

  return `<g transform="translate(${at[0]} ${at[1]}) rotate(-28) scale(${at[2]} ${round(at[2] * 0.42 * 100) / 100})" opacity="${round(lit * 10) / 10}"><circle r="150" fill="url(#haze)"/><g filter="url(#swirl)" fill="none">${arms}</g><g filter="url(#ragged)" fill="none">${specks}</g><circle r="62" fill="url(#core)"/></g>`
}

const nova = (at: Spot, lit: number): string =>
  `<g transform="translate(${at[0]} ${at[1]}) scale(${at[2]})" opacity="${round(lit * 10) / 10}"><circle r="74" fill="url(#gleam)" opacity=".22"/><g filter="url(#torn)"><circle r="46" fill="url(#shell)"/></g><g filter="url(#ragged)" fill="none"><circle r="50" stroke="#9b7dff" stroke-width="1.6" stroke-dasharray="66 18 40 34 90 26" opacity=".75"/></g><circle r="9" fill="url(#gleam)"/></g>`

const rock = (x: number, y: number, r: number, seed: number): string => {
  const roll = dice(seed * 7919 + 13)
  const many = 11
  const xs: number[] = []
  const ys: number[] = []

  for (let i = 0; i < many; i++) {
    const a = (i / many) * 6.2832
    const out = 72 + roll() * 34
    xs.push(Math.cos(a) * out)
    ys.push(Math.sin(a) * out * 0.84)
  }
  let d = `M${round((xs[0]! + xs[many - 1]!) / 2)} ${round((ys[0]! + ys[many - 1]!) / 2)}`

  for (let i = 0; i < many; i++) {
    const next = (i + 1) % many
    d += `Q${round(xs[i]!)} ${round(ys[i]!)} ${round((xs[i]! + xs[next]!) / 2)} ${round((ys[i]! + ys[next]!) / 2)}`
  }

  return `<g transform="translate(${x} ${y}) scale(${round(r) / 100})"><path d="${d}Z" fill="url(#stone)" filter="url(#rough)"/></g>`
}

const belt = (f: Frame, many: number): string => {
  const roll = dice(9)
  const tilt = -0.2
  const sizes = ['', '', '']

  for (let i = 0; i < many; i++) {
    const a = 0.2 + roll() * 2.75
    const lane = 1 + (roll() + roll() - 1) * 0.12
    const x = Math.cos(a) * f.w * 0.68 * lane
    const y = Math.sin(a) * f.h * 0.15 * lane + (roll() - 0.5) * 26 * f.belt[2]
    const px = f.belt[0] + x * Math.cos(tilt) - y * Math.sin(tilt)
    const py = f.belt[1] + x * Math.sin(tilt) + y * Math.cos(tilt)

    if (px > -9 && px < f.w + 9) {
      const kind = roll()
      sizes[kind < 0.6 ? 0 : kind < 0.9 ? 1 : 2] += `M${round(px)} ${round(py)}h.1`
    }
  }

  return [2, 3.8, 6.8]
    .map((wide, i) => `<path d="${sizes[i]}" stroke="#16101a" stroke-width="${round(wide * 1.1)}"/><path d="${sizes[i]}" stroke="${['#7d6f72', '#94857f', '#a89a90'][i]}" stroke-width="${round(wide * 0.8)}" transform="translate(-${round(wide * 0.12)} -${round(wide * 0.12)})"/>`)
    .join('')
}

const satellite = (x: number, y: number, r: number, turned: number): string =>
  `<g transform="translate(${x} ${y}) rotate(${turned}) scale(${round(r) / 25})"><path d="M-10 0H10" stroke="#8d8798"/><g fill="#2b2370" stroke="#8078b8" stroke-width=".5"><path d="M-41 -6H-11V6H-41ZM11 -6H41V6H11ZM-41 0H-11M11 0H41M-36 -6V6M-31 -6V6M-26 -6V6M-21 -6V6M-16 -6V6M16 -6V6M21 -6V6M26 -6V6M31 -6V6M36 -6V6"/></g><rect x="-6.5" y="-8.5" width="13" height="17" rx="1" fill="url(#foil)"/><ellipse cy="-11" rx="7" ry="2.6" fill="#dcd8e2"/><path d="M0 8V15" stroke="#8d8798" stroke-width=".8"/></g>`

const stage = (x: number, y: number, r: number, turned: number): string =>
  `<g transform="translate(${x} ${y}) rotate(${turned}) scale(${round(r) / 25})"><path d="M-4 18L-6 26H6L4 18Z" fill="#2a2228"/><rect x="-7.5" y="-19" width="15" height="38" rx="1.5" fill="url(#hull)"/><path d="M-7.5 -13H7.5M-7.5 5H7.5" stroke="#1d1822" stroke-width="2"/></g>`

const astronaut = (at: Spot): string => {
  const cell = at[2] / 20
  let out = ''

  for (let c = 1; c < PAINTS.length; c++) {
    let d = ''

    for (let y = 0; y < 20; y++) {
      let x = 0

      while (x < 20) {
        let end = x

        while (end < 20 && ASTRONAUT[y * 20 + end] === String(c)) {
          end++
        }

        if (end > x) {
          d += `M${x} ${y}h${end - x}v1H${x}z`
        }
        x = Math.max(end, x + 1)
      }
    }

    if (d !== '') {
      out += `<path d="${d}" fill="${PAINTS[c]}"/>`
    }
  }

  return `<g transform="translate(${at[0]} ${at[1]}) rotate(-9) scale(${round(cell * 10) / 10})" shape-rendering="crispEdges">${out}</g>`
}

const lit = (id: string, stops: string, rest = ''): string => `<radialGradient id="${id}"${rest}>${stops}</radialGradient>`
const stop = (at: number, color: string, dim = 1): string =>
  `<stop offset="${at}" stop-color="${color}"${dim === 1 ? '' : ` stop-opacity="${dim}"`}/>`

const kit = (f: Frame): string => {
  const r = f.world[2]

  return `<defs>
<filter id="cloud" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${round(f.w / 100)} ${round(f.h / 46)}" result="s"/><feTurbulence type="fractalNoise" baseFrequency="${f.w > f.h ? '.0052 .0064' : '.009 .0064'}" numOctaves="6" seed="11" result="n"/><feDisplacementMap in="s" in2="n" scale="190" xChannelSelector="R" yChannelSelector="G" result="d"/><feColorMatrix in="n" values="0 0 2.6 0 -.62 0 0 2.6 0 -.62 0 0 2.6 0 -.62 0 0 0 0 1" result="g"/><feComposite in="d" in2="g" operator="arithmetic" k1="1.15" k2=".34"/></filter>
<filter id="rough" x="-.1" y="-.1" width="1.2" height="1.2" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".021" numOctaves="4" seed="8" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="22" xChannelSelector="R" yChannelSelector="B" result="d"/><feColorMatrix in="n" values=".5 0 .5 0 0 .5 0 .5 0 0 .5 0 .5 0 0 0 0 0 0 1" result="h"/><feColorMatrix in="n" values="-.5 0 -.5 0 1 -.5 0 -.5 0 1 -.5 0 -.5 0 1 0 0 0 0 1" result="i"/><feOffset in="i" dx="3" dy="3" result="o"/><feComposite in="h" in2="o" operator="arithmetic" k2="2.6" k3="2.6" k4="-2.1" result="l"/><feComposite in="d" in2="l" operator="arithmetic" k1="2.3" k2=".06" result="m"/><feComposite in="m" in2="d" operator="in"/></filter>
<filter id="pitted" x="-.05" y="-.05" width="1.1" height="1.1" color-interpolation-filters="sRGB"><feTurbulence type="turbulence" baseFrequency=".022" numOctaves="4" seed="21" result="n"/><feColorMatrix in="n" values=".5 0 .5 0 0 .5 0 .5 0 0 .5 0 .5 0 0 0 0 0 0 1" result="h"/><feColorMatrix in="n" values="-.5 0 -.5 0 1 -.5 0 -.5 0 1 -.5 0 -.5 0 1 0 0 0 0 1" result="i"/><feOffset in="h" dx="3" dy="3" result="o"/><feComposite in="i" in2="o" operator="arithmetic" k2="2.2" k3="2.2" k4="-1.7" result="l"/><feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1="2.1" k2=".1" result="m"/><feComposite in="m" in2="SourceAlpha" operator="in"/></filter>
<filter id="storm" x="-.1" y="-.1" width="1.2" height="1.2"><feTurbulence type="fractalNoise" baseFrequency="1.4 5" numOctaves="4" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale=".22" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="weather" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".011 .019" numOctaves="6" seed="5" result="n"/><feColorMatrix in="n" values="0 0 0 0 .62 0 0 0 0 .54 0 0 0 0 .8 2.9 1.5 0 0 -2.1" result="c"/><feComposite in="c" in2="SourceAlpha" operator="in"/></filter>
<filter id="swirl" x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation="6" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="5" seed="2" result="n"/><feDisplacementMap in="b" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="torn" x="-.4" y="-.4" width="1.8" height="1.8" color-interpolation-filters="sRGB"><feTurbulence type="turbulence" baseFrequency=".05" numOctaves="5" seed="13" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="20" xChannelSelector="R" yChannelSelector="G" result="d"/><feColorMatrix in="n" values="0 -3 0 0 1.5 0 -3 0 0 1.5 0 -3 0 0 1.5 0 0 0 0 1" result="g"/><feComposite in="d" in2="g" operator="arithmetic" k1="1" k2=".3" result="m"/><feComposite in="m" in2="d" operator="in"/></filter>
<filter id="ragged" x="-.3" y="-.3" width="1.6" height="1.6"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" seed="6" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="22" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation=".5"/></filter>
<filter id="silk" x="-.1" y="-.3" width="1.2" height="1.6" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".22 1.5" numOctaves="4" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale=".9" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation=".05"/></filter>
<filter id="soft" x="-.1" y="-.1" width="1.2" height="1.2"><feGaussianBlur stdDeviation="4"/></filter>
<clipPath id="ball"><circle r="1"/></clipPath><clipPath id="globe"><circle r="${r}"/></clipPath>
${lit('gleam', stop(0, '#fff6e6') + stop(0.12, '#ffe6c0', 0.7) + stop(0.4, '#c79be0', 0.16) + stop(1, '#7b4fd0', 0))}
${lit('glare', stop(0, '#ff9b3d', 0.5) + stop(0.3, '#c9662f', 0.24) + stop(0.62, '#6d3a8c', 0.13) + stop(1, '#3a1d66', 0))}
${lit('halo', stop(0.38, '#ffdf9a', 0) + stop(0.4, '#ffe2a8', 0.95) + stop(0.56, '#e79a3c', 0.62) + stop(0.76, '#a4503a', 0.24) + stop(1, '#6a3480', 0))}
${lit('sheet', stop(0.1, '#ffd58a', 0.9) + stop(0.4, '#e8963c', 0.62) + stop(0.72, '#a4532a', 0.3) + stop(1, '#6b2f1c', 0))}
${lit('hot', stop(0, '#fff3d2', 0.95) + stop(0.45, '#ffcf7c', 0.6) + stop(1, '#e8963c', 0))}
${lit('haze', stop(0, '#ffe9c8', 0.55) + stop(0.35, '#a996ff', 0.3) + stop(1, '#5a3fc0', 0))}
${lit('core', stop(0, '#fffaf0') + stop(0.28, '#ffe3b0', 0.85) + stop(1, '#d79a7a', 0))}
${lit('shell', stop(0, '#cdbcff', 0.95) + stop(0.3, '#8d62e0', 0.75) + stop(0.55, '#d78aa8', 0.8) + stop(0.75, '#ffc08a', 0.95) + stop(0.92, '#e8733e', 0.8) + stop(1, '#a8323a', 0))}
${lit('night', stop(0, '#04020a', 0) + stop(0.6, '#04020a', 0) + stop(0.71, '#04020a', 0.3) + stop(0.8, '#04020a', 0.88) + stop(0.88, '#04020a', 0.97) + stop(1, '#04020a', 0.98), ' cx="-.145" cy=".1" r="1.15"')}
${lit('stone', stop(0.3, '#e2d6cd') + stop(0.55, '#b3a29a') + stop(0.7, '#6d5d5c') + stop(0.82, '#1f171d') + stop(1, '#0a070e'), ' cx="-.145" cy=".1" r="1.15"')}
${lit('air', stop(0.955, '#8d74ff', 0) + stop(0.968, '#8d74ff', 0.5) + stop(1, '#5a3fd6', 0), ' cx=".5" cy=".5" r=".5"')}
${lit('sea', stop(0, '#0a0718') + stop(0.72, '#120c2a') + stop(0.93, '#2f2568') + stop(1, '#7a67dc'))}
${lit('dusk', stop(0, '#05030c', 0) + stop(0.16, '#05030c', 0.1) + stop(0.36, '#05030c', 0.78) + stop(1, '#05030c', 0.92), ' cx=".2" cy=".06" r="1"')}
<linearGradient id="rim" x1="0" y1="0" x2=".9" y2=".62"><stop offset=".1" stop-color="#d9ceff"/><stop offset=".55" stop-color="#7c63ff" stop-opacity=".7"/><stop offset=".85" stop-color="#ff8f4a" stop-opacity="0"/></linearGradient>
<linearGradient id="plate"><stop offset="0" stop-color="#e08a35" stop-opacity="0"/><stop offset=".2" stop-color="#ffd896" stop-opacity=".8"/><stop offset=".36" stop-color="#fff2cf"/><stop offset=".55" stop-color="#eeb257" stop-opacity=".95"/><stop offset=".75" stop-color="#c27430" stop-opacity=".75"/><stop offset="1" stop-color="#7d3a1c" stop-opacity="0"/></linearGradient>
<linearGradient id="bands" x1="0" y1="0" x2="0" y2="1"><stop offset=".08" stop-color="#8d7aa8"/><stop offset=".22" stop-color="#a893bb"/><stop offset=".31" stop-color="#8a5f70"/><stop offset=".37" stop-color="#e6cfa4"/><stop offset=".42" stop-color="#9c6a72"/><stop offset=".48" stop-color="#94656f"/><stop offset=".52" stop-color="#efe0bd"/><stop offset=".62" stop-color="#f6efe2"/><stop offset=".68" stop-color="#d9bd92"/><stop offset=".76" stop-color="#efe3cc"/><stop offset=".84" stop-color="#b79a9c"/><stop offset=".94" stop-color="#8d78a6"/></linearGradient>
<linearGradient id="foil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe39a"/><stop offset=".45" stop-color="#d9932f"/><stop offset="1" stop-color="#4a2a10"/></linearGradient>
<linearGradient id="hull"><stop offset="0" stop-color="#f1edf2"/><stop offset=".5" stop-color="#a9a3ad"/><stop offset="1" stop-color="#2a2530"/></linearGradient>
<linearGradient id="quiet"><stop offset="0" stop-color="#040308" stop-opacity="0"/><stop offset=".2" stop-color="#040308" stop-opacity="1"/><stop offset=".78" stop-color="#040308" stop-opacity="1"/><stop offset="1" stop-color="#040308" stop-opacity="0"/></linearGradient>
</defs>`
}

/** The sky at this much of the context window and of the 5-hour limit, each 0 to 1. */
export const makeStill = (fill: number, hole: number, isTall: boolean): string => {
  const f = isTall ? TALL : WIDE
  const at = (n: number, from: readonly Spot[]): Spot => from[n] ?? [0, 0, 0]
  let near = ''

  f.rocks.forEach((spot, i) => {
    if (fill > 0.42 + (0.5 * (f.rocks.length - 1 - i)) / f.rocks.length) {
      near += rock(spot[0], spot[1], spot[2], i + 3)
    }
  })

  if (fill > 0.6) {
    near += satellite(at(0, f.craft)[0], at(0, f.craft)[1], at(0, f.craft)[2], -24)
  }

  if (fill > 0.68) {
    near += stage(at(1, f.craft)[0], at(1, f.craft)[1], at(1, f.craft)[2], 28)
  }

  if (fill > 0.76) {
    near += stage(at(2, f.craft)[0], at(2, f.craft)[1], at(2, f.craft)[2], -61)
  }

  if (fill > 0.84) {
    near += satellite(at(3, f.craft)[0], at(3, f.craft)[1], at(3, f.craft)[2], 38)
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f.w} ${f.h}" preserveAspectRatio="xMidYMid slice">${kit(f)}
<rect width="${f.w}" height="${f.h}" fill="#05040a"/>${sky(f, fade(0.3, 0.58, fill))}${stars(f)}
${fill > 0.4 ? galaxy(f.galaxy, fade(0.38, 0.54, fill)) : ''}${fill > 0.6 ? nova(f.nova, fade(0.58, 0.72, fill)) : ''}
${blackHole(f.hole, Math.min(1, hole))}
${fill > 0.4 ? `<g stroke-linecap="round" fill="none">${belt(f, Math.round((isTall ? 130 : 420) * fade(0.4, 0.8, fill)))}</g>` : ''}
<rect x="${f.words[0]}" width="${f.words[1] - f.words[0]}" height="${f.h}" fill="url(#quiet)" opacity="${f.words[2]}"/>
${giant(f.giant, fill)}${fill > 0.2 ? ball(f.moon, 9 + 10 * fade(0.2, 0.5, fill), '#98908f', 'pitted') + ball(f.rust, 6 + 6 * fade(0.25, 0.6, fill), '#b9793f', 'pitted') + world(f.world, fill) : ''}
${near}${fill > 0.5 ? astronaut(f.astronaut) : ''}</svg>`
}
