/**
 * NARANGA 3D showcase — real-time glass bottles (three.js).
 * Client only: import with `await import('~/lib/bottleScene')`.
 *
 *  - Studio "softbox" environment for photographic glass reflections
 *  - Handle jar (extruded, with a real handle opening), tall glass bottle,
 *    capsule bottle — modelled on the reference bottles
 *  - Oil with depth shading (deeper at the edges, glowing in the middle)
 *  - Flowing ribbons of oil that wrap the bottle + splashing oil drops
 *  - Soft contact shadow with a golden caustic glow
 */
import * as THREE from 'three'
import type { Oil, BottleShape } from '~/composables/useOils'

type V2 = THREE.Vector2
const v = (x: number, y: number) => new THREE.Vector2(x, y)

/* ---------- oil colours for 3D ---------- */
const OIL3D: Record<string, { body: string; deep: string; glow: string }> = {
  pure: { body: '#e3a01f', deep: '#6a3300', glow: '#ffc94d' },
  allpurpose: { body: '#d9861a', deep: '#5e2a00', glow: '#ffb347' },
  coconut: { body: '#e8aa2a', deep: '#744200', glow: '#ffd062' },
  virgin: { body: '#f0e2b2', deep: '#a88d48', glow: '#fff6d8' }
}

/* ---------- lathe profiles (radius, height) ---------- */
const PROFILES: Record<'tall' | 'capsule', V2[]> = {
  tall: [v(0, -1.3), v(0.36, -1.3), v(0.5, -1.22), v(0.55, -1.02), v(0.56, -0.62), v(0.53, -0.1), v(0.45, 0.4), v(0.33, 0.86), v(0.23, 1.16), v(0.18, 1.32), v(0.175, 1.5)],
  capsule: [v(0, -1.2), v(0.28, -1.18), v(0.41, -1.08), v(0.46, -0.86), v(0.465, 0.62), v(0.43, 0.88), v(0.32, 1.0), v(0.16, 1.04), v(0.155, 1.16)]
}
const smooth = (pts: V2[], n = 160) => new THREE.SplineCurve(pts).getPoints(n)
const rAt = (pts: V2[], y: number) => {
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i]
    if ((y >= a.y && y <= b.y) || (y <= a.y && y >= b.y)) return a.x + ((y - a.y) / (b.y - a.y || 1)) * (b.x - a.x)
  }
  return pts[pts.length - 1].x
}

/* ---------- canvas textures ---------- */
function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h
  draw(cv.getContext('2d')!)
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

const jarLabel = (oil: Oil) => canvasTex(1024, 704, c => {
  c.fillStyle = '#fbf8f1'; c.fillRect(0, 0, 1024, 704)
  c.fillStyle = oil.color; c.fillRect(0, 0, 1024, 40); c.fillRect(0, 664, 1024, 40)
  c.textAlign = 'center'; c.fillStyle = '#242424'
  c.font = '600 150px Inter, sans-serif'; c.fillText('naranga', 512, 280)
  c.fillStyle = oil.color; c.font = '500 54px Inter, sans-serif'
  c.fillText(oil.short.split('').join(' '), 512, 390)
  c.fillStyle = '#7a7a7a'; c.font = '400 34px Inter, sans-serif'; c.fillText('C O C O N U T   O I L', 512, 460)
  c.fillStyle = '#2b2b2b'; c.font = '300 46px Fraunces, serif'; c.fillText('Pressed with care · Kerala', 512, 580)
})

const tallPrint = (oil: Oil) => canvasTex(512, 1024, c => {
  c.fillStyle = 'rgba(25,25,25,.92)'; c.textAlign = 'center'
  c.font = '300 54px Inter, sans-serif'
  'NARANGA'.split('').forEach((ch, i) => c.fillText(ch, 256, 120 + i * 82))
  c.strokeStyle = oil.color; c.lineWidth = 6; c.beginPath()
  for (let x = 0; x <= 512; x += 4) c.lineTo(x, 760 + Math.sin(x / 26) * 12)
  c.stroke()
  c.font = '300 70px Fraunces, serif'
  c.fillText(oil.short.charAt(0) + oil.short.slice(1).toLowerCase(), 256, 870)
  c.font = '400 26px Inter, sans-serif'; c.fillText('C O C O N U T   O I L', 256, 920)
})

