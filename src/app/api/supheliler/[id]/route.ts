import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
 
export async function DELETE(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.supheliler.delete({ where: { id: parseInt(id) } });
  return NextResponse.json({ ok: true });
}
 