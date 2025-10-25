import { NextResponse } from 'next/server'

export function middleware(request) {
  // Your middleware logic here
  // For now, just pass through all requests
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)']
}
