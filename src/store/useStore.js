import { create } from 'zustand'

// Base definitions — grid sizes will be overwritten by ModelRegistry after measurement
export const MACHINE_TYPES = {
  lathe: {
    id: 'lathe', label: 'Lathe Machine', color: '#f7c948',
    gridW: 4, gridD: 2, gridH: 3,
    description: 'CNC/Manual turning machine', icon: '⚙',
    modelFolder: '/assets/desk_lathe/', modelFile: 'scene.gltf',
    // Real-world target dimensions in meters (used for normalization)
    realW: 1.2, realD: 0.7, realH: 1.4,
  },
  milling: {
    id: 'milling', label: 'Milling Machine', color: '#4a9eff',
    gridW: 4, gridD: 4, gridH: 5,
    description: 'Vertical/Horizontal milling', icon: '🔩',
    modelFolder: '/assets/CNC_Milling_Machine/', modelFile: 'scene.gltf',
    realW: 1.8, realD: 1.8, realH: 2.2,
  },
  conveyor: {
    id: 'conveyor', label: 'Conveyor Belt', color: '#9ca3af',
    gridW: 4, gridD: 2, gridH: 1,
    description: 'Single conveyor cell unit', icon: '➡',
    modelFolder: '/assets/simple_rubber_conveyor/', modelFile: 'scene.gltf',
    realW: 1.8, realD: 0.6, realH: 0.5,
  },
  storage: {
    id: 'storage', label: 'Storage Unit', color: '#4ade80',
    gridW: 4, gridD: 2, gridH: 5,
    description: 'Rack/shelf storage system', icon: '📦',
    modelFolder: '/assets/industrial_storage_rack/', modelFile: 'scene.gltf',
    realW: 1.8, realD: 0.6, realH: 2.0,
  },
  workstation: {
    id: 'workstation', label: 'Workstation', color: '#c084fc',
    gridW: 4, gridD: 3, gridH: 2,
    description: 'Manual assembly/inspection', icon: '🔧',
    modelFolder: '/assets/workbench/', modelFile: 'scene.gltf',
    realW: 1.5, realD: 0.8, realH: 0.9,
  },
}

// Grid unit in meters
export const GRID_UNIT = 0.5

const useStore = create((set) => ({
  view: 'landing',
  theme: 'dark',
  placedMachines: [],
  selectedMachine: null,
  activeTool: null,
  // Measured grid sizes — populated by ModelRegistry
  measuredSizes: {},
  modelsReady: false,

  setView: (view) => set({ view }),
  toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
  setActiveTool: (tool) => set({ activeTool: tool }),

  setMeasuredSizes: (sizes) => set({ measuredSizes: sizes, modelsReady: true }),

  placeMachine: (type, gridX, gridY) => set((s) => ({
    placedMachines: [...s.placedMachines, {
      id: `${type}_${Date.now()}`,
      type, gridX, gridY, rotation: 0,
    }],
    activeTool: null,
  })),

  removeMachine: (id) => set((s) => ({
    placedMachines: s.placedMachines.filter(m => m.id !== id),
    selectedMachine: s.selectedMachine === id ? null : s.selectedMachine,
  })),

  selectMachine: (id) => set({ selectedMachine: id }),

  rotateMachine: (id) => set((s) => ({
    placedMachines: s.placedMachines.map(m =>
      m.id === id ? { ...m, rotation: (m.rotation + 90) % 360 } : m
    )
  })),

  clearLayout: () => set({ placedMachines: [], selectedMachine: null }),
}))

// Helper: get effective grid size for a machine type (measured > default)
export function getGridSize(type, measuredSizes) {
  if (measuredSizes[type]) return measuredSizes[type]
  const def = MACHINE_TYPES[type]
  return { gridW: def.gridW, gridD: def.gridD, gridH: def.gridH }
}

export default useStore