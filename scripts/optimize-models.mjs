#!/usr/bin/env node
/**
 * EXO — Safe web-GLB optimization.
 * Runs in GitHub Actions, where private model binaries are available.
 * Creates separate *_web.glb copies; never edits or deletes originals.
 * Uses Meshopt and optional high-quality WebP. No mesh simplification,
 * texture downscaling, or changes to facial features.
 */
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { execFileSync } from 'node:child_process'

const root = process.cwd()
const publicModels = path.join(root, 'public', 'models')
const catalogPath = path.join(root, 'lib', 'content.ts')
const entries = [
  'goshei_inmortal_v1_fidelity.glb',
  'vasilisa_fidelity.glb',
  'IVAN_PRINCE_fidelity.glb',
  'baba_yaga.glb',
  'lobobon.glb',
  'ave.glb',
]
const maxGitHubFileSize = 95 * 1024 * 1024
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'exo-glb-'))
let catalog = fs.readFileSync(catalogPath, 'utf8')
const report = []

function metadata(file) {
  const buf = fs.readFileSync(file)
  if (buf.length < 20 || buf.toString('ascii', 0, 4) !== 'glTF' || buf.readUInt32LE(4) !== 2 ||
      buf.readUInt32LE(8) !== buf.length || buf.readUInt32LE(16) !== 0x4E4F534A) {
    throw new Error('Not a valid glTF 2.0 binary')
  }
  const jsonLength = buf.readUInt32LE(12)
  const json = JSON.parse(buf.toString('utf8', 20, 20 + jsonLength))
  if (json.asset?.version !== '2.0' || !Array.isArray(json.scenes) || !Array.isArray(json.meshes)) {
    throw new Error('Incomplete GLB scene')
  }
  return { bytes: buf.length, meshes: json.meshes.length, materials: json.materials?.length || 0, images: json.images?.length || 0 }
}

function run(args) {
  execFileSync('gltf-transform', args, { cwd: root, stdio: 'pipe', timeout: 300000, maxBuffer: 16 * 1024 * 1024 })
}

try {
  for (const name of entries) {
    const input = path.join(publicModels, name)
    const destName = name.replace(/\.glb$/i, '_web.glb')
    const output = path.join(publicModels, destName)
    const result = { model: name, status: 'unchanged' }
    report.push(result)
    if (!fs.existsSync(input)) { result.status = 'source missing'; continue }

    let original
    try { original = metadata(input) }
    catch (error) { result.status = 'invalid original: ' + error.message; continue }
    result.originalBytes = original.bytes

    const meshPath = path.join(temp, destName.replace('.glb', '.mesh.glb'))
    const webpPath = path.join(temp, destName)
    const options = []

    try {
      run(['meshopt', input, meshPath, '--level', 'medium'])
      const meta = metadata(meshPath)
      if (meta.meshes === original.meshes && meta.materials === original.materials) {
        options.push({ file: meshPath, bytes: meta.bytes, method: 'meshopt' })
      } else {
        result.note = 'Geometry or material count changed; rejected'
      }
    } catch (error) { result.note = 'Meshopt failed: ' + String(error.message).slice(0, 180) }

    if (options.length) {
      try {
        // No image resizing: protect eyes, mouths, and painted facial features.
        run(['webp', meshPath, webpPath, '--quality', '94'])
        const meta = metadata(webpPath)
        if (meta.meshes === original.meshes && meta.materials === original.materials &&
            meta.images === original.images) {
          options.push({ file: webpPath, bytes: meta.bytes, method: 'meshopt+webp94' })
        }
      } catch (error) { result.webpNote = String(error.message).slice(0, 180) }
    }

    options.sort((a, b) => a.bytes - b.bytes)
    const best = options.find((opt) => opt.bytes < original.bytes * 0.96 && opt.bytes <= maxGitHubFileSize)
    if (!best) {
      result.status = 'no safe size improvement'
      continue
    }

    fs.copyFileSync(best.file, output)
    result.status = 'optimized'
    result.method = best.method
    result.optimizedBytes = best.bytes
    result.savedPercent = Number(((1 - best.bytes / original.bytes) * 100).toFixed(1))
    // Only redirect models when the compressed binary has been validated.
    const oldUrl = '/models/' + name
    const newUrl = '/models/' + destName
    catalog = catalog.replaceAll(oldUrl, newUrl)
    console.log(name + ' → ' + destName + ': ' + result.savedPercent + '% smaller')
  }
  fs.writeFileSync(catalogPath, catalog)
  fs.writeFileSync(path.join(publicModels, 'optimization-report.json'), JSON.stringify({
    note: 'Original files are preserved. Meshopt / optional WebP 94. No mesh simplification or texture resizing.',
    models: report,
  }, null, 2) + '\n')
  console.log(JSON.stringify(report, null, 2))
} finally {
  fs.rmSync(temp, { recursive: true, force: true })
}