const capsulePrint = (oil: Oil) => canvasTex(512, 512, c => {
  c.textAlign = 'center'; c.strokeStyle = '#2b2b2b'; c.lineWidth = 7
  c.beginPath(); c.arc(256, 170, 46, 0, Math.PI * 2); c.stroke()
  c.fillStyle = oil.color; c.beginPath(); c.moveTo(276, 128)
  c.quadraticCurveTo(312, 80, 346, 104); c.quadraticCurveTo(322, 140, 276, 128); c.fill()
  c.fillStyle = '#3a3a3a'; c.font = '300 44px Inter, sans-serif'; c.fillText('n a r a n g a', 256, 300)
  c.fillStyle = oil.color; c.font = '500 26px Inter, sans-serif'; c.fillText('V I R G I N', 256, 350)
})

const ribTex = (color: string) => canvasTex(512, 64, c => {
  c.fillStyle = color; c.fillRect(0, 0, 512, 64)
  for (let x = 0; x < 512; x += 8) {
    c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x, 0, 3, 64)
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x + 4, 0, 2, 64)
  }
})
const diamondTex = () => canvasTex(512, 256, c => {
  c.fillStyle = '#f5f5f3'; c.fillRect(0, 0, 512, 256)
  c.strokeStyle = 'rgba(0,0,0,.09)'; c.lineWidth = 2.5
  for (let i = -256; i < 768; i += 18) {
    c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 256, 256); c.stroke()
    c.beginPath(); c.moveTo(i + 256, 0); c.lineTo(i, 256); c.stroke()
  }
})
const shadowTex = () => canvasTex(512, 256, c => {
  const g = c.createRadialGradient(256, 128, 0, 256, 128, 250)
  g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(0.45, 'rgba(0,0,0,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)')
  c.fillStyle = g; c.fillRect(0, 0, 512, 256)
})
const causticTex = () => canvasTex(512, 256, c => {
  const g = c.createRadialGradient(256, 128, 0, 256, 128, 220)
  g.addColorStop(0, 'rgba(255,205,90,.85)'); g.addColorStop(0.5, 'rgba(255,170,40,.25)'); g.addColorStop(1, 'rgba(255,170,40,0)')
  c.fillStyle = g; c.fillRect(0, 0, 512, 256)
})

/* ---------- studio environment (softboxes) ---------- */
function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const env = new THREE.Scene()
  const room = new THREE.Mesh(new THREE.BoxGeometry(30, 20, 30), new THREE.MeshBasicMaterial({ color: '#2b2a28', side: THREE.BackSide }))
  env.add(room)
  const box = (w: number, h: number, pos: [number, number, number], intensity: number, color = '#ffffff') => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide, toneMapped: false }))
    m.position.set(...pos); m.lookAt(0, 0, 0); env.add(m)
  }
  box(2.2, 14, [-7, 1, 4], 7)          // tall strip, left-front
  box(1.4, 14, [7.5, 1, 2], 5)         // tall strip, right
  box(10, 6, [0, 9, 0], 3)             // overhead
  box(12, 6, [0, 1, -12], 1.6, '#fff1d6') // warm back fill
  box(3, 3, [4, -4, 6], 1.5)           // low kicker
  const pm = new THREE.PMREMGenerator(renderer)
  const tex = pm.fromScene(env, 0.015).texture
  pm.dispose()
  return tex
}

