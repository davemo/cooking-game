// Stonekettle - Dwarven Foraging & Cooking Game
import * as THREE from 'three'
import { zones, getEdgeDirection, type ZoneId, type Zone } from './game/data/zones'
import { generateIngredientSpawns, type Ingredient } from './game/data/ingredients'
import { findRecipe, DWARF_SLOP, checkAndMarkDiscovery, getDiscoveredCount, getTotalRecipeCount } from './game/data/recipes'

console.log('Stonekettle initializing...')

// Inventory system
const MAX_INVENTORY_SIZE = 8
const inventory: Ingredient[] = []

// Update inventory UI
function updateInventoryUI(): void {
  const inventorySlots = document.querySelectorAll('.inventory-slot')
  inventorySlots.forEach((slot, index) => {
    const slotEl = slot as HTMLElement
    if (index < inventory.length) {
      const item = inventory[index]
      slotEl.style.backgroundColor = `#${item.color.toString(16).padStart(6, '0')}`
      slotEl.title = item.name
      slotEl.textContent = ''
      // Show selection state
      if (selectedInventoryIndex === index) {
        slotEl.classList.add('selected')
      } else {
        slotEl.classList.remove('selected')
      }
    } else {
      slotEl.style.backgroundColor = '#2a2a3e'
      slotEl.title = 'Empty'
      slotEl.textContent = ''
      slotEl.classList.remove('selected')
    }
  })

  // Update count display
  const countEl = document.getElementById('inventory-count')
  if (countEl) {
    countEl.textContent = `${inventory.length}/${MAX_INVENTORY_SIZE}`
    // Show warning color when inventory is full
    if (inventory.length >= MAX_INVENTORY_SIZE) {
      countEl.classList.add('full')
    } else {
      countEl.classList.remove('full')
    }
  }
}

// Show inventory full feedback
function showInventoryFullFeedback(): void {
  const inventoryBar = document.getElementById('inventory-bar')
  if (inventoryBar) {
    // Trigger flash animation
    inventoryBar.classList.remove('full-flash')
    // Force reflow to restart animation
    void inventoryBar.offsetWidth
    inventoryBar.classList.add('full-flash')
  }
  console.log('Inventory full! Cannot gather more items.')
}

// Add ingredient to inventory
function addToInventory(ingredient: Ingredient): boolean {
  if (inventory.length >= MAX_INVENTORY_SIZE) {
    showInventoryFullFeedback()
    return false
  }
  inventory.push(ingredient)
  console.log(`Added ${ingredient.name} to inventory (${inventory.length}/${MAX_INVENTORY_SIZE})`)
  updateInventoryUI()
  return true
}

// Gather ingredient from node
function gatherIngredient(spawnIndex: number): void {
  const spawn = currentIngredientSpawns[spawnIndex]
  if (!spawn) return

  const success = addToInventory(spawn.ingredient)
  if (success) {
    // Remove the node from the scene
    ingredientGroup.remove(spawn.mesh)
    spawn.mesh.geometry.dispose()
    if (spawn.mesh.material instanceof THREE.Material) {
      spawn.mesh.material.dispose()
    }

    // Remove from spawns array
    currentIngredientSpawns.splice(spawnIndex, 1)

    console.log(`Gathered ${spawn.ingredient.name}!`)
  }
}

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
    // Triangle 1: top, right, bottom (counter-clockwise for front face toward +Z)
    0, halfH, 0,      // top
    0, -halfH, 0,     // bottom
    halfW, 0, 0,      // right
    // Triangle 2: top, left, bottom (counter-clockwise)
    0, halfH, 0,      // top
    -halfW, 0, 0,     // left
    0, -halfH, 0      // bottom
  ])

  // Normals facing +Z (toward camera)
  const normals = new Float32Array([
    0, 0, 1,  0, 0, 1,  0, 0, 1,  // Triangle 1
    0, 0, 1,  0, 0, 1,  0, 0, 1   // Triangle 2
  ])

  geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3))
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
  return geometry
}

// Create the isometric grid group
const gridGroup = new THREE.Group()
scene.add(gridGroup)

// Create ingredient nodes group (rendered on top of grid)
const ingredientGroup = new THREE.Group()
scene.add(ingredientGroup)

// Track current ingredient spawns for click detection
let currentIngredientSpawns: { ingredient: Ingredient, gridX: number, gridY: number, mesh: THREE.Mesh }[] = []

// Create circular geometry for ingredient nodes using Three.js built-in
function createIngredientGeometry(radius: number): THREE.CircleGeometry {
  return new THREE.CircleGeometry(radius, 16)
}

