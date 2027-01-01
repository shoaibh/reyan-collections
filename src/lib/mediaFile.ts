export const MEDIA_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MEDIA_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp']

const WRONG_TYPE = 'Upload JPG, PNG or WebP images (iPhone HEIC photos must be converted first)'
const WRONG_NAME = 'The file name must end in .jpg, .jpeg, .png or .webp'

/** Why this file can't be uploaded, or undefined when it can. Shared by the admin form and the server. */
export function mediaFileProblem(name?: string, mimeType?: string): string | undefined {
  if (mimeType && !MEDIA_MIME_TYPES.includes(mimeType)) return WRONG_TYPE
  const extension = name?.split('.').pop()?.toLowerCase() ?? ''
  if (!MEDIA_EXTENSIONS.includes(extension)) return mimeType ? WRONG_NAME : WRONG_TYPE
}
