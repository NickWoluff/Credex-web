import {
  AmbientLight, Color, DirectionalLight, ExtrudeGeometry, Float32BufferAttribute, Group, Mesh,
  MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PerspectiveCamera,
  NeutralToneMapping, PMREMGenerator, Scene, Shape, ShapeGeometry, SRGBColorSpace, TextureLoader, Vector3,
  WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { fadeBetween } from './filmMotion'
import { palette, screenshot } from './product'

const sectionAngle = Math.PI * 0.205
const screenWidth = 2.29
const screenHeight = screenWidth * 2436 / 1120
const screenDepth = 0.062

const segmentColors = [
  { color: palette.blue, highlight: '#9fdef5', angle: 0, lightEnd: 1, shoulder: -0.44 },
  { color: palette.red, highlight: '#ffb5a3', angle: Math.PI / 2, lightEnd: -1, shoulder: 0.28 },
  { color: palette.yellow, highlight: '#ffe69c', angle: Math.PI, lightEnd: -1, shoulder: 0.37 },
  { color: palette.green, highlight: '#a5dfb4', angle: -Math.PI / 2, lightEnd: -1, shoulder: 0.42 },
]

function polar(radius, angle) {
  return [radius * Math.cos(angle), radius * Math.sin(angle)]
}

function curvedSegment(inner, outer, halfAngle) {
  const rounding = 0.045
  const middle = (inner + outer) / 2
  const shape = new Shape()
  shape.moveTo(...polar(middle, -halfAngle))
  shape.quadraticCurveTo(...polar(outer, -halfAngle), ...polar(outer, -halfAngle + rounding))
  shape.absarc(0, 0, outer, -halfAngle + rounding, halfAngle - rounding, false)
  shape.quadraticCurveTo(...polar(outer, halfAngle), ...polar(middle, halfAngle))
  shape.quadraticCurveTo(...polar(inner, halfAngle), ...polar(inner, halfAngle - rounding))
  shape.absarc(0, 0, inner, halfAngle - rounding, -halfAngle + rounding, true)
  shape.quadraticCurveTo(...polar(inner, -halfAngle), ...polar(middle, -halfAngle))
  shape.closePath()
  return shape
}

function roundedRectangle(width, height, radius) {
  const x = width / 2
  const y = height / 2
  const shape = new Shape()
  shape.moveTo(-x + radius, -y)
  shape.lineTo(x - radius, -y)
  shape.quadraticCurveTo(x, -y, x, -y + radius)
  shape.lineTo(x, y - radius)
  shape.quadraticCurveTo(x, y, x - radius, y)
  shape.lineTo(-x + radius, y)
  shape.quadraticCurveTo(-x, y, -x, y - radius)
  shape.lineTo(-x, -y + radius)
  shape.quadraticCurveTo(-x, -y, -x + radius, -y)
  return shape
}

function screenGeometry(width, height) {
  const geometry = new ShapeGeometry(roundedRectangle(width, height, 0.235), 12)
  const positions = geometry.attributes.position
  const uv = geometry.attributes.uv
  for (let index = 0; index < uv.count; index += 1) {
    uv.setXY(index, positions.getX(index) / width + 0.5, positions.getY(index) / height + 0.5)
  }
  return geometry
}

function buildPhone(texture) {
  const phone = new Group()
  const body = new ExtrudeGeometry(roundedRectangle(2.39, 5.17, 0.25), {
    depth: 0.105, bevelEnabled: true, bevelThickness: 0.035,
    bevelSize: 0.034, bevelSegments: 4, curveSegments: 16, steps: 1,
  })
  const titanium = new MeshPhysicalMaterial({
    color: '#45474d', metalness: 0.79, roughness: 0.29, clearcoat: 0.7,
  })
  const graphite = new MeshStandardMaterial({ color: '#17191e', metalness: 0.46, roughness: 0.32 })
  const chassis = new Mesh(body, [graphite, titanium])
  chassis.position.z = -0.08
  phone.add(chassis)

  const display = new Mesh(screenGeometry(screenWidth, screenHeight), new MeshBasicMaterial({
    map: texture, toneMapped: false,
  }))
  display.position.z = screenDepth
  phone.add(display)

  const sideButton = new ExtrudeGeometry(roundedRectangle(0.58, 0.074, 0.032), {
    depth: 0.025, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 3,
  })
  for (const position of [0.79, 0.05]) {
    const button = new Mesh(sideButton, titanium)
    button.rotation.set(0, Math.PI / 2, Math.PI / 2)
    button.position.set(1.229, position, -0.01)
    phone.add(button)
  }

  return phone
}

function segmentGeometry() {
  return new ExtrudeGeometry(curvedSegment(2.17, 3.12, sectionAngle), {
    depth: 0.31, bevelEnabled: true, bevelThickness: 0.105, bevelSize: 0.09,
    bevelSegments: 6, curveSegments: 48, steps: 1,
  })
}

function buildRing() {
  const ring = new Group()
  const material = new MeshPhysicalMaterial({
    vertexColors: true,
    metalness: 0.25,
    roughness: 0.28,
    clearcoat: 0.88,
    clearcoatRoughness: 0.15,
  })

  const segments = segmentColors.map(({ color, highlight, angle, lightEnd, shoulder }) => {
    const geometry = segmentGeometry()
    const position = geometry.attributes.position
    const colors = []
    const base = new Color(color)
    const pale = new Color(highlight)
    const mixed = new Color()
    for (let index = 0; index < position.count; index += 1) {
      const x = position.getX(index)
      const y = position.getY(index)
      const arcPosition = Math.atan2(y, x) / sectionAngle
      const bend = (Math.hypot(x, y) - 2.62) * 0.45
      mixed.copy(base).lerp(pale, fadeBetween(arcPosition * lightEnd + bend, shoulder - 0.11, shoulder + 0.20))
      mixed.multiplyScalar(0.80 + 0.16 * fadeBetween(position.getZ(index), -0.1, 0.34))
      colors.push(mixed.r, mixed.g, mixed.b)
    }
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
    const segment = new Mesh(geometry, material)
    segment.rotation.z = angle
    ring.add(segment)
    return segment
  })

  return { ring, segments }
}

// 关键帧为总览、配额近景与桌面小部件保留停顿，滚动位置可以任意往返。
const cameraFrames = [
  { time: 0, phone: [0.06, 0.07, 1.20, 0.06, -0.27, -0.17, 1], ring: [0.08, 0.03, -0.62, -0.33, -0.15, 0.12, 1.03, 0.06] },
  { time: 0.075, phone: [0.06, 0.105, 1.44, 0.06, -0.31, -0.20, 1], ring: [0.08, 0.03, -0.62, -0.44, -0.17, 0.18, 1.05, 0.11] },
  { time: 0.24, phone: [-0.18, 0.08, 1.70, 0.05, 0.19, 0.13, 1.05], ring: [0.13, 0.10, -0.95, -0.71, 0.33, 0.74, 1.0, 0.52] },
  { time: 0.42, phone: [-0.70, -0.25, 2.40, 0.05, 0.19, 0.055, 1.16], ring: [0.51, 0.10, -1.05, -0.17, 0.56, 1.24, 1.06, 0.73] },
  { time: 0.55, phone: [-0.70, -0.25, 2.40, 0.05, 0.19, 0.055, 1.16], ring: [0.51, 0.10, -1.05, -0.17, 0.56, 1.24, 1.06, 0.73] },
  { time: 0.73, phone: [1.28, -3.70, 0.60, -0.62, -0.64, 0.32, 0.86], ring: [0.1, -0.02, -0.75, -0.53, -0.46, 1.81, 1.04, 0.40] },
  { time: 0.9, phone: [1.74, -7.0, -0.40, -0.81, -1.1, 0.25, 0.64], ring: [0.02, -0.16, -0.45, -0.53, 0.25, 3.10, 0.99, 0.13] },
  { time: 1, phone: [1.74, -7.0, -0.40, -0.81, -1.1, 0.25, 0.64], ring: [0.02, -0.16, -0.45, -0.53, 0.25, 3.10, 0.99, 0.13] },
]

export async function createStudio(canvas, host, context) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.setClearColor(0, 0)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65))
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 0.92
  const scene = new Scene()
  const camera = new PerspectiveCamera(32, 1, 0.1, 80)
  camera.position.z = 15

  const room = new RoomEnvironment()
  const pmrem = new PMREMGenerator(renderer)
  const environment = pmrem.fromScene(room, 0.035)
  room.dispose()
  pmrem.dispose()
  scene.environment = environment.texture
  scene.environmentIntensity = 0.72

  const ambient = new AmbientLight('#f2f4fa', 0.52)
  const key = new DirectionalLight('#fff4e1', 2.0)
  key.position.set(-3, 6, 8)
  const rim = new DirectionalLight('#dceeff', 1.15)
  rim.position.set(5, 3, -3)
  scene.add(ambient, key, rim)

  const textures = new TextureLoader()
  let texture
  try {
    texture = await textures.loadAsync(screenshot)
  } catch (error) {
    environment.dispose()
    renderer.dispose()
    throw error
  }
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())

  const { ring, segments } = buildRing()
  const phone = buildPhone(texture)
  scene.add(ring, phone)

  const callouts = [
    { name: 'quota', pixel: [956, 917], element: host.querySelector('.quota-card') },
    { name: 'balance', pixel: [226, 1834], element: host.querySelector('.balance-card') },
  ].filter(({ element }) => element)
  const anchor = new Vector3()
  let width = 0
  let height = 0
  let lastProgress = -1

  function draw(progress, force = false) {
    const nextWidth = host.clientWidth
    const nextHeight = host.clientHeight
    if (!nextWidth || !nextHeight) return
    if (width === nextWidth && height === nextHeight && lastProgress === progress && !force) return
    if (width !== nextWidth || height !== nextHeight) {
      width = nextWidth
      height = nextHeight
      camera.aspect = width / height
      const frameHeight = Math.max(7.72, 6.85 / camera.aspect)
      camera.fov = 2 * Math.atan(frameHeight / (2 * camera.position.z)) * 180 / Math.PI
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
      for (const callout of callouts) {
        const { element } = callout
        callout.centerX = element.offsetLeft + element.offsetWidth / 2
        callout.centerY = element.offsetTop + element.offsetHeight / 2
      }
    }
    lastProgress = progress

    const endIndex = cameraFrames.findIndex((frame, index) => index > 0 && frame.time >= progress)
    const end = cameraFrames[endIndex]
    const start = cameraFrames[endIndex - 1]
    const t = fadeBetween(progress, start.time, end.time)
    const phonePose = start.phone.map((value, index) => value + (end.phone[index] - value) * t)
    const ringPose = start.ring.map((value, index) => value + (end.ring[index] - value) * t)
    const narrow = camera.aspect < 0.98
    phone.position.set(phonePose[0] * (narrow ? 0.78 : 1), phonePose[1], phonePose[2])
    phone.rotation.set(phonePose[3], phonePose[4], phonePose[5])
    phone.scale.setScalar(phonePose[6] * (narrow ? 0.9 : 1))
    phone.visible = progress < 0.8
    ring.position.set(ringPose[0], ringPose[1], ringPose[2])
    ring.rotation.set(ringPose[3], ringPose[4], ringPose[5])
    ring.scale.setScalar(ringPose[6] * (narrow ? 0.92 : 1))

    segments.forEach((segment, index) => {
      const angle = segmentColors[index].angle
      const spread = ringPose[7]
      segment.position.set(Math.cos(angle) * spread, Math.sin(angle) * spread, Math.sin(angle + 0.55) * spread)
      segment.rotation.set(spread * Math.sin(angle) * 0.36, spread * Math.cos(angle) * -0.45, angle + spread * 0.2)
    })

    // 将截图中数据的像素坐标投影到页面，卡片从相应数字的位置移出。
    if (progress > 0.25 && progress < 0.57 && callouts.length) {
      phone.updateMatrixWorld()
      for (const callout of callouts) {
        const [x, y] = callout.pixel
        anchor.set((x / 1120 - 0.5) * screenWidth, (0.5 - y / 2436) * screenHeight, screenDepth)
        phone.localToWorld(anchor)
        anchor.project(camera)
        host.style.setProperty('--' + callout.name + '-from-x', ((anchor.x * 0.5 + 0.5) * width - callout.centerX).toFixed(1) + 'px')
        host.style.setProperty('--' + callout.name + '-from-y', ((0.5 - anchor.y * 0.5) * height - callout.centerY).toFixed(1) + 'px')
      }
    }

    renderer.render(scene, camera)
  }

  const resize = 'ResizeObserver' in window ? new ResizeObserver(() => {
    if (lastProgress >= 0) draw(lastProgress)
  }) : null
  resize?.observe(host)

  return {
    draw,
    dispose() {
      resize?.disconnect()
      const geometries = new Set()
      const materials = new Set()
      scene.traverse((object) => {
        if (!object.isMesh) return
        geometries.add(object.geometry)
        for (const material of [].concat(object.material)) materials.add(material)
      })
      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach((material) => material.dispose())
      texture.dispose()
      environment.dispose()
      renderer.dispose()
    },
  }
}