/* ---------- materials ---------- */
const glassMat = () => new THREE.MeshPhysicalMaterial({
  color: 0xffffff, metalness: 0, roughness: 0.015, transmission: 1, thickness: 0.18, ior: 1.52,
  clearcoat: 1, clearcoatRoughness: 0.01, specularIntensity: 1, envMapIntensity: 1.8,
  transparent: true, side: THREE.DoubleSide, depthWrite: false
})
/** Reflections only (additive): perfect for thin glass over refractive oil. */
const reflectMat = (strength = 2.4) => new THREE.MeshPhysicalMaterial({
  color: 0x000000, roughness: 0.01, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.01,
  envMapIntensity: strength, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
})

interface FlowUniforms { uTime: { value: number }; uHead: { value: number }; uLen: { value: number }; uR: { value: number } }

/**
 * Oil: glossy, deeper/darker toward the silhouette, glowing in the centre —
 * reads like light passing through a body of oil. Optional flow uniforms turn
 * a tube into a moving ribbon of poured oil.
 */
function oilMaterial(id: string, flow?: FlowUniforms) {
  const c = OIL3D[id] ?? OIL3D.pure
  const virgin = id === 'virgin'
  const mat = new THREE.MeshPhysicalMaterial({
    color: c.body, emissive: c.glow, emissiveIntensity: virgin ? 0.12 : 0.16,
    roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.6,
    specularIntensity: 1, ior: 1.47
  })
  const deep = new THREE.Color(c.deep)
  mat.userData.deep = { value: deep }
  mat.onBeforeCompile = sh => {
    sh.uniforms.uDeep = mat.userData.deep
    let vs = sh.vertexShader, fs = sh.fragmentShader
    if (flow) {
      Object.assign(sh.uniforms, flow)
      vs = 'uniform float uTime; uniform float uHead; uniform float uLen; uniform float uR; varying float vW;\n' + vs.replace('#include <begin_vertex>', `#include <begin_vertex>
        float u = uv.x;
        float tail = smoothstep(uHead - uLen, uHead - uLen + uLen * 0.55, u);
        float head = 1.0 - smoothstep(uHead - 0.025, uHead, u);
        vW = tail * head;
        float blob = 1.0 + 0.55 * exp(-pow((u - (uHead - 0.045)) * 28.0, 2.0));
        transformed -= objectNormal * uR * (1.0 - clamp(vW * blob, 0.0, 1.6));
        transformed += objectNormal * sin(u * 70.0 - uTime * 9.0) * 0.006 * vW;`)
      fs = 'varying float vW;\n' + fs.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if (vW < 0.02) discard;')
    }
    fs = 'uniform vec3 uDeep;\n' + fs.replace('#include <opaque_fragment>', `
      float facing = clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
      outgoingLight = mix(uDeep * 0.7 + outgoingLight * 0.15, outgoingLight * 1.1, smoothstep(0.05, 0.75, facing));
      #include <opaque_fragment>`)
    sh.vertexShader = vs; sh.fragmentShader = fs
  }
  mat.customProgramCacheKey = () => (flow ? 'oil-flow' : 'oil')
  return mat
}

/* ---------- 1. handle jar (extruded silhouette with real handle opening) ---------- */
function jarShape() {
  const s = new THREE.Shape()
  s.moveTo(-0.6, -1.3)
  s.lineTo(0.52, -1.3)
  s.quadraticCurveTo(0.7, -1.3, 0.7, -1.12)
  s.lineTo(0.72, -0.2)
  s.bezierCurveTo(0.74, 0.3, 0.76, 0.7, 0.7, 0.92)
  s.bezierCurveTo(0.62, 1.1, 0.24, 1.12, 0.08, 1.2)
  s.lineTo(-0.32, 1.2)
  s.bezierCurveTo(-0.52, 1.12, -0.72, 1.0, -0.72, 0.7)
  s.bezierCurveTo(-0.72, 0.42, -0.6, 0.26, -0.6, 0.05)
  s.bezierCurveTo(-0.6, -0.2, -0.72, -0.35, -0.72, -0.6)
  s.lineTo(-0.72, -1.12)
  s.quadraticCurveTo(-0.72, -1.3, -0.6, -1.3)
  return s
}
const holePath = (cx: number, cy: number, w: number, h: number, r: number) => {
  const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2
  const p = new THREE.Path()
  p.moveTo(x0 + r, y0); p.lineTo(x1 - r, y0); p.quadraticCurveTo(x1, y0, x1, y0 + r)
  p.lineTo(x1, y1 - r); p.quadraticCurveTo(x1, y1, x1 - r, y1); p.lineTo(x0 + r, y1)
  p.quadraticCurveTo(x0, y1, x0, y1 - r); p.lineTo(x0, y0 + r); p.quadraticCurveTo(x0, y0, x0 + r, y0)
  return p
}

