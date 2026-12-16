import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import { randomUUID } from 'crypto'
import sharp from 'sharp'
import { requireApiSession } from '@/lib/auth'
import { isCompanySlug, UPLOADS_DIR } from '@/lib/companies'

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
const VIDEO_TYPES: Record<string, string> = {
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
}

const MAX_IMAGE_BYTES = 10 * 1024 * 1024 // 10 MB
const MAX_VIDEO_BYTES = 200 * 1024 * 1024 // 200 MB

export async function POST(request: NextRequest) {
  const { error } = await requireApiSession('admin')
  if (error) return error

  const form = await request.formData()
  const file = form.get('file')
  // Files are grouped by company slug, or under "properties" for listings
  const slug = String(form.get('slug') || '')

  if (!isCompanySlug(slug) && slug !== 'properties') {
    return NextResponse.json({ error: 'Unknown upload folder' }, { status: 400 })
  }
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
  }

  const isImage = IMAGE_TYPES.includes(file.type)
  const isVideo = file.type in VIDEO_TYPES
  if (!isImage && !isVideo) {
    return NextResponse.json(
      { error: 'Only JPG, PNG, WEBP, AVIF images or MP4, WEBM, MOV videos are allowed' },
      { status: 400 }
    )
  }

  const limit = isImage ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES
  if (file.size > limit) {
    return NextResponse.json(
      { error: `File too large. Max ${limit / 1024 / 1024} MB for ${isImage ? 'images' : 'videos'}` },
      { status: 400 }
    )
  }

  let data: Buffer = Buffer.from(await file.arrayBuffer())
  if (isImage) {
    // Phone photos are several MB: save them as WebP, at most 1920px, without location data
    try {
      data = await sharp(data)
        .rotate()
        .resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer()
    } catch {
      return NextResponse.json({ error: 'This photo could not be read. Please try another file' }, { status: 400 })
    }
  }

  const ext = isImage ? '.webp' : VIDEO_TYPES[file.type]
  const fileName = `${randomUUID()}${ext}`
  const dir = path.join(UPLOADS_DIR, slug)

  await fs.mkdir(dir, { recursive: true })
  await fs.writeFile(path.join(dir, fileName), data)

  return NextResponse.json({
    url: `/api/media/${slug}/${fileName}`,
    kind: isImage ? 'image' : 'video',
  })
}
