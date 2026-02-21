import React from 'react'
import AssetLibrary from '../components/AssetLibrary'
import PropertiesPanel from '../components/PropertiesPanel'
import ConfiguratorCanvas from './ConfiguratorCanvas'

export default function ConfiguratorView() {
  return (
    <div className="flex flex-1 overflow-hidden">
      <AssetLibrary />
      <ConfiguratorCanvas />
      <PropertiesPanel />
    </div>
  )
}
