const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const inputDir = path.join(__dirname, '../src/img');
const outputDir = path.join(inputDir, 'optimized');

const widths = [400, 800, 1200, 1600];

fs.mkdirSync(outputDir, { recursive: true });

async function optimizeImages() {
  const files = fs.readdirSync(inputDir)
    .filter(file => /\.(jpg|jpeg|png)$/i.test(file));

  const results = [];

  for (const file of files) {
    const input = path.join(inputDir, file);
    const name = path.parse(file).name;
    const originalSize = fs.statSync(input).size;
    const metadata = await sharp(input).metadata();

    const maxWidth = [5, 6, 7, 8].includes(metadata.orientation)
      ? metadata.height
      : metadata.width;

    const sizes = [...new Set(
      widths.map(width => Math.min(width, maxWidth))
    )];

    for (const width of sizes) {
      const output = path.join(
        outputDir,
        `${name}-${width}.webp`
      );

      await sharp(input)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(output);

      const newSize = fs.statSync(output).size;

      results.push({
        imatge: file,
        formatOriginal: path.extname(file),
        formatNou: 'WebP',
        amplada: width,
        originalKB: (originalSize / 1024).toFixed(2),
        optimitzatKB: (newSize / 1024).toFixed(2),
        reduccio: (
          (1 - newSize / originalSize) * 100
        ).toFixed(2) + '%'
      });
    }
  }

  console.table(results);

  fs.writeFileSync(
    path.join(__dirname, '../image-report.json'),
    JSON.stringify(results, null, 2)
  );
}

optimizeImages().catch(error => {
  console.error(error);
  process.exitCode = 1;
});