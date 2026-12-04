import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'

const portraitPath = '/images/mohammed-portrait-original.png'
const textVertexShader = `
  attribute vec3 aTextPosition;
  attribute vec3 aPhotoPosition;
  attribute vec3 aTextColor;
  attribute vec3 aPhotoColor;
  attribute vec3 aDrift;
  attribute float aSeed;
  uniform float uMorph;
  uniform float uScatter;
  uniform float uPointSize;
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vOpacity;

  void main() {
    float morph = smoothstep(0.0, 1.0, uMorph);
    vec3 position = mix(aTextPosition, aPhotoPosition, morph);
    float flow = 0.35 + 0.65 * sin(morph * 3.14159265);
    float spin = aSeed * 2.8 + uScatter * 1.7;
    mat2 rotation = mat2(cos(spin), -sin(spin), sin(spin), cos(spin));
    position.xy = mix(position.xy, rotation * position.xy, min(uScatter * 0.22, 0.3));
    position += aDrift * uScatter * flow;
    position.z += sin(aSeed * 38.0 + morph * 12.0) * uScatter * 0.12;

    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewPosition;
    gl_PointSize = uPointSize * (300.0 / max(1.0, -viewPosition.z));
    vColor = mix(aTextColor, aPhotoColor, morph);
    vOpacity = uOpacity;
  }
`

const textFragmentShader = `
  varying vec3 vColor;
  varying float vOpacity;

  void main() {
    vec2 point = gl_PointCoord * 2.0 - 1.0;
    float radius = length(point);
    if (radius > 1.0) discard;

    float depth = sqrt(max(0.0, 1.0 - dot(point, point)));
    vec3 normal = normalize(vec3(point, depth));
    vec3 light = normalize(vec3(-0.45, 0.65, 0.8));
    float diffuse = max(dot(normal, light), 0.0);
    float specular = pow(max(dot(reflect(-light, normal), vec3(0.0, 0.0, 1.0)), 0.0), 18.0);
    float edge = 1.0 - smoothstep(0.72, 1.0, radius);
    vec3 color = vColor * (0.62 + diffuse * 0.48) + vec3(0.32, 0.52, 0.9) * specular * 0.42;
    gl_FragColor = vec4(color, edge * vOpacity);
  }
`

const portraitVertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const portraitFragmentShader = `
  uniform sampler2D uMap;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec4 portrait = texture2D(uMap, vUv);
    if (portrait.a < 0.01) discard;

    float radius = length((vUv - 0.5) * 2.0);
    float rim = smoothstep(0.77, 0.86, radius) * (1.0 - smoothstep(0.86, 0.89, radius));
    float light = 0.96 + 0.06 * (1.0 - radius) + 0.02 * (0.5 - vUv.x);
    vec3 cyanRim = vec3(0.16, 0.62, 0.76) * rim * 0.18;
    gl_FragColor = vec4(portrait.rgb * light + cyanRim, portrait.a * uOpacity);
    #include <colorspace_fragment>
  }
`

function fractional(value) {
  return value - Math.floor(value)
}

function createPortraitTexture(image) {
  const width = image.naturalWidth || image.width
  const height = image.naturalHeight || image.height
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Unable to prepare the portfolio portrait texture.')

  context.beginPath()
  context.arc(width / 2, height / 2, Math.min(width, height) * 0.44, 0, Math.PI * 2)
  context.clip()
  context.drawImage(image, 0, 0, width, height)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.minFilter = THREE.LinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.generateMipmaps = false
  return texture
}

