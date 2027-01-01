export async function resize(file: File) {
  if (file.size > 12 * 1024 * 1024) throw new Error();
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    const size = Math.min(image.naturalWidth, image.naturalHeight);
    canvas.width = canvas.height = 480;
    const context = canvas.getContext('2d');
    if (!context) throw new Error();
    context.fillStyle = 'white';
    context.fillRect(0, 0, 480, 480);
    context.drawImage(
      image,
      (image.naturalWidth - size) / 2,
      (image.naturalHeight - size) / 2,
      size,
      size,
      0,
      0,
      480,
      480,
    );
    return canvas.toDataURL('image/jpeg', 0.88);
  } finally {
    URL.revokeObjectURL(url);
  }
}
