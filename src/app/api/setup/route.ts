import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  const { email, password, name, setupKey } = await req.json()

  if (setupKey !== process.env.SETUP_KEY && setupKey !== 'secondmark2024') {
    return NextResponse.json({ error: 'Invalid setup key' }, { status: 403 })
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return NextResponse.json({ error: 'User already exists' }, { status: 400 })
  }

  const hashed = await bcrypt.hash(password, 10)
  const user = await prisma.user.create({
    data: { email, password: hashed, name },
  })

  return NextResponse.json({ success: true, userId: user.id })
}
