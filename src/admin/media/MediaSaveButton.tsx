'use client'

import { SaveButton, toast, useForm } from '@payloadcms/ui'
import type { MouseEvent } from 'react'

import { mediaFileProblem } from '@/lib/mediaFile'

/** Payload validates this form only on the server, after the whole photo has uploaded. This checks it first. */
export default function MediaSaveButton() {
  const { getField, setSubmitted } = useForm()

  const check = (event: MouseEvent) => {
    const file = getField('file')?.value
    const fileProblem = file instanceof File ? mediaFileProblem(file.name, file.type) : undefined
    const altMissing = !String(getField('alt')?.value ?? '').trim()
    if (!fileProblem && !altMissing) return

    event.stopPropagation()
    // Shows the form's own error on the empty Alt field
    setSubmitted(true)
    toast.error(fileProblem ?? 'Add alt text: a short description of the photo')
  }

  return (
    <div onClickCapture={check}>
      <SaveButton />
    </div>
  )
}
