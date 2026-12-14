import {
  AmbientLight, Box3, Color, DirectionalLight, ExtrudeGeometry, Group, Mesh,
  MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PerspectiveCamera,
  NeutralToneMapping, PMREMGenerator, Scene, Shape, ShapeGeometry, SRGBColorSpace, TextureLoader, Vector2, Vector3,
  WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { fadeBetween } from './filmMotion'
import { palette, screenshot } from './product'

const screenSize = { width: 1120, height: 2436 }
const screenWidth = 2.29
const screenHeight = screenWidth * screenSize.height / screenSize.width
const screenDepth = 0.067
const cameraDistance = 15
const edgeClearance = 0.055
const depthClearance = 0.42

// 轮廓坐标以正式应用图标的 512 px 画布为基准。
const iconUnits = 56
const logoFillCut = 12.4 / iconUnits

// 蓝段的实色短端朝下，其余三段沿相同方向填充。
const progressArcs = [
  { fill: palette.red, track: '#ffc6bd', angle: 0, direction: 1 },
  { fill: palette.blue, track: '#cbf3ff', angle: -Math.PI / 2, direction: -1 },
  { fill: palette.green, track: '#c4ffd7', angle: Math.PI, direction: 1 },
  { fill: palette.yellow, track: '#ffffbc', angle: Math.PI / 2, direction: 1 },
]

function arcOutline() {
  const x = (pixel) => (pixel - 256) / iconUnits
  const y = (pixel) => (256 - pixel) / iconUnits
  const shape = new Shape()
  shape.moveTo(x(145), y(114.6))
  shape.bezierCurveTo(x(172), y(90.2), x(215), y(75.5), x(256), y(75.5))
  shape.bezierCurveTo(x(297), y(75.5), x(340), y(90.2), x(367), y(114.6))
  shape.quadraticCurveTo(x(373.7), y(120.7), x(366), y(128.5))
  shape.lineTo(x(332.6), y(161.2))
  shape.quadraticCurveTo(x(326.7), y(167.6), x(318.2), y(162.1))
  shape.bezierCurveTo(x(299), y(150), x(278.3), y(143.4), x(256), y(143.4))
  shape.bezierCurveTo(x(233.7), y(143.4), x(213), y(150), x(193.8), y(162.1))
  shape.quadraticCurveTo(x(185.3), y(167.6), x(179.4), y(161.2))
  shape.lineTo(x(146), y(128.5))
  shape.quadraticCurveTo(x(138.3), y(120.7), x(145), y(114.6))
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
    button.position.set(1.21, position, -0.01)
    phone.add(button)
  }

  return phone
}

function arcMaterial({ fill, track, direction }) {
  const uniforms = {
    arcFill: { value: new Color(fill) },
    arcTrack: { value: new Color(track) },
    arcNormal: { value: new Vector2(-0.9063, 0.4226).multiplyScalar(direction) },
    arcCut: { value: logoFillCut * direction },
  }
  const material = new MeshPhysicalMaterial({
    metalness: 0.05,
    roughness: 0.31,
    clearcoat: 0.78,
    clearcoatRoughness: 0.29,
  })

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vArcPosition;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvArcPosition = position.xy;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', [
        '#include <common>',
        'varying vec2 vArcPosition;',
        'uniform vec3 arcFill;',
        'uniform vec3 arcTrack;',
        'uniform vec2 arcNormal;',
        'uniform float arcCut;',
      ].join('\n'))
      .replace('#include <color_fragment>', [
        '#include <color_fragment>',
        'float radius = length(vArcPosition);',
        'float cap = 0.116 * smoothstep(0.40, 0.61, abs(radius - 2.62));',
        'float fillEdge = dot(vArcPosition, arcNormal) - arcCut - cap;',
        'float antialias = max(fwidth(fillEdge), 0.005);',
        'float coverage = smoothstep(-antialias, antialias, fillEdge);',
        'diffuseColor.rgb *= mix(arcTrack, arcFill, coverage);',
      ].join('\n'))
      .replace('#include <opaque_fragment>', [
        'float face = smoothstep(0.65, 0.97, nonPerturbedNormal.z);',
        'vec3 lacquer = diffuseColor.rgb * (0.91 + 0.12 * smoothstep(1.85, 3.23, radius));',
        'outgoingLight = mix(outgoingLight, lacquer, 0.67 * face);',
        '#include <opaque_fragment>',
      ].join('\n'))
  }

  return { material, cut: uniforms.arcCut }
}

