// Stonekettle - Dwarven Foraging & Cooking Game
import * as THREE from 'three'
import { zones, getEdgeDirection, type ZoneId, type Zone } from './game/data/zones'

console.log('Stonekettle initializing...')

// Isometric tile dimensions (2:1 ratio for diamond shape)
const TILE_WIDTH = 64
const TILE_HEIGHT = 32

// Grid size
const GRID_SIZE = 7 // 7x7 grid

// Current zone state
let currentZoneId: ZoneId = 'kitchen'
let currentZone: Zone = zones[currentZoneId]

// Convert grid coordinates to screen (isometric) coordinates
function gridToScreen(gridX: number, gridY: number): { x: number; y: number } {
  return {
    x: (gridX - gridY) * (TILE_WIDTH / 2),
    y: (gridX + gridY) * (TILE_HEIGHT / 2)
  }
}

// Scene setup
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x1a1a2e)

// OrthographicCamera for isometric 2D rendering
// Use pixel-based view size for precise tile rendering
const viewSize = 300
const aspect = window.innerWidth / window.innerHeight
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

// Create isometric diamond tile geometry
function createDiamondGeometry(): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry()

  // Diamond shape vertices (top, right, bottom, left)
  const halfW = TILE_WIDTH / 2
  const halfH = TILE_HEIGHT / 2

  const vertices = new Float32Array([
    // Triangle 1: top, right, bottom
    0, halfH, 0,      // top
    halfW, 0, 0,      // right
    0, -halfH, 0,     // bottom
    // Triangle 2: top, bottom, left
    0, halfH, 0,      // top
    0, -halfH, 0,     // bottom
    -halfW, 0, 0      // left
  ])

  geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3))
  return geometry
}

// Create the isometric grid group
const gridGroup = new THREE.Group()
scene.add(gridGroup)

// Center offset: shift grid so center tile is at origin
const centerOffset = (GRID_SIZE - 1) / 2

// Build the grid for the current zone
function buildZoneGrid(zone: Zone): void {
  // Clear existing grid
  while (gridGroup.children.length > 0) {
    const child = gridGroup.children[0]
    gridGroup.remove(child)
    if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments) {
      child.geometry.dispose()
      if (child.material instanceof THREE.Material) {
        child.material.dispose()
      }
    }
  }

  const tileColors = zone.colors

  for (let gx = 0; gx < GRID_SIZE; gx++) {
    for (let gy = 0; gy < GRID_SIZE; gy++) {
      // Get screen position for this grid cell
      const screenPos = gridToScreen(gx - centerOffset, gy - centerOffset)

      // Create diamond tile
      const geometry = createDiamondGeometry()
      const colorIndex = (gx + gy) % tileColors.length

      // Check if this tile is on an edge with a connection
      const edgeDir = getEdgeDirection(gx, gy, GRID_SIZE)
      const hasConnection = edgeDir && zone.connections[edgeDir]

      // Edge tiles with connections get a brighter/highlighted color
      let tileColor = tileColors[colorIndex]
      if (hasConnection) {
        // Brighten the color for navigable edges
        const color = new THREE.Color(tileColor)
        color.offsetHSL(0, 0, 0.15) // Increase lightness
        tileColor = color.getHex()
      }

      const material = new THREE.MeshBasicMaterial({
        color: tileColor,
        side: THREE.DoubleSide
      })
      const tile = new THREE.Mesh(geometry, material)

      // Position tile
      tile.position.set(screenPos.x, -screenPos.y, 0) // Negate y for proper isometric orientation

      // Store grid coordinates and edge info for later use
      tile.userData = {
        gridX: gx,
        gridY: gy,
        isEdge: !!hasConnection,
        edgeDirection: edgeDir,
        originalColor: tileColor
      }

      gridGroup.add(tile)

      // Add tile border for definition
      const edgeGeometry = new THREE.BufferGeometry()
      const halfW = TILE_WIDTH / 2
      const halfH = TILE_HEIGHT / 2
      const edgeVertices = new Float32Array([
        0, halfH, 0,
        halfW, 0, 0,
        halfW, 0, 0,
        0, -halfH, 0,
        0, -halfH, 0,
        -halfW, 0, 0,
        -halfW, 0, 0,
        0, halfH, 0
      ])
      edgeGeometry.setAttribute('position', new THREE.BufferAttribute(edgeVertices, 3))
      const edgeMaterial = new THREE.LineBasicMaterial({ color: zone.borderColor, linewidth: 1 })
      const edge = new THREE.LineSegments(edgeGeometry, edgeMaterial)
      edge.position.set(screenPos.x, -screenPos.y, 0.01) // Slightly in front
      gridGroup.add(edge)
    }
  }
}

// Zone indicator UI element
const zoneIndicator = document.getElementById('zone-indicator')

// Navigate to a new zone
function navigateToZone(zoneId: ZoneId): void {
  if (zoneId === currentZoneId) return

  console.log(`Navigating from ${currentZone.name} to ${zones[zoneId].name}`)

  currentZoneId = zoneId
  currentZone = zones[zoneId]
  selectedTile = null

  buildZoneGrid(currentZone)

  // Update zone indicator
  if (zoneIndicator) {
    zoneIndicator.textContent = currentZone.name
  }

  console.log(`Now in: ${currentZone.name}`)
}

// Initial grid build
buildZoneGrid(currentZone)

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

// Raycaster for click detection
const raycaster = new THREE.Raycaster()
const mouse = new THREE.Vector2()

// Track currently selected tile for visual feedback
let selectedTile: THREE.Mesh | null = null
const highlightColor = 0xffffff // White highlight for selection

// Handle click events
renderer.domElement.addEventListener('click', (event: MouseEvent) => {
  // Convert mouse position to normalized device coordinates (-1 to +1)
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1

  // Update raycaster with camera and mouse position
  raycaster.setFromCamera(mouse, camera)

  // Get all tile meshes (filter out edge lines)
  const tileMeshes = gridGroup.children.filter(
    (child): child is THREE.Mesh => child instanceof THREE.Mesh
  )

  // Find intersections
  const intersects = raycaster.intersectObjects(tileMeshes)

  if (intersects.length > 0) {
    const clickedTile = intersects[0].object as THREE.Mesh
    const { gridX, gridY, isEdge, edgeDirection, originalColor } = clickedTile.userData

    // Check if this is an edge tile that should trigger navigation
    if (isEdge && edgeDirection) {
      const targetZone = currentZone.connections[edgeDirection as keyof Zone['connections']]
      if (targetZone) {
        navigateToZone(targetZone)
        return
      }
    }

    // Reset previous selection to its original color
    if (selectedTile && selectedTile !== clickedTile) {
      const prevOriginalColor = selectedTile.userData.originalColor
      ;(selectedTile.material as THREE.MeshBasicMaterial).color.setHex(prevOriginalColor)
    }

    // Highlight clicked tile
    ;(clickedTile.material as THREE.MeshBasicMaterial).color.setHex(highlightColor)
    selectedTile = clickedTile

    console.log(`Tile clicked: (${gridX}, ${gridY}) in ${currentZone.name}`)
  }
})

// Animation loop
function animate() {
  requestAnimationFrame(animate)
  renderer.render(scene, camera)
}

animate()

console.log(`Stonekettle ready - Starting in ${currentZone.name} (${GRID_SIZE}x${GRID_SIZE} grid)`)
