// ================================================================
// DOSYA YERLEŞİMİ:
// app/api/taniklar/[id]/route.ts
// ================================================================
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function DELETE(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.taniklar.delete({ where: { id: parseInt(id) } });
  return NextResponse.json({ ok: true });
}
