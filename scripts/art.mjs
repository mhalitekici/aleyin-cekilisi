import sharp from "sharp";
const icon = await sharp("public/mark.svg", { density: 400 })
  .resize(155, 155)
  .png()
  .toBuffer();
await sharp({
  create: { width: 180, height: 180, channels: 3, background: "#090e24" },
})
  .composite([{ input: icon }])
  .png()
  .toFile("src/app/apple-icon.png");
const input = await sharp("public/torba.webp").resize(630, 630).toBuffer();
await sharp({
  create: { width: 1200, height: 630, channels: 3, background: "#050a1e" },
})
  .composite([
    { input, left: 570, top: 0 },
    {
      input: Buffer.from(
        '<svg width="560" height="230"><g font-family="Georgia,serif" font-size="56" fill="#ffe3a8"><text x="30" y="56">Aleyin Çekilişi</text><text x="30" y="149" font-size="45">Hediyeler sürpriz,</text><text x="30" y="208" font-size="45">mesafeler önemsiz.</text></g></svg>',
      ),
      left: 40,
      top: 190,
    },
  ])
  .jpeg({ quality: 90 })
  .toFile("public/social.jpg");
