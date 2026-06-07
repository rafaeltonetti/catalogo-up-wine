import { supabase } from "../config/supabaseClient";

// Obter todos os vinhos
export async function fetchWines() {
  const { data, error } = await supabase
    .from("wines")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Erro ao buscar vinhos:", error);
    throw error;
  }

  return data || [];
}

// Adicionar novo vinho
export async function addWine(wine) {
  const { data, error } = await supabase
    .from("wines")
    .insert([
      {
        name: wine.name,
        country: wine.country,
        region: wine.region,
        grape: wine.grape,
        type: wine.type,
        sweetness: wine.sweetness,
        category: wine.category,
        year: wine.year,
        price: wine.price,
        rating: wine.rating,
        description: wine.description,
        image_url: wine.image_url || null,
        created_at: new Date().toISOString(),
      },
    ])
    .select();

  if (error) {
    console.error("❌ Erro ao adicionar vinho:", {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code,
    });
    throw new Error(
      `Erro ao adicionar vinho: ${error.message}${error.details ? ` - ${error.details}` : ""}`
    );
  }

  return data?.[0];
}

// Atualizar vinho
export async function updateWine(id, wine) {
  const { data, error } = await supabase
    .from("wines")
    .update({
      name: wine.name,
      country: wine.country,
      region: wine.region,
      grape: wine.grape,
      type: wine.type,
      sweetness: wine.sweetness,
      category: wine.category,
      year: wine.year,
      price: wine.price,
      rating: wine.rating,
      description: wine.description,
      image_url: wine.image_url || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select();

  if (error) {
    console.error("❌ Erro ao atualizar vinho:", {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code,
    });
    throw new Error(
      `Erro ao atualizar vinho: ${error.message}${error.details ? ` - ${error.details}` : ""}`
    );
  }

  return data?.[0];
}

// Remover vinho
export async function deleteWine(id) {
  const { error } = await supabase
    .from("wines")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("❌ Erro ao remover vinho:", {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code,
    });
    throw new Error(
      `Erro ao remover vinho: ${error.message}${error.details ? ` - ${error.details}` : ""}`
    );
  }
}

// Upload de imagem
export async function uploadWineImage(file, wineId) {
  try {
    // Validar arquivo
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      throw new Error("Arquivo muito grande. Máximo 5MB.");
    }

    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!validTypes.includes(file.type)) {
      throw new Error("Tipo de arquivo inválido. Use JPG, PNG, WebP ou GIF.");
    }

    // Gerar nome único
    const fileExt = file.name.split(".").pop().toLowerCase();
    const fileName = `wine-${wineId}-${Date.now()}.${fileExt}`;
    const filePath = `wine-images/${fileName}`;

    console.log("📤 Fazendo upload de:", fileName);

    // Fazer upload
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("wines")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("❌ Erro no upload:", uploadError);
      throw new Error(
        `Erro ao fazer upload: ${uploadError.message || "Desconhecido"}`
      );
    }

    // Obter URL pública
    const { data: publicData } = supabase.storage
      .from("wines")
      .getPublicUrl(filePath);

    const publicUrl = publicData?.publicUrl;

    if (!publicUrl) {
      throw new Error("Não foi possível obter URL pública da imagem");
    }

    console.log("✅ Imagem uploaded com sucesso:", publicUrl);
    return publicUrl;
  } catch (err) {
    console.error("❌ Erro no uploadWineImage:", err);
    throw err;
  }
}