function buildJar(oil: Oil, root: THREE.Group) {
  const DEPTH = 0.62, BT = 0.26
  const shape = jarShape()
  shape.holes.push(holePath(0.34, 0.42, 0.28, 0.8, 0.1))
  const glassGeo = new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: true, bevelThickness: BT, bevelSize: 0.08, bevelOffset: -0.06, bevelSegments: 12, curveSegments: 64 })
  glassGeo.translate(0, 0, -DEPTH / 2)
  glassGeo.computeVertexNormals()
  const glass = new THREE.Mesh(glassGeo, glassMat()); glass.renderOrder = 3
  root.add(glass)

  // oil: the same silhouette, inset, filled to just under the shoulder
  const outline = shape.extractPoints(80).shape.filter(p => p.y < 0.98).map(p => v(p.x * 0.92, p.y * 0.965 + 0.02))
  const oilShape = new THREE.Shape(outline)
  oilShape.holes.push(holePath(0.34, 0.42, 0.37, 0.9, 0.14))
  const oilGeo = new THREE.ExtrudeGeometry(oilShape, { depth: DEPTH, bevelEnabled: true, bevelThickness: 0.18, bevelSize: 0.05, bevelOffset: -0.05, bevelSegments: 10, curveSegments: 48 })
  oilGeo.translate(0, 0, -DEPTH / 2)
  oilGeo.computeVertexNormals()
  root.add(new THREE.Mesh(oilGeo, oilMaterial(oil.id)))

  // inserted grip (yellow, like the reference) with finger waves
  const g = new THREE.Shape()
  g.moveTo(0.5, -0.06); g.lineTo(0.74, -0.06); g.quadraticCurveTo(0.8, -0.06, 0.8, 0.02)
  g.lineTo(0.8, 0.84); g.quadraticCurveTo(0.8, 0.92, 0.74, 0.92); g.lineTo(0.5, 0.92)
  for (let i = 0; i < 4; i++) { const y = 0.92 - (i + 0.5) * 0.245; g.quadraticCurveTo(0.44, y, 0.5, y - 0.1225) }
  g.lineTo(0.5, -0.06)
  const gripGeo = new THREE.ExtrudeGeometry(g, { depth: 0.62, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.03, bevelSegments: 6, curveSegments: 24 })
  gripGeo.translate(0, 0, -0.31)
  root.add(new THREE.Mesh(gripGeo, new THREE.MeshPhysicalMaterial({ color: '#d8d12c', roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.2 })))

  // moulded ribs + flat front label
  const front = DEPTH / 2 + BT + 0.004
  for (const y of [0.3, 0.47, 0.64]) {
    const rib = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.52, 4, 12), glassMat())
    rib.rotation.z = Math.PI / 2; rib.position.set(-0.26, y, front); root.add(rib)
    const rib2 = rib.clone(); rib2.position.z = -front; root.add(rib2)
  }
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.67), new THREE.MeshPhysicalMaterial({ map: jarLabel(oil), roughness: 0.5, clearcoat: 0.35 }))
  label.position.set(-0.16, -0.74, front); root.add(label)

  // neck with thread rings + cap
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.2, 0.24, 48, 1, true), glassMat())
  neck.position.set(-0.12, 1.31, 0); root.add(neck)
  for (const y of [1.27, 1.33, 1.39]) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 8, 48), glassMat())
    t.rotation.x = Math.PI / 2; t.position.set(-0.12, y, 0); root.add(t)
  }
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.24, 64), new THREE.MeshPhysicalMaterial({ map: ribTex(oil.color), roughness: 0.35, clearcoat: 0.5 }))
  cap.position.set(-0.12, 1.55, 0); root.add(cap)
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.235, 0.02, 64), new THREE.MeshPhysicalMaterial({ color: oil.color, roughness: 0.4 }))
  top.position.set(-0.12, 1.68, 0); root.add(top)
}

