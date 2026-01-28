import { Canvas, useLoader, Color } from '@react-three/fiber'
import { Stats, OrbitControls, Line, Text as Text3D, useAspect, Billboard } from '@react-three/drei'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import React from 'react'
import { Vector3, DoubleSide, TextureLoader, Plane } from 'three'
import { RawData } from './utils'
import { getRandomColor, LineType, ParsedRow } from './utils'
import { ConvexGeometry } from 'three/examples/jsm/Addons.js'
import { ImSpinner9, ImCheckmark, ImWarning } from 'react-icons/im'
import type { CategoryColumn, LabelData } from './utils'
import _config from './config.json'
import SelectInput from './components/SelectInput'
import Checkbox from './components/Checkbox'
import { ConfigSchema, OctantKey } from './configSchema'
const config = _config as ConfigSchema

function Text({
  children,
  ...props
}: {
  fontSize?: number
  font?: string
  color?: Color
  anchorX?: number | 'left' | 'center' | 'right' | undefined
  anchorY?: number | 'top' | 'top-baseline' | 'middle' | 'bottom-baseline' | 'bottom' | undefined
  children: React.ReactNode
}) {
  return <Text3D {...props}>{children}</Text3D>
}

const OctantSphere = ({
  position,
  radius,
  color,
  xOctant,
  yOctant,
  zOctant
}: {
  position: Vector3 | [number, number, number]
  radius: number
  color: string
  xOctant: -1 | 1
  yOctant: -1 | 1
  zOctant: -1 | 1
}) => {
  const clippingPlanes = useMemo(() => {
    return [new Plane(new Vector3(xOctant, 0, 0), 0), new Plane(new Vector3(0, yOctant, 0), 0), new Plane(new Vector3(0, 0, zOctant), 0)]
  }, [xOctant, yOctant, zOctant])

  return (
    <mesh position={position}>
      <sphereGeometry args={[radius, 64, 64]} />
      <meshBasicMaterial
        color={color}
        side={DoubleSide}
        opacity={import.meta.env.VITE_OCTANT_SPHERE_OPACITY}
        clippingPlanes={clippingPlanes}
        transparent
        depthWrite={false}
      />
    </mesh>
  )
}

