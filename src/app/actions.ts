"use server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function handleVakaGuncelleme(formData: FormData) {
  const olayIdRaw = formData.get("olay_id");
  if (!olayIdRaw) return { success: false, error: "Vaka ID bulunamadı." };
  
  const olayId = parseInt(olayIdRaw as string);
  const tip = formData.get("tip") as string;

  try {
    if (tip === "kanit") {
      await prisma.kanitlar.create({
        data: {
          olay_id:    olayId,
          kanit_turu: formData.get("kanit_turu") as string,
          aciklama:   formData.get("aciklama") as string,
          dosya_yolu: (formData.get("dosya_yolu") as string) || null,
        },
      });
    } else if (tip === "tanik") {
      await prisma.taniklar.create({
        data: {
          olay_id: olayId,
          ad:      formData.get("ad") as string,
          soyad:   (formData.get("soyad") as string) || "Belirtilmemiş", // Şemada zorunlu olduğu için boş kalmamalı
          ifade:   formData.get("ifade") as string,
        },
      });
    } else if (tip === "supheli") {
      const supheli = await prisma.supheliler.create({
        data: {
          ad:    formData.get("ad") as string,
          soyad: formData.get("soyad") as string,
          tc_no: (formData.get("tc_no") as string) || null,
        },
      });
      await prisma.supheli_olay_baglantisi.create({
        data: {
          supheli_id: supheli.id,
          olay_id:    olayId,
          rol:        (formData.get("rol") as string) || "Şüpheli",
        },
      });
    }

    // ÖNEMLİ: URL yapın /records/analiz/[id] ise burası doğru.
    revalidatePath(`/records/analiz/${olayId}`);
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("DB Hatası:", error);
    return { success: false };
  }
}