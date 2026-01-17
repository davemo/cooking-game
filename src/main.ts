// Stonekettle - Dwarven Foraging & Cooking Game
import * as THREE from 'three'

console.log('Stonekettle initializing...')

// Scene setup
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x1a1a2e)

// OrthographicCamera for isometric 2D rendering
const aspect = window.innerWidth / window.innerHeight
const viewSize = 10
const camera = new THREE.OrthographicCamera(
  -viewSize * aspect,
  viewSize * aspect,
  viewSize,
  -viewSize,
  0.1,
  1000
)
camera.position.set(0, 0, 10)
camera.lookAt(0, 0, 0)

// Renderer setup
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(window.devicePixelRatio)

const app = document.getElementById('app')
if (app) {
  app.appendChild(renderer.domElement)
}

// Add a test shape to verify rendering works
const geometry = new THREE.PlaneGeometry(4, 4)
const material = new THREE.MeshBasicMaterial({ color: 0x4a4a6a })
const testPlane = new THREE.Mesh(geometry, material)
scene.add(testPlane)

// Handle window resize
window.addEventListener('resize', () => {
  const newAspect = window.innerWidth / window.innerHeight
  camera.left = -viewSize * newAspect
  camera.right = viewSize * newAspect
  camera.top = viewSize
  camera.bottom = -viewSize
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

// Animation loop
function animate() {
  requestAnimationFrame(animate)
  renderer.render(scene, camera)
}

animate()

console.log('Stonekettle ready - Three.js scene initialized with OrthographicCamera')