const Axes = ({ axesLength, showOctants }: { axesLength: number; showOctants: boolean }) => {
  const LABEL_OFFSET = 0.2
  const [axesData, setAxesData] = useState([] as LineType[])

  useEffect(() => {
    const axes: LineType[] = [
      {
        points: [new Vector3(-axesLength, 0, 0), new Vector3(axesLength, 0, 0)],
        color: config.AXES_INFO['+X'].color,
        label: config.AXES_INFO['+X'].label,
        labelPos: new Vector3(axesLength + LABEL_OFFSET, 0, 0),
        lineWidth: 2
      },
      {
        points: [new Vector3(-axesLength, 0, 0), new Vector3(axesLength, 0, 0)],
        color: config.AXES_INFO['-X'].color,
        label: config.AXES_INFO['-X'].label,
        labelPos: new Vector3(-axesLength - LABEL_OFFSET, 0, 0),
        lineWidth: 2
      },
      {
        points: [new Vector3(0, -axesLength, 0), new Vector3(0, axesLength, 0)],
        color: config.AXES_INFO['+Y'].color,
        label: config.AXES_INFO['+Y'].label,
        labelPos: new Vector3(0, axesLength + LABEL_OFFSET, 0),
        lineWidth: 2
      },
      {
        points: [new Vector3(0, -axesLength, 0), new Vector3(0, axesLength, 0)],
        color: config.AXES_INFO['-Y'].color,
        label: config.AXES_INFO['-Y'].label,
        labelPos: new Vector3(0, -axesLength - LABEL_OFFSET, 0),
        lineWidth: 2
      },
      {
        points: [new Vector3(0, 0, -axesLength), new Vector3(0, 0, axesLength)],
        color: config.AXES_INFO['+Z'].color,
        label: config.AXES_INFO['+Z'].label,
        labelPos: new Vector3(0, 0, axesLength + LABEL_OFFSET),
        lineWidth: 2
      },
      {
        points: [new Vector3(0, 0, -axesLength), new Vector3(0, 0, axesLength)],
        color: config.AXES_INFO['-Z'].color,
        label: config.AXES_INFO['-Z'].label,
        labelPos: new Vector3(0, 0, -axesLength - LABEL_OFFSET),
        lineWidth: 2
      }
    ]

    for (let i = -axesLength; i <= axesLength; i += 0.1) {
      axes.push({
        points: [new Vector3(-axesLength, 0, i), new Vector3(axesLength, 0, i)],
        color: 'gray',
        lineWidth: 0.25
      })

      axes.push({
        points: [new Vector3(i, 0, -axesLength), new Vector3(i, 0, axesLength)],
        color: 'gray',
        lineWidth: 0.25
      })
    }

    setAxesData(axes)
  }, [axesLength])

  const octantDetails: {
    label: OctantKey
    defaultColor: string
    center: Vector3
  }[] = useMemo(
    () => [
      {
        label: '+X+Y+Z',
        defaultColor: '#ff0000',
        center: new Vector3(axesLength / 2, axesLength / 2, axesLength / 2)
      },
      {
        label: '-X+Y+Z',
        defaultColor: '#00ff00',
        center: new Vector3(-axesLength / 2, axesLength / 2, axesLength / 2)
      },
      {
        label: '+X-Y+Z',
        defaultColor: '#0000ff',
        center: new Vector3(axesLength / 2, -axesLength / 2, axesLength / 2)
      },
      {
        label: '-X-Y+Z',
        defaultColor: '#ffff00',
        center: new Vector3(-axesLength / 2, -axesLength / 2, axesLength / 2)
      },
      {
        label: '+X+Y-Z',
        defaultColor: '#ff00ff',
        center: new Vector3(axesLength / 2, axesLength / 2, -axesLength / 2)
      },
      {
        label: '-X+Y-Z',
        defaultColor: '#00ffff',
        center: new Vector3(-axesLength / 2, axesLength / 2, -axesLength / 2)
      },
      {
        label: '+X-Y-Z',
        defaultColor: '#ffa500',
        center: new Vector3(axesLength / 2, -axesLength / 2, -axesLength / 2)
      },
      {
        label: '-X-Y-Z',
        defaultColor: '#800080',
        center: new Vector3(-axesLength / 2, -axesLength / 2, -axesLength / 2)
      }
    ],
    [axesLength]
  )

  return (
    <>
      {axesData.map(({ points, color, label, labelPos, lineWidth }, index) => (
        <React.Fragment key={index}>
          <Line points={points} color={color} lineWidth={lineWidth} />
          {label && (
            <Billboard position={labelPos}>
              <Text fontSize={import.meta.env.VITE_AXIS_LABEL_FONT_SIZE} color={color} font={`/${import.meta.env.VITE_AXIS_LABEL_FONT_FAMILY_URL}`}>
                {label}
              </Text>
            </Billboard>
          )}
        </React.Fragment>
      ))}

      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2 * axesLength, 2 * axesLength]} />
        <meshBasicMaterial color="lightgray" transparent opacity={0.025} side={DoubleSide} depthWrite={false} />
      </mesh>

      <mesh position={[0, 0, 0]} rotation={[0, 0, 0]}>
        <planeGeometry args={[2 * axesLength, 2 * axesLength]} />
        <meshBasicMaterial color="lightgray" transparent opacity={0.025} side={DoubleSide} depthWrite={false} />
      </mesh>

      <mesh position={[0, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[2 * axesLength, 2 * axesLength]} />
        <meshBasicMaterial color="lightgray" transparent opacity={0.025} side={DoubleSide} depthWrite={false} />
      </mesh>

      {showOctants &&
        octantDetails.map((octant, index) => (
          <React.Fragment key={index}>
            <OctantSphere
              position={[0, 0, 0]}
              radius={axesLength}
              color={config.OCTANT_INFO[octant.label as OctantKey].octantColor || octant.defaultColor}
              xOctant={octant.label[0] == '+' ? 1 : -1}
              yOctant={octant.label[2] == '+' ? 1 : -1}
              zOctant={octant.label[4] == '+' ? 1 : -1}
            />

            {(config.OCTANT_INFO[octant.label].label || '') && (
              <Billboard position={octant.center}>
                <Text
                  fontSize={import.meta.env.VITE_OCTANT_LABEL_FONT_SIZE}
                  color={config.OCTANT_INFO[octant.label].labelColor || octant.defaultColor}
                  font={`/${import.meta.env.VITE_OCTANT_LABEL_FONT_FAMILY_URL}`}
                >
                  {config.OCTANT_INFO[octant.label].label}
                </Text>
              </Billboard>
            )}
          </React.Fragment>
        ))}
    </>
  )
}

