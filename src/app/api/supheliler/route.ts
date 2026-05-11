import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export async function GET() {
  const data = await prisma.supheliler.findMany({
    orderBy: { id: "desc" },
    include: {
      supheli_olay_baglantisi: {
        include: { olaylar: true },
      },
      analiz_sonuclari: true,
    },
  });
  return NextResponse.json(data);
}


export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Terminalde veriyi doğrulamak için log kalsın
    console.log("Gelen Form Verisi:", body);

    // 1. Şüpheli kaydını oluştur
    const supheli = await prisma.supheliler.create({
      data: {
        ad: body.ad,
        soyad: body.soyad,
        tc_no: body.tc_no || null,
        cinsiyet: body.cinsiyet || null,
        dogum_tarihi: body.dogum_tarihi ? new Date(body.dogum_tarihi) : null,
        profil_ozellikleri: body.profil_ozellikleri || null,
      },
    });

    // 2. Vaka bağlantısını kur (Hem olay_id hem olayId kontrolü ile)
    const vakaIdRaw = body.olay_id || body.olayId;

    if (vakaIdRaw && vakaIdRaw !== "") {
      const parsedOlayId = parseInt(vakaIdRaw);
      
      await prisma.supheli_olay_baglantisi.create({
        data: {
          supheli_id: supheli.id,
          olay_id: parsedOlayId,
          rol: body.rol || "Şüpheli",
        },
      });

      // Sayfayı anında güncellemek için cache'i temizle
      revalidatePath(`/records/analiz/${parsedOlayId}`);
      revalidatePath("/");
    }

    return NextResponse.json(supheli, { status: 201 });
  } catch (error: any) {
    console.error("API POST Hatası:", error);
    return NextResponse.json({ error: "Kayıt sırasında hata oluştu", details: error.message }, { status: 500 });
  }
}