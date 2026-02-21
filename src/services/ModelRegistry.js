/**
 * ModelRegistry — loads each GLTF once into a headless Babylon scene,
 * measures bounding box, normalizes to real-world meters using target
 * dimensions, then computes grid cells (1 cell = 0.5m).
 */
import { MACHINE_TYPES, GRID_UNIT } from '../store/useStore'

let measureCache = null

export async function measureAllModels() {
  if (measureCache) return measureCache

  const BJS = await import('@babylonjs/core')
  await import('@babylonjs/loaders')

  const offscreenCanvas = document.createElement('canvas')
  offscreenCanvas.width = 1; offscreenCanvas.height = 1
  offscreenCanvas.style.display = 'none'
  document.body.appendChild(offscreenCanvas)

  const engine = new BJS.Engine(offscreenCanvas, false)
  const scene = new BJS.Scene(engine)
  scene.clearColor = new BJS.Color4(0, 0, 0, 0)
  // Babylon v8 requires a camera even in headless scenes
  const cam = new BJS.ArcRotateCamera('mlCam', 0, 0, 10, BJS.Vector3.Zero(), scene)
  cam.minZ = 0.1
  new BJS.HemisphericLight('ml', new BJS.Vector3(0, 1, 0), scene)

  const results = {}

  for (const [typeId, def] of Object.entries(MACHINE_TYPES)) {
    try {
      console.log(`[ModelRegistry] Measuring ${typeId}...`)
      const result = await BJS.SceneLoader.ImportMeshAsync('', def.modelFolder, def.modelFile, scene)

      scene.render()
      result.meshes.forEach(m => m.computeWorldMatrix(true))

      let min = new BJS.Vector3(Infinity, Infinity, Infinity)
      let max = new BJS.Vector3(-Infinity, -Infinity, -Infinity)
      result.meshes.forEach(mesh => {
        if (mesh.getTotalVertices() === 0) return
        const bbox = mesh.getBoundingInfo().boundingBox
        min = BJS.Vector3.Minimize(min, bbox.minimumWorld)
        max = BJS.Vector3.Maximize(max, bbox.maximumWorld)
      })

      const rawW = Math.abs(max.x - min.x)
      const rawH = Math.abs(max.y - min.y)
      const rawD = Math.abs(max.z - min.z)

      // Normalize to real-world target using the most conservative axis
      const normalizeScale = Math.min(def.realW / rawW, def.realH / rawH, def.realD / rawD)
      const realW = rawW * normalizeScale
      const realH = rawH * normalizeScale
      const realD = rawD * normalizeScale

      const gridW = Math.max(1, Math.ceil(realW / GRID_UNIT))
      const gridH = Math.max(1, Math.ceil(realH / GRID_UNIT))
      const gridD = Math.max(1, Math.ceil(realD / GRID_UNIT))

      console.log(`[ModelRegistry] ${typeId}: ${realW.toFixed(2)}m x ${realD.toFixed(2)}m x ${realH.toFixed(2)}m → grid ${gridW}x${gridD}x${gridH}`)
      results[typeId] = { gridW, gridD, gridH, rawW, rawH, rawD, realW, realH, realD, normalizeScale }

      result.meshes.forEach(m => m.dispose())
    } catch (err) {
      console.error(`[ModelRegistry] Failed: ${typeId}`, err)
      const def2 = MACHINE_TYPES[typeId]
      results[typeId] = { gridW: def2.gridW, gridD: def2.gridD, gridH: def2.gridH, normalizeScale: 1 }
    }
  }

  scene.dispose()
  engine.dispose()
  document.body.removeChild(offscreenCanvas)
  measureCache = results
  return results
}