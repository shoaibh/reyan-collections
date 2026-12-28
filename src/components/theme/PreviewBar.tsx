import React from 'react'

export function PreviewBar({ name }: { name: string }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 border-b border-line bg-white px-4 text-sm text-ink">
      <span className="py-1.5">Previewing {name}. Only you can see this.</span>
      {/* Not a Link: prefetching the exit address would end the preview */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/festival-preview?exit=1" className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">
        Exit preview
      </a>
    </div>
  )
}
