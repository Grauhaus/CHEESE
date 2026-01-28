interface AxesInfo {
  label: string
  color: string
}

interface OctantInfo {
    label: string
    labelColor: string
    octantColor: string
}

export type OctantKey = '+X+Y+Z' | '-X+Y+Z' | '+X-Y+Z' | '-X-Y+Z' | '+X+Y-Z' | '-X+Y-Z' | '+X-Y-Z' | '-X-Y-Z'

export type AxesKey = '+X' | '-X' | '+Y' | '-Y' | '+Z' | '-Z'

export interface ConfigSchema {
  LEVEL_1: Record<string, string>
  LEVEL_2: Record<string, string>
  LEVEL_3: Record<string, string>
  LEVEL_4: Record<string, string>
  OCTANT_INFO: Record<OctantKey, OctantInfo>,
  AXES_INFO: Record<AxesKey, AxesInfo>
}
