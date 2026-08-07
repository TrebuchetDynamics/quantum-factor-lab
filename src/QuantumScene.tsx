import { useEffect, useRef } from 'react'
import * as THREE from 'three'

type QuantumSceneProps = {
  step: number
  reducedMotion: boolean
}

const mint = new THREE.Color('#a8ffd1')
const amber = new THREE.Color('#ffc86b')
const blue = new THREE.Color('#75bfff')

function glowMaterial(color: THREE.Color, opacity = 1) {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 1.8,
    metalness: 0.15,
    roughness: 0.25,
    transparent: opacity < 1,
    opacity,
  })
}

function addOrb(group: THREE.Group, position: THREE.Vector3, radius: number, color: THREE.Color) {
  const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, 3), glowMaterial(color))
  orb.position.copy(position)
  group.add(orb)

  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.65, 24, 24),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.06, side: THREE.BackSide }),
  )
  orb.add(halo)
  return orb
}

function addQubit(group: THREE.Group, position: THREE.Vector3) {
  const qubit = new THREE.Group()
  qubit.position.copy(position)

  qubit.add(new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 20, 14),
    new THREE.MeshBasicMaterial({ color: mint, wireframe: true, transparent: true, opacity: 0.3 }),
  ))

  const axes = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-0.68, 0, 0), new THREE.Vector3(0.68, 0, 0),
      new THREE.Vector3(0, -0.68, 0), new THREE.Vector3(0, 0.68, 0),
      new THREE.Vector3(0, 0, -0.68), new THREE.Vector3(0, 0, 0.68),
    ]),
    new THREE.LineBasicMaterial({ color: '#668c7c', transparent: true, opacity: 0.38 }),
  )
  qubit.add(axes)

  qubit.add(new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 0.68, amber, 0.16, 0.09))
  group.add(qubit)
}

function buildStep(group: THREE.Group, step: number) {
  if (step === 0) {
    const core = addOrb(group, new THREE.Vector3(), 1.1, mint)
    const shell = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.65, 1)),
      new THREE.LineBasicMaterial({ color: mint, transparent: true, opacity: 0.22 }),
    )
    group.add(shell)
    core.userData.spin = -0.0015
    return
  }

  if (step === 1) {
    [-2.1, -0.7, 0.7, 2.1].forEach((x) => addQubit(group, new THREE.Vector3(x, 0, 0)))
    const registerLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-2.65, -0.95, 0), new THREE.Vector3(2.65, -0.95, 0)]),
      new THREE.LineBasicMaterial({ color: mint, transparent: true, opacity: 0.25 }),
    )
    group.add(registerLine)
    return
  }

  if (step === 2) {
    addOrb(group, new THREE.Vector3(-1.45, 0, 0), 0.72, blue)
    addOrb(group, new THREE.Vector3(1.45, 0, 0), 0.72, mint)
    const bridge = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.72, 0, 0), new THREE.Vector3(0.72, 0, 0)]),
      new THREE.LineBasicMaterial({ color: mint, transparent: true, opacity: 0.5 }),
    )
    group.add(bridge)
    return
  }

  if (step === 3) {
    const points: THREE.Vector3[] = []
    ;[1, 2, 4, 8].forEach((_, index) => {
      const angle = index * Math.PI * 0.5 - Math.PI * 0.25
      const position = new THREE.Vector3(Math.cos(angle) * 1.85, Math.sin(angle) * 1.85, index * 0.16 - 0.24)
      points.push(position)
      addOrb(group, position, 0.38, index === 0 ? amber : mint)
    })
    points.push(points[0])
    group.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({ color: mint, transparent: true, opacity: 0.35 }),
    ))
    return
  }

  if (step === 4) {
    const points: THREE.Vector3[] = []
    for (let i = 0; i < 128; i += 1) {
      const angle = (i / 128) * Math.PI * 2
      const peak = Math.pow(Math.abs(Math.cos(angle * 2)), 14)
      const radius = 1.25 + peak * 1.15
      points.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, Math.sin(angle * 8) * 0.12))
    }
    group.add(new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({ color: mint, transparent: true, opacity: 0.8 }),
    ))
    for (let i = 0; i < 4; i += 1) {
      const angle = i * Math.PI * 0.5
      addOrb(group, new THREE.Vector3(Math.cos(angle) * 2.4, Math.sin(angle) * 2.4, 0), 0.24, amber)
    }
    return
  }

  const left = addOrb(group, new THREE.Vector3(-1.2, 0, 0), 0.88, mint)
  const right = addOrb(group, new THREE.Vector3(1.2, 0, 0), 0.88, amber)
  left.userData.drift = -1
  right.userData.drift = 1
}

export default function QuantumScene({ step, reducedMotion }: QuantumSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
    camera.position.set(0, 0, 7.4)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    host.appendChild(renderer.domElement)

    scene.add(new THREE.AmbientLight('#b7dfd0', 1.2))
    const light = new THREE.PointLight('#a8ffd1', 18, 18)
    light.position.set(2, 3, 5)
    scene.add(light)

    const field = new THREE.Group()
    buildStep(field, step)
    scene.add(field)

    const orbit = new THREE.Mesh(
      new THREE.TorusGeometry(2.85, 0.008, 6, 180),
      new THREE.MeshBasicMaterial({ color: '#42645a', transparent: true, opacity: 0.42 }),
    )
    orbit.rotation.x = 1.2
    orbit.rotation.y = 0.4
    scene.add(orbit)

    const starPositions = new Float32Array(180 * 3)
    for (let i = 0; i < starPositions.length; i += 3) {
      const angle = i * 2.41
      const radius = 3.4 + (i % 17) * 0.12
      starPositions[i] = Math.cos(angle) * radius
      starPositions[i + 1] = Math.sin(angle * 1.3) * radius * 0.65
      starPositions[i + 2] = -1 - (i % 11) * 0.25
    }
    const starsGeometry = new THREE.BufferGeometry()
    starsGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
    const stars = new THREE.Points(
      starsGeometry,
      new THREE.PointsMaterial({ color: '#8ce5be', size: 0.018, transparent: true, opacity: 0.55 }),
    )
    scene.add(stars)

    let pointerX = 0
    let pointerY = 0
    const onPointerMove = (event: PointerEvent) => {
      const bounds = host.getBoundingClientRect()
      pointerX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.35
      pointerY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.22
    }
    host.addEventListener('pointermove', onPointerMove)

    const resize = () => {
      const { width, height } = host.getBoundingClientRect()
      renderer.setSize(width, height, false)
      camera.aspect = width / Math.max(height, 1)
      camera.updateProjectionMatrix()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(host)
    resize()

    let frame = 0
    const clock = new THREE.Clock()
    const render = () => {
      const time = clock.getElapsedTime()
      if (!reducedMotion) {
        field.rotation.y += (pointerX - field.rotation.y) * 0.035
        field.rotation.x += (-pointerY - field.rotation.x) * 0.035
        orbit.rotation.z = time * 0.06
        stars.rotation.z = time * -0.008
        field.children.forEach((child, index) => {
          if (child instanceof THREE.Mesh) child.position.y += Math.sin(time * 1.2 + index) * 0.0008
        })
      }
      renderer.render(scene, camera)
      frame = requestAnimationFrame(render)
    }
    render()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      host.removeEventListener('pointermove', onPointerMove)
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.Points) {
          object.geometry.dispose()
          const materials = Array.isArray(object.material) ? object.material : [object.material]
          materials.forEach((material) => material.dispose())
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [step, reducedMotion])

  return <div ref={hostRef} className="quantum-scene" aria-hidden="true" />
}