function buildRing() {
  const ring = new Group()
  const geometry = new ExtrudeGeometry(arcOutline(), {
    depth: 0.21, bevelEnabled: true, bevelThickness: 0.065, bevelSize: 0.055,
    bevelOffset: -0.055, bevelSegments: 5, curveSegments: 24, steps: 1,
  })
  geometry.computeBoundingBox()

  const segments = progressArcs.map((arc) => {
    const { material, cut } = arcMaterial(arc)
    const mesh = new Mesh(geometry, material)
    mesh.rotation.z = arc.angle
    ring.add(mesh)
    return { mesh, angle: arc.angle, direction: arc.direction, cut }
  })

  return { ring, segments, segmentBounds: geometry.boundingBox }
}

function applyPose(object, from, to, phase) {
  const lerp = (a, b) => a + (b - a) * phase
  object.position.set(
    lerp(from.position[0], to.position[0]),
    lerp(from.position[1], to.position[1]),
    lerp(from.position[2], to.position[2]),
  )
  object.rotation.set(
    lerp(from.rotation[0], to.rotation[0]),
    lerp(from.rotation[1], to.rotation[1]),
    lerp(from.rotation[2], to.rotation[2]),
  )
  object.scale.setScalar(lerp(from.scale, to.scale))
}

const quotaShot = {
  phone: { position: [-0.73, -0.04, 2.15], rotation: [0.025, 0.19, 0.06], scale: 1.07 },
  ring: { position: [0.38, 0.08, -0.86], rotation: [-0.27, 0.33, 0.47], scale: 0.96 },
  spread: 0.44,
}
const widgetShot = {
  phone: { position: [0, -0.1, 1.4], rotation: [-0.09, -0.24, -0.06], scale: 0.001 },
  ring: { position: [0, 0.04, -0.65], rotation: [-0.35, 0.13, 0.14], scale: 1.02 },
  spread: 0.09,
}

// 镜头接近配额时让出右侧空间，手机缩回画面中心后由桌面小部件接续。
const cameraFrames = [
  {
    time: 0,
    phone: { position: [0.14, -0.035, 1.68], rotation: [0.045, -0.24, -0.16], scale: 1.02 },
    ring: { position: [-0.12, 0.10, -0.70], rotation: [-0.24, -0.14, 0.06], scale: 1.1 },
    spread: 0,
  },
  {
    time: 0.22,
    phone: { position: [-0.26, 0.06, 2.14], rotation: [0.06, -0.05, 0.05], scale: 1.045 },
    ring: { position: [0.18, 0.09, -0.81], rotation: [-0.58, 0.19, 0.28], scale: 1 },
    spread: 0.24,
  },
  { time: 0.42, ...quotaShot },
  { time: 0.55, ...quotaShot },
  {
    time: 0.71,
    phone: { position: [-0.28, -0.32, 1.46], rotation: [-0.07, -0.37, -0.1], scale: 0.42 },
    ring: { position: [0.03, 0.02, -0.75], rotation: [-0.48, 0.18, 0.32], scale: 1 },
    spread: 0.30,
  },
  { time: 0.82, ...widgetShot },
  { time: 1, ...widgetShot },
]

function depthEdge(bounds, matrix, side) {
  const m = matrix.elements
  return m[14]
    + m[2] * (m[2] * side >= 0 ? bounds.max.x : bounds.min.x)
    + m[6] * (m[6] * side >= 0 ? bounds.max.y : bounds.min.y)
    + m[10] * (m[10] * side >= 0 ? bounds.max.z : bounds.min.z)
}

function frameTangent(points, corner, camera) {
  let tangent = 0
  for (const [bounds, matrix] of points) {
    for (const x of [bounds.min.x, bounds.max.x]) {
      for (const y of [bounds.min.y, bounds.max.y]) {
        for (const z of [bounds.min.z, bounds.max.z]) {
          corner.set(x, y, z).applyMatrix4(matrix)
          const axis = Math.max(Math.abs(corner.y), Math.abs(corner.x) / camera.aspect)
          tangent = Math.max(tangent, axis / (cameraDistance - corner.z))
        }
      }
    }
  }
  return tangent / (1 - edgeClearance * 2)
}