/* ---------- 2/3. lathe bottles ---------- */
function buildLathe(oil: Oil, shape: 'tall' | 'capsule', root: THREE.Group) {
  const pts = smooth(PROFILES[shape])
  const seg = 160
  const fill = shape === 'tall' ? 1.02 : 0.86
  const inner = pts.filter(p => p.y < fill).map(p => v(Math.max(0, p.x * 0.935 - 0.01), p.y + 0.025))
  inner.push(v(rAt(pts, fill) * 0.935, fill), v(0, fill))

  if (shape === 'tall') {
    root.add(new THREE.Mesh(new THREE.LatheGeometry(inner, seg), oilMaterial(oil.id)))
    const g = new THREE.Mesh(new THREE.LatheGeometry(pts, seg), glassMat()); g.renderOrder = 3; root.add(g)
    // printed artwork on the glass
    const band = pts.filter(p => p.y >= -1.02 && p.y <= 0.72 && p.x > 0.01).map(p => v(p.x + 0.004, p.y))
    const print = new THREE.Mesh(new THREE.LatheGeometry(band, 96, -0.62, 1.24),
      new THREE.MeshPhysicalMaterial({ map: tallPrint(oil), transparent: true, roughness: 0.2, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }))
    print.renderOrder = 4; root.add(print)
    // condensation on the glass (like the reference)
    const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), reflectMat(3.2), 140)
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3()
    for (let i = 0; i < drops.count; i++) {
      const y = -1.18 + Math.pow(Math.random(), 1.6) * 1.5
      const phi = (Math.random() - 0.5) * Math.PI * 2
      const r = rAt(pts, y) + 0.004
      p.set(Math.sin(phi) * r, y, Math.cos(phi) * r)
      q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(Math.sin(phi), 0, Math.cos(phi)))
      const k = 0.006 + Math.random() * 0.016
      s.set(k, k * (1 + Math.random() * 0.5), k * 0.35)
      drops.setMatrixAt(i, m.compose(p, q, s))
    }
    drops.renderOrder = 5; root.add(drops)
    // tall cap: ribbed top, ring, smooth collar with mark
    const c = oil.color
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.24, 72), new THREE.MeshPhysicalMaterial({ map: ribTex(c), roughness: 0.3, clearcoat: 0.6 }))
    top.position.y = 1.86; root.add(top)
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.05, 72), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.3, clearcoat: 0.6 }))
    ring.position.y = 1.72; root.add(ring)
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.2, 0.3, 72), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.28, clearcoat: 0.7 }))
    collar.position.y = 1.55; root.add(collar)
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.205, 0.015, 72), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.35 }))
    lid.position.y = 1.985; root.add(lid)
  } else {
    // capsule: clear refractive glass with water-clear virgin oil (a faint warm tint + meniscus)
    const oilBody = new THREE.Mesh(new THREE.LatheGeometry(inner, seg), new THREE.MeshPhysicalMaterial({
      color: '#f1e2b0', transparent: true, opacity: 0.2, roughness: 0.05, clearcoat: 1, depthWrite: false
    }))
    oilBody.renderOrder = 4; root.add(oilBody)
    const meniscus = new THREE.Mesh(new THREE.CircleGeometry(rAt(pts, fill) * 0.93, 64), new THREE.MeshPhysicalMaterial({
      color: '#fff7df', transparent: true, opacity: 0.55, roughness: 0.02, clearcoat: 1, depthWrite: false
    }))
    meniscus.rotation.x = -Math.PI / 2; meniscus.position.y = fill; meniscus.renderOrder = 4; root.add(meniscus)
    const shell = new THREE.Mesh(new THREE.LatheGeometry(pts, seg), glassMat()); shell.renderOrder = 3; root.add(shell)
    const band = pts.filter(p => p.y >= -0.28 && p.y <= 0.5 && p.x > 0.01).map(p => v(p.x + 0.004, p.y))
    const print = new THREE.Mesh(new THREE.LatheGeometry(band, 96, -0.75, 1.5),
      new THREE.MeshPhysicalMaterial({ map: capsulePrint(oil), transparent: true, roughness: 0.2, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }))
    print.renderOrder = 4; root.add(print)
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.16, 0.14, 48, 1, true), glassMat()); neck.position.y = 1.1; root.add(neck)
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.56, 72), new THREE.MeshPhysicalMaterial({ map: diamondTex(), roughness: 0.55, sheen: 0.4, sheenColor: new THREE.Color('#ffffff') }))
    cap.position.y = 1.44; root.add(cap)
    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.02, 72), new THREE.MeshPhysicalMaterial({ color: '#f2f2f0', roughness: 0.5 }))
    capTop.position.y = 1.73; root.add(capTop)
  }
}