const ScatterPlotPoint = ({ data, fileUrl }: { data: ParsedRow; fileName: string; fileUrl: string }) => {
  const texture = useLoader(TextureLoader, fileUrl)
  const scale = useAspect(texture.image.width, texture.image.height, 0.05)

  return (
    <Suspense fallback={null}>
      <Billboard position={data.position}>
        <mesh scale={scale}>
          <planeGeometry args={[import.meta.env.VITE_IMAGE_SIZE, import.meta.env.VITE_IMAGE_SIZE]} />
          <meshBasicMaterial
            map={texture}
            {...(import.meta.env.VITE_IMAGE_TRANSPARENCY === 'TRUE'
              ? {
                  transparent: true,
                  depthWrite: false
                }
              : {})}
          />
        </mesh>
      </Billboard>
    </Suspense>
  )
}

const ScatterPlot = ({ data, fileUrls }: { data: ParsedRow[]; fileUrls: Record<string, string> }) => {
  return (
    <>
      {data.map(
        (point, index) =>
          fileUrls[point.imageFilename] && (
            <ScatterPlotPoint key={index} data={point} fileName={point.imageFilename} fileUrl={fileUrls[point.imageFilename]} />
          )
      )}
    </>
  )
}

const TextLabels = ({ textData }: { textData: LabelData[] }) => {
  return (
    <>
      {textData.map(({ label, color, x, y, z }, index) => (
        <Billboard position={[x, y, z]} key={index}>
          <Text fontSize={import.meta.env.VITE_TEXT_LABEL_FONT_SIZE} color={color} font={`/${import.meta.env.VITE_TEXT_LABEL_FONT_FAMILY_URL}`}>
            {label}
          </Text>
        </Billboard>
      ))}
    </>
  )
}

