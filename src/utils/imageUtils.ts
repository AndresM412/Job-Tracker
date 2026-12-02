const ALLOWED_MIME_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_RAW_FILE_BYTES = 5 * 1024 * 1024;
const AVATAR_SIZE_PX = 256;
const MAX_DATA_URI_LENGTH = 190_000;

/**
 * Redimensiona y recorta en cuadrado (256x256) una imagen de avatar en el navegador,
 * bloqueando SVG/tipos inseguros antes de serializar a Data URI base64.
 */
export async function resizeAvatarFile(file: File): Promise<string> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("Please upload a PNG, JPG, or WebP image (SVG is not allowed).");
  }

  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error("Image file is too large. Please choose a file under 5 MB.");
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Could not read the selected image file."));
      image.src = objectUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = AVATAR_SIZE_PX;
    canvas.height = AVATAR_SIZE_PX;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas image processing is unavailable in this browser.");
    }

    const side = Math.min(img.width, img.height);
    const offsetX = Math.max(0, (img.width - side) / 2);
    const offsetY = Math.max(0, (img.height - side) / 2);

    ctx.drawImage(
      img,
      offsetX,
      offsetY,
      side,
      side,
      0,
      0,
      AVATAR_SIZE_PX,
      AVATAR_SIZE_PX,
    );

    let dataUrl = canvas.toDataURL("image/webp", 0.85);
    if (!dataUrl.startsWith("data:image/webp") || dataUrl.length > MAX_DATA_URI_LENGTH) {
      dataUrl = canvas.toDataURL("image/jpeg", 0.82);
    }

    if (dataUrl.length > MAX_DATA_URI_LENGTH) {
      dataUrl = canvas.toDataURL("image/jpeg", 0.65);
    }

    if (dataUrl.length > MAX_DATA_URI_LENGTH) {
      throw new Error("Processed image is still too large. Please try a simpler image.");
    }

    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