function buildBottle(oil: Oil, shape: BottleShape) {
  const root = new THREE.Group()
  shape === 'jerry' ? buildJar(oil, root) : buildLathe(oil, shape, root)
  root.userData.shape = shape
  return root
}

/* ---------- oil flow ribbons ---------- */
function makeRibbons(id: string) {
  const group = new THREE.Group()
  const items: { mesh: THREE.Mesh; u: FlowUniforms; phase: number; speed: number }[] = []
  const conf = [
    { phase: 0, r: 1.1, turns: 1.15, y0: -1.9, y1: 2.1, rad: 0.075, speed: 0.16 },
    { phase: 2.2, r: 1.3, turns: 0.9, y0: -2.2, y1: 1.6, rad: 0.05, speed: 0.12 },
    { phase: 4.1, r: 0.95, turns: 1.4, y0: -1.6, y1: 2.3, rad: 0.04, speed: 0.2 }
  ]
  conf.forEach((c, k) => {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 40; i++) {
      const t = i / 40, a = c.phase + t * Math.PI * 2 * c.turns
      const r = c.r + 0.25 * Math.sin(t * Math.PI) + 0.06 * Math.sin(t * 9)
      pts.push(new THREE.Vector3(Math.cos(a) * r, c.y0 + (c.y1 - c.y0) * t, Math.sin(a) * r * 0.85))
    }
    const u: FlowUniforms = { uTime: { value: 0 }, uHead: { value: 0 }, uLen: { value: 0.55 }, uR: { value: c.rad } }
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, c.rad, 20, false), oilMaterial(id, u))
    mesh.frustumCulled = false
    group.add(mesh)
    items.push({ mesh, u, phase: k / conf.length, speed: c.speed })
  })
  return { group, items }
}

