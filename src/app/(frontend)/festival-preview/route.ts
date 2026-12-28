import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import { PREVIEW_COOKIE } from '@/lib/data/festivals'
import { getClient } from '@/lib/data/getPayloadClient'

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const jar = await cookies()
  if (params.get('exit') === '1') {
    jar.delete(PREVIEW_COOKIE)
    redirect('/')
  }

  const payload = await getClient()
  const { user } = await payload.auth({ headers: request.headers })
  if (!user) redirect('/admin/login')

  const id = Number(params.get('id'))
  const festival =
    Number.isInteger(id) && id > 0
      ? await payload.findByID({
          collection: 'festivals',
          id,
          depth: 0,
          disableErrors: true,
          overrideAccess: true,
        })
      : null
  if (!festival) return new Response('Not found', { status: 404 })

  jar.set(PREVIEW_COOKIE, String(id), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 1800,
  })
  redirect('/')
}
