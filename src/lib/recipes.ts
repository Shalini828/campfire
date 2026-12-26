export type Recipe = {
  id: string;
  title: string;
  note: string;
  photo: string;
  updatedAt: string | null;
};

const STORAGE_KEY = "campfireRecipes";

export function getRecipes(): Recipe[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (stored !== null) {
      const recipes = JSON.parse(stored);
      return Array.isArray(recipes) ? recipes : [];
    }

    // Preserve the original journal entry
    const photo = localStorage.getItem("foodPhoto") || "";
    const title = localStorage.getItem("foodTitle") || "";
    const note = localStorage.getItem("foodNote") || "";

    if (photo || title || note) {
      return [
        {
          id: "legacy-recipe",
          title: title || "Untitled recipe",
          note,
          photo,
          updatedAt: null,
        },
      ];
    }

    return [];
  } catch {
    return [];
  }
}

export function saveRecipes(recipes: Recipe[]) {
  if (recipes.length > 12) {
    throw new Error("Your local collection supports 12 recipes.");
  }

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(recipes)
  );

  localStorage.removeItem("foodPhoto");
  localStorage.removeItem("foodTitle");
  localStorage.removeItem("foodNote");
}

export async function compressPhoto(file: File) {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select an image.");
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Please use an image smaller than 10 MB.");
  }

  const image = await createImageBitmap(file);

  try {
    const canvas = document.createElement("canvas");

    const scale = Math.min(
      1,
      640 / Math.max(image.width, image.height)
    );

    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));

    const ctx = canvas.getContext("2d");

    if (!ctx) {
      throw new Error("Image processing unavailable.");
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.drawImage(
      image,
      0,
      0,
      canvas.width,
      canvas.height
    );

    return canvas.toDataURL("image/jpeg", 0.65);
  } finally {
    image.close();
  }
}