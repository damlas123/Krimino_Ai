import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
 
export async function GET() {
  const data = await prisma.olaylar.findMany({ orderBy: { id: "desc" } });
  return NextResponse.json(data);
}
 
export async function POST(req: NextRequest) {
  const body = await req.json();
   console.log("Gelen Form Verisi:", body);
  const record = await prisma.olaylar.create({
    data: {
      olay_turu:        body.olay_turu,
      konum:            body.konum,
      aciklama:         body.aciklama || "",
      oncelik_seviyesi: body.oncelik_seviyesi || "Orta",
      tarih_saat:       new Date(),
    },
  });
  return NextResponse.json(record, { status: 201 });
}
 