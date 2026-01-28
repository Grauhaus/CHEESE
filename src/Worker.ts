import readXlsxFile from 'read-excel-file/web-worker'
import JSZip from 'jszip'
import { LabelData, RawData } from './utils'
import Papa from 'papaparse'

async function getDataFromExcel(filepath: string) {
  const file = await fetch(filepath)
  const arrayBuffer = await file.arrayBuffer()

  const rows = await readXlsxFile(arrayBuffer)

  const rawData = [] as RawData[]
  for (const row of rows) {
    if (typeof row[0] !== 'number') {
      continue
    }

    rawData.push({
      'NEW NUMBER': row[0] as number,
      UMAP1sim3STD: row[1] as number,
      UMAP2sim3STD: row[2] as number,
      UMAP3sim3STD: row[3] as number,
      LEVEL_1: row[4] as string,
      LEVEL_2: row[5] as string,
      LEVEL_3: row[6] as string,
      LEVEL_4: row[7] as string
    })
  }

  return rawData
}

function getDataFromDataCSV(filepath: string) {
  return new Promise((resolve, reject) => {
    Papa.parse(filepath, {
      download: true,
      header: false,
      complete: (result) => {
        const { data, errors } = result

        if (errors.length > 0) {
          reject(errors)
          return
        }

        const rawData = [] as RawData[]
        for (const row of data) {
          const typedRow = row as string[]

          if (typedRow.length !== 8) {
            continue
          }
          if (typedRow[0] === 'NEW NUMBER') {
            continue
          }
          rawData.push({
            'NEW NUMBER': parseInt(typedRow[0]),
            UMAP1sim3STD: parseFloat(typedRow[1]),
            UMAP2sim3STD: parseFloat(typedRow[2]),
            UMAP3sim3STD: parseFloat(typedRow[3]),
            LEVEL_1: typedRow[4],
            LEVEL_2: typedRow[5],
            LEVEL_3: typedRow[6],
            LEVEL_4: typedRow[7]
          })
        }
        resolve(rawData)
      },
      error: (error) => {
        reject(error)
      }
    })
  })
}

function getDataFromTextCSV(filepath: string) {
  return new Promise((resolve, reject) => {
    Papa.parse(filepath, {
      download: true,
      header: false,
      complete: (result) => {
        const { data, errors } = result

        if (errors.length > 0) {
          reject(errors)
          return
        }

        const rawData = [] as LabelData[]
        for (const row of data) {
          const typedRow = row as string[]

          if (typedRow[1] === 'UMAPDIM3ROT1') {
            continue
          }
          rawData.push({
            label: typedRow[0],
            x: parseFloat(typedRow[1]),
            y: parseFloat(typedRow[2]),
            z: parseFloat(typedRow[3]),
            color: typedRow[4]
          })
        }
        resolve(rawData)
      },
      error: (error) => {
        reject(error)
      }
    })
  })
}

async function getImageURLsFromZip(filepath: string) {
  const file = await fetch(filepath)
  const arrayBuffer = await file.arrayBuffer()

  const zip = await JSZip.loadAsync(arrayBuffer)
  const fileUrls: Record<string, string> = {}
  const filePromises: Promise<void>[] = [] // Array to hold promises

  // Iterate through all files in the zip
  zip.forEach((_, zipEntry) => {
    if (!zipEntry.dir) {
      // Only process files, ignore directories
      const promise = zipEntry.async('blob').then((blob) => {
        const url = URL.createObjectURL(blob)
        // Extract the filename from the relative path
        const filename = zipEntry.name.split('/').pop()
        if (filename) {
          fileUrls[filename] = url // Add to files object
        }
      })

      filePromises.push(promise) // Add promise to array
    }
  })

  // Wait until all files are processed
  await Promise.all(filePromises)
  const patternFrequency: Record<string, number> = {}

  for (const filename in fileUrls) {
    const pattern = filename.replace(/\d/g, '%')
    patternFrequency[pattern] = (patternFrequency[pattern] || 0) + 1
  }

  const patternList = [] as { pattern: string; frequency: number }[]
  for (const pattern in patternFrequency) {
    patternList.push({
      pattern,
      frequency: patternFrequency[pattern]
    })
  }
  patternList.sort((a, b) => {
    if (a.frequency !== b.frequency) {
      return b.frequency - a.frequency
    }
    const aPng = a.pattern.endsWith('.png')
    const bPng = b.pattern.endsWith('.png')
    if (aPng && !bPng) {
      return -1
    } else if (!aPng && bPng) {
      return 1
    } else {
      return 0
    }
  })

  return {
    fileUrls,
    pattern: patternList[0].pattern
  }
}

self.onmessage = async (event) => {
  if (event.data !== 'loadData') return

  const dataFilePath = `/${import.meta.env.VITE_DATA_FILENAME}`

  let plotData, plotError

  try {
    if (dataFilePath.endsWith('.xlsx')) {
      plotData = await getDataFromExcel(dataFilePath)
    } else if (dataFilePath.endsWith('.csv')) {
      plotData = await getDataFromDataCSV(dataFilePath)
    }
  } catch (error) {
    plotError = error
  }
  self.postMessage({
    type: 'plotData',
    plotData,
    plotError
  })

  let imageFileURLs, imagesPattern, zipError
  const imageZipFilePath = `/${import.meta.env.VITE_IMAGE_ZIP_FILENAME}`
  try {
    const imagesData = await getImageURLsFromZip(imageZipFilePath)
    imageFileURLs = imagesData.fileUrls
    imagesPattern = imagesData.pattern
  } catch (error) {
    zipError = error
  }
  self.postMessage({
    type: 'imagesData',
    imageFileURLs,
    imagesPattern,
    zipError
  })

  let textData, textError
  const textFilePath = `/${import.meta.env.VITE_TEXT_FILENAME}`
  try {
    textData = await getDataFromTextCSV(textFilePath)
  } catch (error) {
    textError = error
  }
  self.postMessage({
    type: 'textData',
    textData,
    textError
  })
}
