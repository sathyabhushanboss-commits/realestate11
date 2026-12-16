'use client'

import { useState } from 'react'
import Image from 'next/image'
import { skipOptimiser } from '@/components/PropertyCard'

export default function PropertyGallery({ images, alt }: { images: string[]; alt: string }) {
  const [current, setCurrent] = useState(0)

  return (
    <div className="space-y-4">
      <div className="relative h-[420px] md:h-[560px] rounded-2xl overflow-hidden bg-gray-100">
        {images.length > 0 ? (
          <Image
            src={images[current]}
            alt={alt}
            fill
            preload
            sizes="(max-width: 1024px) 100vw, 50vw"
            unoptimized={skipOptimiser(images[current])}
            className="object-cover"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-[#9B1C1C] font-semibold">Photo coming soon</span>
        )}
      </div>
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto p-1">
          {images.map((img, i) => (
            <button
              key={img}
              type="button"
              onClick={() => setCurrent(i)}
              aria-label={`Show photo ${i + 1} of ${images.length}`}
              aria-pressed={current === i}
              className={`relative w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 ${current === i ? 'ring-2 ring-[#D4A017]' : ''}`}
            >
              <Image src={img} alt="" fill sizes="96px" unoptimized={skipOptimiser(img)} className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
