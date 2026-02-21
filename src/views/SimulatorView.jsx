import React, { useEffect, useRef, useState } from 'react'
import useStore, { MACHINE_TYPES, GRID_UNIT } from '../store/useStore'
import { SCALE_OVERRIDES } from '../config/rules'

const FLOOR_W = 64
const FLOOR_D = 48

let BJS_CACHE = null
const getBJS = async () => {
  if (BJS_CACHE) return BJS_CACHE
  await Promise.all([import('@babylonjs/core'), import('@babylonjs/loaders')])
  BJS_CACHE = await import('@babylonjs/core')
  return BJS_CACHE
}

function getBounds(BJS, meshes) {
  let min = new BJS.Vector3(Infinity, Infinity, Infinity)
  let max = new BJS.Vector3(-Infinity, -Infinity, -Infinity)
  meshes.forEach(mesh => {
    if (mesh.getTotalVertices() === 0) return
    mesh.computeWorldMatrix(true)
    const b = mesh.getBoundingInfo().boundingBox
    min = BJS.Vector3.Minimize(min, b.minimumWorld)
    max = BJS.Vector3.Maximize(max, b.maximumWorld)
  })
  return { min, max }
}

export default function SimulatorView() {
  const canvasRef = useRef(null)
  const engineRef = useRef(null)
  const sceneRef = useRef(null)
  const shadowGenRef = useRef(null)
  const machineRootsRef = useRef({})
  const [loadingCount, setLoadingCount] = useState(0)
  const [sceneReady, setSceneReady] = useState(false)
  const { placedMachines, measuredSizes, theme } = useStore()

  useEffect(() => {
    let cancelled = false

    const init = async () => {
      const BJS = await getBJS()
      if (cancelled) return

      const engine = new BJS.Engine(canvasRef.current, true, { antialias: true })
      engineRef.current = engine
      const scene = new BJS.Scene(engine)
      sceneRef.current = scene

      const isDark = theme === 'dark'
      const fW = FLOOR_W * GRID_UNIT
      const fD = FLOOR_D * GRID_UNIT

      scene.clearColor = isDark
        ? new BJS.Color4(0.06, 0.06, 0.06, 1)
        : new BJS.Color4(0.91, 0.92, 0.94, 1)

      // ── CAMERA ─────────────────────────────────────────────────────
      const camera = new BJS.ArcRotateCamera('cam', -Math.PI / 4, Math.PI / 3.2, 30,
        new BJS.Vector3(fW / 2, 0, fD / 2), scene)
      camera.attachControl(canvasRef.current, true)
      camera.lowerRadiusLimit = 4
      camera.upperRadiusLimit = 120
      camera.upperBetaLimit = Math.PI / 2.08
      camera.wheelPrecision = 5
      camera.minZ = 0.1
      camera.panningSensibility = 80

      // ── 3-POINT INDUSTRIAL LIGHTING ────────────────────────────────
      // Key light — warm, from upper front-right
      const keyLight = new BJS.DirectionalLight('key', new BJS.Vector3(-1, -1.5, -1).normalize(), scene)
      keyLight.position = new BJS.Vector3(fW * 0.8, 18, fD * 0.2)
      keyLight.intensity = isDark ? 1.1 : 1.4
      keyLight.diffuse = new BJS.Color3(1.0, 0.96, 0.88)
      keyLight.specular = new BJS.Color3(0.3, 0.28, 0.22)

      // Fill light — cool, from upper left, softer
      const fillLight = new BJS.DirectionalLight('fill', new BJS.Vector3(1, -1, 1).normalize(), scene)
      fillLight.position = new BJS.Vector3(fW * 0.1, 12, fD * 0.8)
      fillLight.intensity = isDark ? 0.35 : 0.5
      fillLight.diffuse = new BJS.Color3(0.7, 0.82, 1.0)
      fillLight.specular = new BJS.Color3(0, 0, 0)

      // Rim / back light — slight blue-white edge definition
      const rimLight = new BJS.DirectionalLight('rim', new BJS.Vector3(0.3, -0.5, 1).normalize(), scene)
      rimLight.position = new BJS.Vector3(fW / 2, 10, -10)
      rimLight.intensity = isDark ? 0.25 : 0.2
      rimLight.diffuse = new BJS.Color3(0.6, 0.7, 1.0)
      rimLight.specular = new BJS.Color3(0, 0, 0)

      // Ambient — prevents total darkness in shadows
      const amb = new BJS.HemisphericLight('amb', new BJS.Vector3(0, 1, 0), scene)
      amb.intensity = isDark ? 0.3 : 0.55
      amb.diffuse = new BJS.Color3(0.88, 0.9, 1.0)
      amb.groundColor = isDark ? new BJS.Color3(0.08, 0.08, 0.1) : new BJS.Color3(0.5, 0.52, 0.55)
      amb.specular = new BJS.Color3(0, 0, 0)

      // Shadows from key light only
      const shadowGen = new BJS.ShadowGenerator(2048, keyLight)
      shadowGen.useBlurExponentialShadowMap = true
      shadowGen.blurKernel = 16
      shadowGen.normalBias = 0.02
      shadowGenRef.current = shadowGen

      // ── FLOOR ──────────────────────────────────────────────────────
      const floor = BJS.MeshBuilder.CreateGround('floor', { width: fW, height: fD, subdivisions: 1 }, scene)
      floor.position.set(fW / 2, 0, fD / 2)
      const floorMat = new BJS.StandardMaterial('floorMat', scene)
      floorMat.diffuseColor = isDark ? new BJS.Color3(0.16, 0.16, 0.17) : new BJS.Color3(0.84, 0.85, 0.87)
      floorMat.specularColor = new BJS.Color3(0.12, 0.12, 0.12)
      floorMat.specularPower = 48
      floor.material = floorMat
      floor.receiveShadows = true

      // Grid overlay
      const gridTex = new BJS.DynamicTexture('gridTex', { width: 1024, height: 1024 }, scene)
      const ctx = gridTex.getContext()
      ctx.clearRect(0, 0, 1024, 1024)
      // Minor lines
      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.055)' : 'rgba(0,0,0,0.06)'
      ctx.lineWidth = 1
      for (let i = 0; i <= 64; i++) {
        const x = (i / 64) * 1024
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1024); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(0, x); ctx.lineTo(1024, x); ctx.stroke()
      }
      // Major lines (every 8 cells)
      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)'
      ctx.lineWidth = 2
      for (let i = 0; i <= 8; i++) {
        const x = (i / 8) * 1024
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1024); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(0, x); ctx.lineTo(1024, x); ctx.stroke()
      }
      gridTex.update()
      gridTex.hasAlpha = true

      const gridPlane = BJS.MeshBuilder.CreateGround('gridPlane', { width: fW, height: fD }, scene)
      gridPlane.position.set(fW / 2, 0.002, fD / 2)
      const gridMat = new BJS.StandardMaterial('gridMat', scene)
      gridMat.diffuseTexture = gridTex
      gridMat.specularColor = new BJS.Color3(0, 0, 0)
      gridMat.zOffset = -1
      gridPlane.material = gridMat

      // Yellow safety border stripes
      const borderMat = new BJS.StandardMaterial('borderMat', scene)
      borderMat.diffuseColor = new BJS.Color3(0.92, 0.73, 0.08)
      borderMat.specularColor = new BJS.Color3(0, 0, 0)
      const bw = 0.18
      ;[
        { w: fW, d: bw, x: fW/2, z: bw/2 },
        { w: fW, d: bw, x: fW/2, z: fD - bw/2 },
        { w: bw, d: fD, x: bw/2, z: fD/2 },
        { w: bw, d: fD, x: fW - bw/2, z: fD/2 },
      ].forEach((b, i) => {
        const s = BJS.MeshBuilder.CreateGround(`border${i}`, { width: b.w, height: b.d }, scene)
        s.position.set(b.x, 0.003, b.z)
        s.material = borderMat
      })

      engine.runRenderLoop(() => { if (!cancelled) scene.render() })
      setSceneReady(true)
    }

    init()
    const onResize = () => engineRef.current?.resize()
    window.addEventListener('resize', onResize)
    return () => {
      cancelled = true
      window.removeEventListener('resize', onResize)
      engineRef.current?.dispose()
    }
  }, [theme])

  // Delta sync — only add/remove changed machines
  useEffect(() => {
    if (!sceneReady || !sceneRef.current) return

    const sync = async () => {
      const BJS = await getBJS()
      const scene = sceneRef.current

      const currentIds = new Set(placedMachines.map(m => m.id))
      const loadedIds = new Set(Object.keys(machineRootsRef.current))

      // Remove deleted
      for (const id of loadedIds) {
        if (!currentIds.has(id)) {
          const root = machineRootsRef.current[id]
          root?.getChildMeshes?.().forEach(m => m.dispose())
          root?.dispose?.()
          delete machineRootsRef.current[id]
        }
      }

      // Add new only
      const newMachines = placedMachines.filter(m => !loadedIds.has(m.id))
      if (!newMachines.length) return

      setLoadingCount(c => c + newMachines.length)

      for (const m of newMachines) {
        const def = MACHINE_TYPES[m.type]
        const sizes = measuredSizes[m.type] || def
        const [mW, mD] = m.rotation % 180 === 90
          ? [sizes.gridD, sizes.gridW]
          : [sizes.gridW, sizes.gridD]

        const targetW = mW * GRID_UNIT
        const targetD = mD * GRID_UNIT
        const targetH = sizes.gridH * GRID_UNIT
        const px = m.gridX * GRID_UNIT + targetW / 2
        const pz = m.gridY * GRID_UNIT + targetD / 2

        try {
          const result = await BJS.SceneLoader.ImportMeshAsync('', def.modelFolder, def.modelFile, scene)

          const root = new BJS.TransformNode(`root_${m.id}`, scene)
          result.meshes.forEach(mesh => {
            if (!mesh.parent) mesh.parent = root
            mesh.receiveShadows = true
            shadowGenRef.current?.addShadowCaster(mesh)
          })

          root.computeWorldMatrix(true)
          result.meshes.forEach(mesh => mesh.computeWorldMatrix(true))

          const { min, max } = getBounds(BJS, result.meshes)
          const sizeX = max.x - min.x
          const sizeY = max.y - min.y
          const sizeZ = max.z - min.z

          if (sizeX > 0.0001 && sizeY > 0.0001 && sizeZ > 0.0001) {
            // Use measured normalizeScale × admin SCALE_OVERRIDE
            const override = SCALE_OVERRIDES[m.type] ?? 1.0
            const baseScale = sizes.normalizeScale
              ? sizes.normalizeScale
              : Math.min(targetW / sizeX, targetH / sizeY, targetD / sizeZ) * 0.95
            const scale = baseScale * override

            root.scaling = new BJS.Vector3(scale, scale, scale)
            root.computeWorldMatrix(true)
            result.meshes.forEach(mesh => mesh.computeWorldMatrix(true))

            const { min: sMin, max: sMax } = getBounds(BJS, result.meshes)
            root.position = new BJS.Vector3(
              px - (sMin.x + sMax.x) / 2,
              -sMin.y,
              pz - (sMin.z + sMax.z) / 2
            )
          } else {
            root.position = new BJS.Vector3(px, 0, pz)
          }

          root.rotation.y = (m.rotation * Math.PI) / 180
          machineRootsRef.current[m.id] = root

        } catch (err) {
          console.error(`[Simulator] Failed to load ${m.type}:`, err)
          const hex = def.color.replace('#', '')
          const r = parseInt(hex.slice(0,2),16)/255
          const g = parseInt(hex.slice(2,4),16)/255
          const b = parseInt(hex.slice(4,6),16)/255
          const box = BJS.MeshBuilder.CreateBox(`fallback_${m.id}`, {
            width: targetW * 0.9, height: targetH, depth: targetD * 0.9
          }, scene)
          box.position.set(px, targetH/2, pz)
          const mat = new BJS.StandardMaterial(`fm_${m.id}`, scene)
          mat.diffuseColor = new BJS.Color3(r*0.5, g*0.5, b*0.5)
          box.material = mat
          machineRootsRef.current[m.id] = box
        }

        setLoadingCount(c => c - 1)
      }
    }

    sync()
  }, [sceneReady, placedMachines, measuredSizes])

  return (
    <div className="flex-1 relative overflow-hidden">
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />

      {loadingCount > 0 && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 px-4 py-2 flex items-center gap-2"
          style={{
            background: 'var(--bg-panel)', border: '1px solid var(--accent)',
            fontFamily: 'Share Tech Mono, monospace', fontSize: '0.75rem',
            color: 'var(--accent)', letterSpacing: '0.1em',
          }}>
          <span className="animate-pulse">▮</span>
          LOADING {loadingCount} MODEL{loadingCount > 1 ? 'S' : ''}...
        </div>
      )}

      <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
        <div style={{
          background: 'var(--bg-panel)', border: '1px solid var(--bg-panel-border)',
          padding: '5px 12px', fontFamily: 'Share Tech Mono, monospace',
          fontSize: '0.75rem', color: 'var(--accent)', letterSpacing: '0.1em',
        }}>3D SIMULATOR</div>
        <div style={{
          background: 'rgba(18,18,18,0.85)', border: '1px solid var(--bg-panel-border)',
          padding: '5px 12px', fontFamily: 'Share Tech Mono, monospace',
          fontSize: '0.72rem', color: 'var(--text-dim)', letterSpacing: '0.05em',
        }}>{placedMachines.length} ASSETS · {FLOOR_W * GRID_UNIT}m × {FLOOR_D * GRID_UNIT}m FLOOR</div>
      </div>

      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 pointer-events-none" style={{
        background: 'rgba(18,18,18,0.75)', border: '1px solid var(--bg-panel-border)',
        padding: '5px 14px', fontFamily: 'Share Tech Mono, monospace',
        fontSize: '0.72rem', color: 'var(--text-dim)', letterSpacing: '0.07em',
      }}>
        LEFT DRAG: ORBIT · RIGHT DRAG: PAN · SCROLL: ZOOM
      </div>

      {placedMachines.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '1.6rem', color: 'var(--text-dim)', letterSpacing: '0.2em', marginBottom: 10 }}>NO ASSETS</div>
            <div style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: '0.8rem', color: 'var(--text-dim)', letterSpacing: '0.1em' }}>CONFIGURE YOUR LAYOUT FIRST</div>
          </div>
        </div>
      )}
    </div>
  )
}