export async function createStudio(canvas, host, context) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.setClearColor(0, 0)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65))
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 0.86
  const scene = new Scene()
  const camera = new PerspectiveCamera(32, 1, 0.1, 80)
  camera.position.z = cameraDistance

  const room = new RoomEnvironment()
  const pmrem = new PMREMGenerator(renderer)
  const environment = pmrem.fromScene(room, 0.035)
  room.dispose()
  pmrem.dispose()
  scene.environment = environment.texture
  scene.environmentIntensity = 0.63

  const ambient = new AmbientLight('#f2f4fa', 0.48)
  const key = new DirectionalLight('#fff8ed', 1.62)
  key.position.set(-3, 6, 8)
  const rim = new DirectionalLight('#e8f3ff', 1.05)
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

  const { ring, segments, segmentBounds } = buildRing()
  const phone = buildPhone(texture)
  const phoneBounds = new Box3().setFromObject(phone)
  scene.add(ring, phone)

  const callouts = [
    { name: 'quota', pixel: [956, 917], element: host.querySelector('.quota-card') },
    { name: 'balance', pixel: [226, 1834], element: host.querySelector('.balance-card') },
  ].filter(({ element }) => element)
  const anchor = new Vector3()
  const corner = new Vector3()
  const ringFrameBoxes = segments.map(({ mesh }) => [segmentBounds, mesh.matrixWorld])
  const fullFrameBoxes = [...ringFrameBoxes, [phoneBounds, phone.matrixWorld]]
  let width = 0
  let height = 0
  let lastProgress = -1

  function pose(progress) {
    const endIndex = cameraFrames.findIndex((item, index) => index > 0 && item.time >= progress)
    const end = cameraFrames[endIndex]
    const start = cameraFrames[endIndex - 1]
    const mix = fadeBetween(progress, start.time, end.time)
    const spread = start.spread + (end.spread - start.spread) * mix
    const fillMotion = fadeBetween(progress, 0.105, 0.38) * (1 - fadeBetween(progress, 0.55, 0.77))
    const blueFillMotion = fadeBetween(progress, 0.16, 0.40) * (1 - fadeBetween(progress, 0.55, 0.77))

    applyPose(phone, start.phone, end.phone, mix)
    applyPose(ring, start.ring, end.ring, mix)
    const phoneEntrance = fadeBetween(progress, 0.025, 0.23)
    phone.scale.multiplyScalar(phoneEntrance)
    phone.visible = phoneEntrance > 0 && progress < 0.82
    phone.position.x *= Math.min(1, camera.aspect / 0.96)

    for (const { mesh, angle, direction, cut } of segments) {
      mesh.position.set(-Math.sin(angle) * spread, Math.cos(angle) * spread, 0)
      const fillShift = direction === 1 ? 1.10 * fillMotion : 0.78 * blueFillMotion
      cut.value = logoFillCut * direction - fillShift
    }

    scene.updateMatrixWorld(true)
    if (phone.visible) {
      const frontOfRing = Math.max(...segments.map(({ mesh }) => depthEdge(segmentBounds, mesh.matrixWorld, 1)))
      const backOfPhone = depthEdge(phoneBounds, phone.matrixWorld, -1)
      const correction = frontOfRing + depthClearance - backOfPhone
      if (correction > 0) {
        // 以倒角后的实际外缘为准，手机始终与最近的环段保留间隙。
        phone.position.z += correction
        phone.updateMatrixWorld()
      }
    }
  }

  function frameCamera() {
    let tangent = 0
    // 固定焦距前检查整段镜头，避免某些中间姿态被画布裁掉。
    for (let index = 0; index <= 30; index += 1) {
      pose(index / 30)
      const boxes = phone.visible ? fullFrameBoxes : ringFrameBoxes
      tangent = Math.max(tangent, frameTangent(boxes, corner, camera))
    }
    tangent = Math.max(7.6 / (2 * cameraDistance), tangent * 1.028)
    camera.fov = 2 * Math.atan(tangent) * 180 / Math.PI
    camera.updateProjectionMatrix()
    const frameWidth = 2 * cameraDistance * tangent * camera.aspect
    host.style.setProperty('--poster-width', (8 / frameWidth * 100) + '%')
  }

  function draw(progress, force = false) {
    const nextWidth = host.clientWidth
    const nextHeight = host.clientHeight
    if (!nextWidth || !nextHeight) return
    if (width === nextWidth && height === nextHeight && lastProgress === progress && !force) return
    if (width !== nextWidth || height !== nextHeight) {
      width = nextWidth
      height = nextHeight
      camera.aspect = width / height
      renderer.setSize(width, height, false)
      frameCamera()
      for (const callout of callouts) {
        const { element } = callout
        callout.centerX = element.offsetLeft + element.offsetWidth / 2
        callout.centerY = element.offsetTop + element.offsetHeight / 2
      }
    }
    lastProgress = progress
    pose(progress)

    // 将截图中数据的像素坐标投影到页面，卡片从相应数字的位置移出。
    if (progress > 0.25 && progress < 0.57) {
      for (const callout of callouts) {
        const [x, y] = callout.pixel
        anchor.set((x / screenSize.width - 0.5) * screenWidth, (0.5 - y / screenSize.height) * screenHeight, screenDepth)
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