function createParticleGeometry(image) {
  const width = image.naturalWidth || image.width
  const height = image.naturalHeight || image.height
  const imageCanvas = document.createElement('canvas')
  imageCanvas.width = width
  imageCanvas.height = height
  const imageContext = imageCanvas.getContext('2d', { willReadFrequently: true })
  if (!imageContext) throw new Error('Unable to sample the portfolio portrait.')
  imageContext.drawImage(image, 0, 0, width, height)
  const photoPixels = imageContext.getImageData(0, 0, width, height).data

  const textCanvas = document.createElement('canvas')
  textCanvas.width = 1400
  textCanvas.height = 520
  const textContext = textCanvas.getContext('2d', { willReadFrequently: true })
  if (!textContext) throw new Error('Unable to sample the opening quote.')
  textContext.textAlign = 'center'
  textContext.textBaseline = 'middle'
  textContext.fillStyle = '#fff'
  textContext.font = '900 148px Arial, sans-serif'
  textContext.fillText('STAY HUNGRY.', 700, 145, 1320)
  textContext.fillText('STAY FOOLISH.', 700, 310, 1320)
  textContext.font = '700 52px Arial, sans-serif'
  textContext.fillText('— Steve Jobs', 700, 450, 900)
  const textPixels = textContext.getImageData(0, 0, textCanvas.width, textCanvas.height).data

  const textSamples = []
  for (let y = 0; y < textCanvas.height; y += 3) {
    for (let x = 0; x < textCanvas.width; x += 3) {
      if (textPixels[(y * textCanvas.width + x) * 4 + 3] > 120) {
        textSamples.push([x, y])
      }
    }
  }

  const photoSamples = []
  const sampleStep = 3
  const portraitRadius = Math.min(width, height) * 0.44
  const portraitRadiusSquared = portraitRadius * portraitRadius
  for (let y = 0; y < height; y += sampleStep) {
    for (let x = 0; x < width; x += sampleStep) {
      const offsetX = x - width / 2
      const offsetY = y - height / 2
      if (offsetX * offsetX + offsetY * offsetY > portraitRadiusSquared) continue
      const pixel = (y * width + x) * 4
      photoSamples.push({
        x,
        y,
        color: [
          photoPixels[pixel] / 255,
          photoPixels[pixel + 1] / 255,
          photoPixels[pixel + 2] / 255,
        ],
      })
    }
  }

  if (!textSamples.length || !photoSamples.length) {
    throw new Error('The quote or portrait did not produce any morph particles.')
  }

  const count = photoSamples.length
  const textPositions = new Float32Array(count * 3)
  const photoPositions = new Float32Array(count * 3)
  const textColors = new Float32Array(count * 3)
  const photoColors = new Float32Array(count * 3)
  const drift = new Float32Array(count * 3)
  const seeds = new Float32Array(count)
  const imageHeight = 3.25
  const imageWidth = imageHeight * width / height
  const textWidth = 6.1
  const textHeight = 2.35

  for (let index = 0; index < count; index += 1) {
    const textSample = textSamples[Math.floor(index * textSamples.length / count) % textSamples.length]
    const photoSample = photoSamples[index]
    const seed = fractional(Math.sin((index + 1) * 12.9898) * 43758.5453)
    const seed2 = fractional(Math.sin((index + 1) * 78.233) * 19341.271)
    const seed3 = fractional(Math.sin((index + 1) * 39.425) * 9623.127)
    const textOffset = index * 3
    const textX = textSample[0] / textCanvas.width
    const textY = textSample[1] / textCanvas.height
    const photoX = photoSample.x / width
    const photoY = photoSample.y / height

    textPositions[textOffset] = (textX - 0.5) * textWidth
    textPositions[textOffset + 1] = (0.5 - textY) * textHeight
    textPositions[textOffset + 2] = (seed - 0.5) * 0.22
    photoPositions[textOffset] = (photoX - 0.5) * imageWidth
    photoPositions[textOffset + 1] = (0.5 - photoY) * imageHeight
    photoPositions[textOffset + 2] = (seed - 0.5) * 0.035

    const metallic = 0.58 + 0.28 * textX + 0.08 * Math.sin(textY * 18)
    textColors[textOffset] = metallic * 0.76
    textColors[textOffset + 1] = metallic * 0.89
    textColors[textOffset + 2] = Math.min(1, metallic * 1.16)
    photoColors.set(photoSample.color, textOffset)

    const angle = seed2 * Math.PI * 2
    const elevation = seed3 * 2 - 1
    const radius = Math.sqrt(1 - elevation * elevation)
    drift[textOffset] = Math.cos(angle) * radius
    drift[textOffset + 1] = elevation
    drift[textOffset + 2] = Math.sin(angle) * radius
    seeds[index] = seed
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(textPositions, 3))
  geometry.setAttribute('aTextPosition', new THREE.BufferAttribute(textPositions, 3))
  geometry.setAttribute('aPhotoPosition', new THREE.BufferAttribute(photoPositions, 3))
  geometry.setAttribute('aTextColor', new THREE.BufferAttribute(textColors, 3))
  geometry.setAttribute('aPhotoColor', new THREE.BufferAttribute(photoColors, 3))
  geometry.setAttribute('aDrift', new THREE.BufferAttribute(drift, 3))
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
  geometry.computeBoundingSphere()

  return { geometry, imageWidth, imageHeight }
}

