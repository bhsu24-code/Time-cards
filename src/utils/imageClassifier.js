// Samples the top 40% of the image to determine background color.
// Blue-dominant → LAC Avionics; white/light → UPS.
export function classifyImage(imageFile) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(imageFile);
    const img = new Image();

    img.onload = () => {
      const scale = Math.min(200 / img.width, 200 / img.height, 1);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);

      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);

      const sampleH = Math.floor(canvas.height * 0.4);
      const { data } = ctx.getImageData(0, 0, canvas.width, sampleH);

      let bluePixels = 0, whitePixels = 0, total = 0;

      for (let i = 0; i < data.length; i += 16) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        total++;
        if (r > 200 && g > 200 && b > 200) {
          whitePixels++;
        } else if (b > 100 && b > r * 1.2 && b > g * 1.1) {
          bluePixels++;
        }
      }

      const blueRatio = bluePixels / total;
      const whiteRatio = whitePixels / total;

      if (blueRatio > 0.1 && blueRatio > whiteRatio) resolve('LAC');
      else if (whiteRatio > 0.3) resolve('UPS');
      else resolve(blueRatio >= whiteRatio ? 'LAC' : 'UPS');
    };

    img.onerror = () => reject(new Error('Failed to load image for classification'));
    img.src = url;
  });
}
