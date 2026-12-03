import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { getServerSession } from './session.server'

export const getSession = createServerFn({ method: 'GET' }).handler(() =>
  getServerSession(getRequestHeaders()),
)