function ParticleScene({ onComplete, onParticlesBegin, onSceneReady }) {
  const loadedTexture = useLoader(THREE.TextureLoader, portraitPath)
  const { camera, pointer } = useThree()
  const sceneRef = useRef()
  const portraitMaterialRef = useRef()
  const outerOrbitRef = useRef()
  const innerOrbitRef = useRef()
  const thirdOrbitRef = useRef()
  const { geometry, imageWidth, imageHeight } = useMemo(
    () => createParticleGeometry(loadedTexture.image),
    [loadedTexture],
  )
  const texture = useMemo(() => createPortraitTexture(loadedTexture.image), [loadedTexture])
  const portraitUniforms = useMemo(
    () => ({ uMap: { value: texture }, uOpacity: { value: 0 } }),
    [texture],
  )
  const particleMaterial = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      uMorph: { value: 0 },
      uScatter: { value: 0 },
      uPointSize: { value: 0.055 },
      uOpacity: { value: 1 },
    },
    vertexShader: textVertexShader,
    fragmentShader: textFragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    toneMapped: false,
  }), [])

  useEffect(() => () => texture.dispose(), [texture])

  useEffect(() => {
    const timeline = gsap.timeline({ onComplete })
    timeline.call(onSceneReady, [], 0)
    timeline.to(camera.position, { z: 7.1, duration: 2.5, ease: 'power2.inOut' }, 0)
    timeline.to(camera.position, { z: 8.6, duration: 3.8, ease: 'power3.out' }, 2.5)
    timeline.call(onParticlesBegin, [], 2.45)
    timeline.to(particleMaterial.uniforms.uScatter, { value: 1.15, duration: 1.1, ease: 'power2.out' }, 2.45)
    timeline.to(particleMaterial.uniforms.uMorph, { value: 1, duration: 3.4, ease: 'power3.inOut' }, 2.8)
    timeline.to(particleMaterial.uniforms.uScatter, { value: 0, duration: 2.2, ease: 'power2.inOut' }, 3.8)
    timeline.to(portraitMaterialRef.current.uniforms.uOpacity, { value: 1, duration: 1.25, ease: 'power2.out' }, 5.55)
    timeline.to(particleMaterial.uniforms.uOpacity, { value: 0.28, duration: 1.3, ease: 'power2.out' }, 5.55)
    return () => timeline.kill()
  }, [camera, onComplete, onParticlesBegin, onSceneReady, particleMaterial])

  useFrame((_, delta) => {
    if (!sceneRef.current) return
    sceneRef.current.rotation.y += (pointer.x * 0.052 - sceneRef.current.rotation.y) * 0.025
    sceneRef.current.rotation.x += (-pointer.y * 0.04 - sceneRef.current.rotation.x) * 0.025
    sceneRef.current.position.x += (pointer.x * 0.08 - sceneRef.current.position.x) * 0.025
    sceneRef.current.position.y += (pointer.y * 0.055 - sceneRef.current.position.y) * 0.025
    if (outerOrbitRef.current) outerOrbitRef.current.rotation.z += delta * 0.12
    if (innerOrbitRef.current) innerOrbitRef.current.rotation.z -= delta * 0.18
    if (thirdOrbitRef.current) thirdOrbitRef.current.rotation.z += delta * 0.075
  })

  return (
    <group ref={sceneRef}>
      <group ref={outerOrbitRef} position={[0, 0, -0.14]} rotation={[0.9, 0.34, -0.2]}>
        <mesh>
          <torusGeometry args={[1.82, 0.006, 6, 112]} />
          <meshBasicMaterial color="#65d9ee" transparent opacity={0.28} depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh position={[1.82, 0, 0]}>
          <sphereGeometry args={[0.022, 8, 8]} />
          <meshBasicMaterial color="#b4f7ff" transparent opacity={0.88} toneMapped={false} />
        </mesh>
        <mesh position={[-1.82, 0, 0]}>
          <sphereGeometry args={[0.015, 8, 8]} />
          <meshBasicMaterial color="#64d8f0" transparent opacity={0.72} toneMapped={false} />
        </mesh>
      </group>
      <group ref={innerOrbitRef} position={[0, 0, -0.18]} rotation={[1.18, -0.48, 0.32]}>
        <mesh>
          <torusGeometry args={[1.98, 0.004, 6, 112]} />
          <meshBasicMaterial color="#8bbcff" transparent opacity={0.16} depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh position={[0, 1.98, 0]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshBasicMaterial color="#8cecff" transparent opacity={0.78} toneMapped={false} />
        </mesh>
      </group>
      <group ref={thirdOrbitRef} position={[0, 0, -0.22]} rotation={[1.48, 0.72, 0.1]}>
        <mesh>
          <torusGeometry args={[1.72, 0.003, 5, 96]} />
          <meshBasicMaterial color="#4fcadf" transparent opacity={0.12} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
      <mesh position={[0, 0, -0.08]}>
        <planeGeometry args={[imageWidth, imageHeight]} />
        <shaderMaterial
          ref={portraitMaterialRef}
          uniforms={portraitUniforms}
          vertexShader={portraitVertexShader}
          fragmentShader={portraitFragmentShader}
          transparent
          depthWrite
          toneMapped={false}
        />
      </mesh>
      <points geometry={geometry} material={particleMaterial} frustumCulled={false} />
    </group>
  )
}

export default function HeroParticleScene({ onComplete, onParticlesBegin, onSceneReady, fallback }) {
  return (
    <Canvas
      className="hero-particle-canvas"
      camera={{ position: [0, 0, 9.5], fov: 42, near: 0.1, far: 40 }}
      dpr={[1, 1.35]}
      gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
      fallback={fallback}
    >
      <ParticleScene
        onComplete={onComplete}
        onParticlesBegin={onParticlesBegin}
        onSceneReady={onSceneReady}
      />
    </Canvas>
  )
}
