import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export async function GET() {
  const data = await prisma.kanitlar.findMany({
    orderBy: { id: "desc" },
    include: { olaylar: true },
  });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log("Gelen Kanıt Verisi:", body);

    const vakaIdRaw = body.olay_id || body.olayId;

    const record = await prisma.kanitlar.create({
      data: {
        kanit_turu: body.kanit_turu,
        aciklama:   body.aciklama   || null,
        dosya_yolu: body.dosya_yolu || null,
        olay_id:    vakaIdRaw ? parseInt(vakaIdRaw) : null,
      },
    });

    if (vakaIdRaw) {
      revalidatePath(`/records/analiz/${parseInt(vakaIdRaw)}`);
      revalidatePath("/");
    }

    return NextResponse.json(record, { status: 201 });
  } catch (error: any) {
    console.error("Kanıt POST Hatası:", error);
    return NextResponse.json({ error: "Kayıt sırasında hata oluştu", details: error.message }, { status: 500 });
  }
}