// Spawn ingredient nodes for a zone
function spawnIngredientNodes(zoneId: ZoneId): void {
  // Clear existing ingredient nodes
  while (ingredientGroup.children.length > 0) {
    const child = ingredientGroup.children[0]
    ingredientGroup.remove(child)
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose()
      if (child.material instanceof THREE.Material) {
        child.material.dispose()
      }
    }
  }
  currentIngredientSpawns = []

  // Kitchen has no foraging nodes
  if (zoneId === 'kitchen') {
    console.log('Kitchen zone - no ingredient nodes')
    return
  }

  const spawns = generateIngredientSpawns(zoneId, GRID_SIZE)
  console.log(`Spawning ${spawns.length} ingredient nodes in ${zones[zoneId].name}`)

  for (const spawn of spawns) {
    const screenPos = gridToScreen(spawn.gridX - centerOffset, spawn.gridY - centerOffset)

    // Create ingredient node sprite
    const radius = 12 // Node size
    const geometry = createIngredientGeometry(radius)
    const material = new THREE.MeshBasicMaterial({
      color: spawn.ingredient.color,
      side: THREE.DoubleSide
    })
    const node = new THREE.Mesh(geometry, material)

    // Position above tiles (higher z for reliable raycasting)
    node.position.set(screenPos.x, -screenPos.y, 1)
    // Rotate to face camera (camera looks down -Z, so circle should face +Z)
    // CircleGeometry faces +Z by default, which is correct for our camera

    // Store ingredient data for click detection
    node.userData = {
      isIngredient: true,
      ingredient: spawn.ingredient,
      gridX: spawn.gridX,
      gridY: spawn.gridY
    }

    ingredientGroup.add(node)
    currentIngredientSpawns.push({ ...spawn, mesh: node })

    console.log(`  - ${spawn.ingredient.name} at (${spawn.gridX}, ${spawn.gridY})`)
  }
}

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

// Crafting UI elements
const craftingUI = document.getElementById('crafting-ui')
const craftSlot0 = document.getElementById('craft-slot-0') as HTMLElement
const craftSlot1 = document.getElementById('craft-slot-1') as HTMLElement
const combineBtn = document.getElementById('combine-btn') as HTMLButtonElement
const craftingResult = document.getElementById('crafting-result')
const resultName = document.getElementById('result-name')
const resultGold = document.getElementById('result-gold')

// Crafting slots state (null = empty, Ingredient = filled)
const craftingSlots: (Ingredient | null)[] = [null, null]

// Track selected inventory slot for placing in crafting
let selectedInventoryIndex: number | null = null

// Update crafting UI visibility based on current zone
function updateCraftingUIVisibility(): void {
  if (craftingUI) {
    if (currentZoneId === 'kitchen') {
      craftingUI.classList.add('visible')
    } else {
      craftingUI.classList.remove('visible')
    }
  }
}

// Update crafting slots visual state
function updateCraftingSlots(): void {
  const slots = [craftSlot0, craftSlot1]
  slots.forEach((slotEl, index) => {
    const ingredient = craftingSlots[index]
    if (ingredient) {
      slotEl.style.backgroundColor = `#${ingredient.color.toString(16).padStart(6, '0')}`
      slotEl.classList.add('filled')
      slotEl.title = ingredient.name
    } else {
      slotEl.style.backgroundColor = '#2a2a3e'
      slotEl.classList.remove('filled')
      slotEl.title = 'Empty - Click to place ingredient'
    }
  })

  // Update combine button state
  if (combineBtn) {
    if (craftingSlots[0] && craftingSlots[1]) {
      combineBtn.classList.add('enabled')
    } else {
      combineBtn.classList.remove('enabled')
    }
  }
}

// Select an inventory item for placement
function selectInventoryItem(index: number): void {
  if (index >= inventory.length) return

  // Toggle selection if clicking same slot
  if (selectedInventoryIndex === index) {
    selectedInventoryIndex = null
    console.log('Deselected inventory item')
  } else {
    selectedInventoryIndex = index
    console.log(`Selected ${inventory[index].name} from inventory`)
  }
  updateInventoryUI()
}

// Place selected ingredient in crafting slot
function placeInCraftingSlot(slotIndex: number): void {
  // Hide any previous crafting result when modifying slots
  hideCraftingResult()

  // If slot already has ingredient, return it to inventory
  if (craftingSlots[slotIndex]) {
    const returnedIngredient = craftingSlots[slotIndex]!
    inventory.push(returnedIngredient)
    craftingSlots[slotIndex] = null
    console.log(`Returned ${returnedIngredient.name} to inventory`)
    updateInventoryUI()
    updateCraftingSlots()
  }

  // If no inventory item selected, nothing more to do
  if (selectedInventoryIndex === null) return

  // Get the selected ingredient
  const ingredient = inventory[selectedInventoryIndex]
  if (!ingredient) return

  // Remove from inventory and place in crafting slot
  inventory.splice(selectedInventoryIndex, 1)
  craftingSlots[slotIndex] = ingredient

  console.log(`Placed ${ingredient.name} in crafting slot ${slotIndex + 1}`)

  // Clear selection
  selectedInventoryIndex = null

  updateInventoryUI()
  updateCraftingSlots()
}

// Setup inventory click handlers
function setupInventoryClickHandlers(): void {
  const inventorySlots = document.querySelectorAll('.inventory-slot')
  inventorySlots.forEach((slot, index) => {
    slot.addEventListener('click', () => {
      // Only allow selection in Kitchen zone
      if (currentZoneId === 'kitchen') {
        selectInventoryItem(index)
      }
    })
  })
}