function App() {
  const workerRef = useRef<Worker | null>(null)

  const [error, setErrors] = useState({
    data: '',
    images: '',
    text: ''
  })
  const [loading, setLoading] = useState({
    data: true,
    images: true,
    text: true
  })

  const [rawData, setRawData] = useState([] as RawData[])
  const [data, setData] = useState([] as ParsedRow[])
  const [fileUrls, setFileUrls] = useState({} as Record<string, string>)
  const [textData, setTextData] = useState([] as LabelData[])

  const [categoryColorList, setCategoryColorList] = useState(
    [] as {
      category: string
      color: string
    }[]
  )
  const [categoryColumn, setCategoryColumn] = useState('LEVEL_2' as CategoryColumn)
  const [convexGeometries, setConvexGeometries] = useState(
    [] as {
      geometry: ConvexGeometry
      category: string
    }[]
  )
  const [filePattern, setFilePattern] = useState('')

  const [polygonView, setPolygonView] = useState({
    octant: true,
    convexHull: false
  })
  const [imageView, setImageView] = useState({
    image: true,
    text: false
  })

  const [axesLength, setAxesLength] = useState(3)

  const onDataLoaded = useCallback(
    (data: RawData[], column: CategoryColumn) => {
      const uniqueCategories = [...new Set(data.map((row) => row[column]))]
      const categoryColorMap: Record<string, string> = {}
      const _categoryColorList = [] as { category: string; color: string }[]
      let maxLength = 0

      uniqueCategories.forEach((category, index) => {
        if (category) {
          if (categoryColumn in config && category in config[categoryColumn]) {
            categoryColorMap[category] = config[categoryColumn][category]
          } else {
            categoryColorMap[category] = getRandomColor(index, uniqueCategories.length)
          }
          _categoryColorList.push({
            category: category.toString(),
            color: categoryColorMap[category]
          })
        }
      })
      _categoryColorList.sort((a, b) => a.category.localeCompare(b.category))
      setCategoryColorList(_categoryColorList)

      const parsedData: ParsedRow[] = []
      const padLength = (filePattern.match(/%/g) || []).length
      const padPattern = '%'.repeat(padLength)

      data.map((row: RawData) => {
        const position = new Vector3(row.UMAP1sim3STD, row.UMAP2sim3STD, row.UMAP3sim3STD)
        maxLength = Math.max(maxLength, Math.abs(row.UMAP1sim3STD), Math.abs(row.UMAP2sim3STD), Math.abs(row.UMAP3sim3STD))
        const imageFileName = filePattern.replace(padPattern, row['NEW NUMBER'].toString().padStart(padLength, '0'))

        parsedData.push({
          position: position,
          imageFilename: imageFileName
        })
      })
      setAxesLength(maxLength)

      const categoryVertices: Record<string, Vector3[]> = {}
      data.map((row) => {
        const category = row[column]
        if (!categoryVertices[category]) {
          categoryVertices[category] = []
        }
        categoryVertices[category].push(new Vector3(row.UMAP1sim3STD, row.UMAP2sim3STD, row.UMAP3sim3STD))
      })

      const _convexGeometries = [] as {
        geometry: ConvexGeometry
        category: string
      }[]
      for (const category in categoryVertices) {
        const geometry = new ConvexGeometry(categoryVertices[category])
        _convexGeometries.push({
          geometry: geometry,
          // color: categoryColorMap[category]
          category: category
        })
      }
      setConvexGeometries(_convexGeometries)

      setData(parsedData)
    },
    [filePattern, categoryColumn]
  )

  useEffect(() => {
    if (rawData.length > 0 && filePattern !== '') {
      onDataLoaded(rawData, categoryColumn)
    }
  }, [rawData, categoryColumn, filePattern, onDataLoaded])

  useEffect(() => {
    if (workerRef.current === null) {
      workerRef.current = new Worker(new URL('./Worker.ts', import.meta.url), { type: 'module' })
      workerRef.current.onmessage = (event) => {
        const { type, plotData, plotError, imageFileURLs, imagesPattern, zipError, textData, textError } = event.data

        if (type === 'plotData') {
          if (plotError) {
            console.error('Plot Error', plotError)
            setErrors((prev) => ({ ...prev, data: plotError }))
            setLoading((prev) => ({ ...prev, data: false }))
          } else {
            setRawData(plotData)
            setLoading((prev) => ({ ...prev, data: false }))
          }
        } else if (type === 'imagesData') {
          if (zipError) {
            setErrors((prev) => ({ ...prev, images: zipError }))
            setLoading((prev) => ({ ...prev, images: false }))
          } else {
            setFilePattern(imagesPattern)
            setFileUrls(imageFileURLs)
            setLoading((prev) => ({ ...prev, images: false }))
          }
        } else if (type === 'textData') {
          if (textError) {
            setErrors((prev) => ({ ...prev, text: textError }))
            setLoading((prev) => ({ ...prev, text: false }))
          } else {
            setTextData(textData)
          }
        }
      }
    }

    workerRef.current.postMessage('loadData')

    return () => {
      if (workerRef.current) {
        workerRef.current.terminate()
        workerRef.current = null
      }
    }
  }, [])

  const categoryColumnOptions = ['LEVEL_1', 'LEVEL_2', 'LEVEL_3', 'LEVEL_4']

  return (
    <div
      style={{
        height: '100vh',
        width: '100vw'
      }}
      className="grid grid-cols-12 items-center"
    >
      <div className="col-span-full md:col-span-4 xl:col-span-3 2xl:col-span-2 px-6 py-4 grid gap-y-3 max-h-[90%] overflow-y-auto">
        <h3 className="text-white font-normal text-xs text-center">Progress</h3>

        <ul className="px-2 grid gap-y-1">
          <li className="flex justify-between">
            <p className="text-white text-xs">Plot Data</p>
            <p>
              {loading.data ? (
                <ImSpinner9 className="text-indigo-600 animate-spin" size="0.75rem" />
              ) : error.data ? (
                <ImWarning color="red" size="0.75rem" />
              ) : (
                <ImCheckmark className="inline-block" color="#49A34D" size="0.75rem" />
              )}
            </p>
          </li>

          <li className="flex justify-between">
            <p className="text-white text-xs">Images</p>
            <p>
              {loading.images ? (
                <ImSpinner9 className="text-indigo-600 animate-spin" size="0.75rem" />
              ) : error.images ? (
                <ImWarning color="red" size="0.75rem" />
              ) : (
                <ImCheckmark className="inline-block" color="#49A34D" size="0.75rem" />
              )}
            </p>
          </li>
        </ul>

        <h1 className="text-white text-lg text-center mb-3">Control Panel</h1>

        {polygonView.convexHull && (
          <>
            {categoryColorList.length > 0 && <h1 className="text-white text-base text-center mb-3">Legend</h1>}

            <ul>
              {categoryColorList.map((category, index) => (
                <li className="flex justify-between" key={index}>
                  <span className="text-white">{category.category}</span>
                  <span className="w-4 h-4 inline-block ml-2" style={{ backgroundColor: category.color }}></span>
                </li>
              ))}
            </ul>
          </>
        )}

        <SelectInput
          value={categoryColumn}
          options={categoryColumnOptions}
          label="Category Column"
          onChange={(value) => setCategoryColumn(value as CategoryColumn)}
        />

        <div className="grid gap-y-5">
          <div className="grid gap-y-2">
            <h2 className="text-white text-sm">Image/Text View</h2>
            <div className="flex justify-between gap-x-1">
              <Checkbox
                checked={imageView.image}
                label="Show Images"
                onChange={() => {
                  setImageView((prev) => ({ ...prev, image: !prev.image }))
                }}
              />
              <Checkbox
                checked={imageView.text}
                label="Show Text"
                onChange={() => {
                  setImageView((prev) => ({ ...prev, text: !prev.text }))
                }}
              />
            </div>
          </div>

          <div className="grid gap-y-2">
            <h2 className="text-white text-sm ">Octant/Hull View</h2>
            <div className="flex justify-between gap-x-1">
              <Checkbox
                checked={polygonView.octant}
                label="Octant View"
                onChange={() => {
                  setPolygonView((prev) => ({ ...prev, octant: !prev.octant }))
                }}
              />
              <Checkbox
                checked={polygonView.convexHull}
                label="Convex Hull View"
                onChange={() => {
                  setPolygonView((prev) => ({ ...prev, convexHull: !prev.convexHull }))
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="relative p-2 col-span-full md:col-span-8 xl:col-span-9 pr-8 2xl:col-span-10 h-[85%]">
        <Canvas
          style={{
            backgroundColor: '#FFFFFF'
          }}
          camera={{
            position: [3.5, 2.3, 4]
          }}
          gl={{
            localClippingEnabled: true
          }}
        >
          <ambientLight position={[2 * axesLength, 2 * axesLength, 2 * axesLength]} />
          <directionalLight position={[2 * axesLength, 2 * axesLength, 2 * axesLength]} intensity={1.5} />
          <pointLight position={[0, 2 * axesLength, 0]} />
          <Axes axesLength={axesLength} showOctants={polygonView.octant} />
          {imageView.text && <TextLabels textData={textData} />}
          {imageView.image && <ScatterPlot data={data} fileUrls={fileUrls} />}

          {polygonView.convexHull &&
            convexGeometries.length > 0 &&
            convexGeometries.map(({ geometry, category }, index) => {
              const color = categoryColorList.find((c) => c.category === category)?.color || 'gray'
              return (
                <mesh geometry={geometry} key={index}>
                  <meshBasicMaterial
                    color={color}
                    opacity={import.meta.env.VITE_CONVEX_HULL_OPACITY}
                    side={DoubleSide}
                    transparent={true}
                    depthWrite={false}
                  />
                </mesh>
              )
            })}

          <OrbitControls enableDamping={false} />
          <Stats />
        </Canvas>

        <h1
          className="absolute -top-5 text-white text-center left-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{
            fontFamily: import.meta.env.VITE_TITLE_FONT_FAMILY,
            fontSize: import.meta.env.VITE_TITLE_FONT_SIZE
          }}
        >
          {import.meta.env.VITE_TITLE}
        </h1>

        <img className="absolute -top-10 right-8 w-48" src={`/${import.meta.env.VITE_LOGO_FILENAME}`} />

        <div className="absolute -bottom-10 right-8 text-center grid gap-y-1">
          <span className="text-white font-['Lato'] text-xs">Powered By</span>
          <img className="w-24" src="/powered_by.gif" alt="Powered By Grau Lab" />
        </div>
      </div>
    </div>
  )
}

export default App