/* ---------- floating particles ---------- */
interface Particle { p: THREE.Vector3; r: THREE.Euler; vr: THREE.Vector3; s: number; spd: number }
function particles(count: number, sMin: number, sMax: number): Particle[] {
  return Array.from({ length: count }, () => ({
    p: new THREE.Vector3((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 9, -Math.random() * 6 + 1.8),
    r: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
    vr: new THREE.Vector3((Math.random() - 0.5) * 0.02, (Math.random() - 0.5) * 0.02, (Math.random() - 0.5) * 0.02),
    s: sMin + Math.random() * (sMax - sMin),
    spd: 0.5 + Math.random()
  }))
}

/* ---------- scene ---------- */
export function createBottleScene(canvas: HTMLCanvasElement, oils: Oil[]) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.1
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  scene.environment = studioEnvironment(renderer)

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100)
  camera.position.set(0, 0, 10)

  const key = new THREE.DirectionalLight(0xffffff, 2.0); key.position.set(3, 4, 5); scene.add(key)
  const rim = new THREE.DirectionalLight(0xfff1d6, 3.0); rim.position.set(-4, 2, -4); scene.add(rim)
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7350, 0.5))

  const holder = new THREE.Group(); scene.add(holder)
  const bottles = oils.map(o => { const b = buildBottle(o, o.shapes[0]); b.visible = false; holder.add(b); return b })

  // contact shadow + golden caustic glow under the floating bottle
  const ground = new THREE.Group(); scene.add(ground)
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false, opacity: 0.55 }))
  const caustic = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: causticTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.6 }))
  shadow.rotation.x = caustic.rotation.x = -Math.PI / 2
  caustic.position.y = 0.002
  ground.add(shadow, caustic)

  // oil ribbons (one set, recoloured per oil)
  let ribbons = makeRibbons(oils[0].id)
  scene.add(ribbons.group)

  // splashing oil drops + a few coconut pieces
  const drops = particles(34, 0.035, 0.11)
  const chunks = particles(9, 0.09, 0.2)
  let dropMat = oilMaterial(oils[0].id)
  const dropMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 32, 20), dropMat, drops.length)
  const chunkGeo = new THREE.DodecahedronGeometry(1, 1)
  chunkGeo.scale(1, 0.45, 0.8)
  const nrm = chunkGeo.getAttribute('normal'), cols: number[] = []
  const flesh = new THREE.Color('#f7f2e7'), shell = new THREE.Color('#5c3a1f')
  for (let i = 0; i < nrm.count; i++) { const c = nrm.getY(i) > 0.45 ? shell : flesh; cols.push(c.r, c.g, c.b) }
  chunkGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3))
  const chunkMesh = new THREE.InstancedMesh(chunkGeo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.7, flatShading: true }), chunks.length)
  scene.add(dropMesh, chunkMesh)
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3()
  const up = new THREE.Vector3(0, 1, 0)

  /* state */
  let w = 1, h = 1
  let progress = 0, scrollVel = 0, flowBoost = 0
  let shown = 0, target = 0, swap = 1
  let px = 0, py = 0, tx = 0, ty = 0
  let running = false, raf = 0
  const clock = new THREE.Clock()

  function resize() {
    const r = canvas.getBoundingClientRect()
    w = Math.max(1, r.width); h = Math.max(1, r.height)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.position.z = w / h < 0.8 ? 14 : 10.5
    camera.updateProjectionMatrix()
  }

  function recolour(id: string) {
    scene.remove(ribbons.group)
    ribbons.group.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose() })
    ribbons = makeRibbons(id); scene.add(ribbons.group)
    dropMat.dispose(); dropMat = oilMaterial(id); dropMesh.material = dropMat
  }

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05)
    const t = clock.elapsedTime
    const mobile = w / h < 0.8

    // bottle swap: spin-shrink, swap, grow — and a fresh pour of oil
    if (target !== shown) {
      swap = Math.max(0, swap - dt * 4)
      if (swap === 0) { shown = target; recolour(oils[shown].id); flowBoost = 1 }
    } else swap = Math.min(1, swap + dt * 3)
    bottles.forEach((b, i) => (b.visible = i === shown))
    const ease = 1 - Math.pow(1 - swap, 3)

    px += (tx - px) * 0.06; py += (ty - py) * 0.06
    const intro = Math.min(1, progress)
    holder.position.x = mobile ? 0 : THREE.MathUtils.lerp(0.55, 1.5, intro)
    holder.position.y = (mobile ? -0.9 : -0.2) + Math.sin(t * 0.9) * 0.06
    holder.rotation.y = t * 0.22 + progress * Math.PI * 1.15 + px * 0.35 + (1 - ease) * 2.5
    holder.rotation.z = -0.18 + Math.sin(progress * Math.PI) * 0.1 + px * 0.05
    holder.rotation.x = 0.06 + py * 0.12
    holder.scale.setScalar(0.25 + 0.75 * ease)

    ground.position.set(holder.position.x, holder.position.y - 2.05, 0)
    const lift = 1 - Math.min(1, Math.abs(Math.sin(t * 0.9)) * 0.15)
    ground.scale.setScalar((0.8 + 0.2 * ease) * lift)

    // flowing oil ribbons
    scrollVel *= 0.9
    flowBoost = Math.max(0, flowBoost - dt * 0.6)
    const speedUp = 1 + Math.min(3, Math.abs(scrollVel) * 0.004) + flowBoost * 2
    ribbons.group.position.copy(holder.position)
    ribbons.group.rotation.y = t * 0.12
    ribbons.group.rotation.z = holder.rotation.z * 0.6
    ribbons.group.scale.setScalar(holder.scale.x)
    ribbons.items.forEach(it => {
      it.u.uTime.value = t
      it.phase = (it.phase + dt * it.speed * speedUp) % 1
      it.u.uHead.value = -0.1 + it.phase * 1.75
    })

    // splash drops stretch along their motion; coconut pieces tumble
    const rise = (0.25 + Math.min(1.6, Math.abs(scrollVel) * 0.01) + flowBoost) * dt
    drops.forEach((d, i) => {
      d.p.y += rise * d.spd * 2
      if (d.p.y > 5) d.p.y = -5
      pos.set(d.p.x + px * 0.2 * (d.p.z + 4), d.p.y, d.p.z)
      q.setFromUnitVectors(up, up)
      const stretch = 1 + Math.min(1.4, rise * 40)
      sc.set(d.s, d.s * stretch, d.s)
      dropMesh.setMatrixAt(i, m4.compose(pos, q, sc))
    })
    dropMesh.instanceMatrix.needsUpdate = true
    chunks.forEach((c, i) => {
      c.p.y += rise * c.spd * 1.4
      if (c.p.y > 5) c.p.y = -5
      c.r.x += c.vr.x; c.r.y += c.vr.y; c.r.z += c.vr.z
      q.setFromEuler(c.r); sc.setScalar(c.s)
      chunkMesh.setMatrixAt(i, m4.compose(pos.set(c.p.x + px * 0.2 * (c.p.z + 4), c.p.y, c.p.z), q, sc))
    })
    chunkMesh.instanceMatrix.needsUpdate = true

    renderer.render(scene, camera)
    if (running) raf = requestAnimationFrame(frame)
  }

  const onPointer = (e: PointerEvent) => { tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1 }
  addEventListener('pointermove', onPointer)
  addEventListener('resize', resize)
  resize()
  bottles[0].visible = true

  return {
    /** p: 0 = intro, 1..n = oil panels */
    setProgress(p: number, vel: number) { progress = p; scrollVel += vel },
    setOil(i: number) { target = i },
    play() { if (!running) { running = true; clock.getDelta(); raf = requestAnimationFrame(frame) } },
    pause() { running = false; cancelAnimationFrame(raf) },
    dispose() {
      running = false; cancelAnimationFrame(raf)
      removeEventListener('pointermove', onPointer); removeEventListener('resize', resize)
      scene.traverse(o => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        const mat = m.material as THREE.Material | THREE.Material[] | undefined
        ;(Array.isArray(mat) ? mat : mat ? [mat] : []).forEach(x => x.dispose())
      })
      scene.environment?.dispose(); renderer.dispose()
    }
  }
}
