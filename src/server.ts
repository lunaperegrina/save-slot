import handler, { createServerEntry } from '@tanstack/react-start/server-entry'
import { makeAuth } from './server/modules/auth/auth.server'

export default createServerEntry({
  fetch(request, options) {
    if (new URL(request.url).pathname.startsWith('/.well-known/')) {
      return makeAuth().handler(request)
    }
    return handler.fetch(request, options)
  },
})
