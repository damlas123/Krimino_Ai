import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export async function GET() {
  const data = await prisma.taniklar.findMany({
    orderBy: { id: "desc" },
    include: { olaylar: true },
  });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log("Gelen Tanık Verisi:", body);

    const vakaIdRaw = body.olay_id || body.olayId;

    const record = await prisma.taniklar.create({
      data: {
        ad:               body.ad,
        soyad:            body.soyad || "",
        ifade:            body.ifade || null,
        iletisim_bilgisi: body.iletisim_bilgisi || null,
        olay_id:          vakaIdRaw ? parseInt(vakaIdRaw) : null,
      },
    });

    if (vakaIdRaw) {
      revalidatePath(`/records/analiz/${parseInt(vakaIdRaw)}`);
      revalidatePath("/");
    }

    return NextResponse.json(record, { status: 201 });
  } catch (error: any) {
    console.error("Tanık POST Hatası:", error);
    return NextResponse.json({ error: "Kayıt sırasında hata oluştu", details: error.message }, { status: 500 });
  }
}