// Setup crafting slot click handlers
function setupCraftingClickHandlers(): void {
  if (craftSlot0) {
    craftSlot0.addEventListener('click', () => placeInCraftingSlot(0))
  }
  if (craftSlot1) {
    craftSlot1.addEventListener('click', () => placeInCraftingSlot(1))
  }
}

// Show crafting result
function showCraftingResult(name: string, goldValue: number, isSlop: boolean): void {
  if (craftingResult && resultName && resultGold) {
    resultName.textContent = name
    resultGold.textContent = `${goldValue} gold`
    craftingResult.classList.add('visible')
    if (isSlop) {
      craftingResult.classList.add('slop')
    } else {
      craftingResult.classList.remove('slop')
    }
  }
}

// Hide crafting result
function hideCraftingResult(): void {
  if (craftingResult) {
    craftingResult.classList.remove('visible')
    craftingResult.classList.remove('slop')
  }
}

// Discovery overlay elements
const discoveryOverlay = document.getElementById('discovery-overlay')
const discoveryDish = document.getElementById('discovery-dish')
const discoveryCount = document.getElementById('discovery-count')

// Show new recipe discovery feedback
function showDiscoveryFeedback(dishName: string): void {
  if (discoveryOverlay && discoveryDish && discoveryCount) {
    discoveryDish.textContent = dishName
    discoveryCount.textContent = `${getDiscoveredCount()}/${getTotalRecipeCount()} recipes discovered`

    // Reset and trigger animation
    discoveryOverlay.classList.remove('visible')
    void discoveryOverlay.offsetWidth // Force reflow
    discoveryOverlay.classList.add('visible')

    // Auto-hide after animation
    setTimeout(() => {
      discoveryOverlay.classList.remove('visible')
    }, 2000)

    console.log(`NEW RECIPE DISCOVERED: ${dishName} (${getDiscoveredCount()}/${getTotalRecipeCount()})`)
  }
}

// Combine ingredients in crafting slots
function combineIngredients(): void {
  const ingredient1 = craftingSlots[0]
  const ingredient2 = craftingSlots[1]

  if (!ingredient1 || !ingredient2) {
    console.log('Cannot combine: need ingredients in both slots')
    return
  }

  // Look up the recipe
  const recipe = findRecipe(ingredient1.id, ingredient2.id)

  if (recipe) {
    // Valid recipe found!
    console.log(`Crafted: ${recipe.name} (${recipe.goldValue} gold)`)
    showCraftingResult(recipe.name, recipe.goldValue, false)

    // Check if this is a new discovery
    const isNewDiscovery = checkAndMarkDiscovery(recipe.id)
    if (isNewDiscovery) {
      showDiscoveryFeedback(recipe.name)
    }
  } else {
    // No valid recipe - produce Dwarf Slop
    console.log(`No recipe found for ${ingredient1.name} + ${ingredient2.name} - made ${DWARF_SLOP.name}`)
    showCraftingResult(DWARF_SLOP.name, DWARF_SLOP.goldValue, true)
  }

  // Clear crafting slots (ingredients consumed)
  craftingSlots[0] = null
  craftingSlots[1] = null
  updateCraftingSlots()
}

// Setup combine button click handler
function setupCombineHandler(): void {
  if (combineBtn) {
    combineBtn.addEventListener('click', () => {
      // Only combine if both slots are filled
      if (craftingSlots[0] && craftingSlots[1]) {
        combineIngredients()
      }
    })
  }
}

// Navigate to a new zone
function navigateToZone(zoneId: ZoneId): void {
  if (zoneId === currentZoneId) return

  console.log(`Navigating from ${currentZone.name} to ${zones[zoneId].name}`)

  currentZoneId = zoneId
  currentZone = zones[zoneId]
  selectedTile = null

  buildZoneGrid(currentZone)
  spawnIngredientNodes(currentZoneId)

  // Update zone indicator
  if (zoneIndicator) {
    zoneIndicator.textContent = currentZone.name
  }

  // Update crafting UI visibility
  updateCraftingUIVisibility()

  console.log(`Now in: ${currentZone.name}`)
}

// Initial grid build
buildZoneGrid(currentZone)
spawnIngredientNodes(currentZoneId)

// Initialize crafting UI
updateCraftingUIVisibility()
updateCraftingSlots()

// Setup click handlers for inventory and crafting
setupInventoryClickHandlers()
setupCraftingClickHandlers()
setupCombineHandler()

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

  // First, check for ingredient node clicks
  const ingredientMeshes = ingredientGroup.children.filter(
    (child): child is THREE.Mesh => child instanceof THREE.Mesh
  )
  const ingredientIntersects = raycaster.intersectObjects(ingredientMeshes, false)

  if (ingredientIntersects.length > 0) {
    const clickedNode = ingredientIntersects[0].object as THREE.Mesh
    // Find the spawn index for this mesh
    const spawnIndex = currentIngredientSpawns.findIndex(s => s.mesh === clickedNode)
    if (spawnIndex !== -1) {
      gatherIngredient(spawnIndex)
      return // Don't process tile click
    }
  }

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
