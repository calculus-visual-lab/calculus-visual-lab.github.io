// The CSS font remains the standard path. Some browsers reject a face
// during its initial CSS load; reuse the same font bytes in that case.
(() => {
  if (!document.fonts || !window.FontFace) return;
  const base = document.currentScript.src;
  const faces = [
    ['Lab Song', 'book-song-regular.woff2?v=5.4', '400', '100 599', '微积分'],
    ['Lab Song', 'book-song-bold.woff2?v=5.4', '700', '600 900', '微积分'],
    ['STIX Two Math', 'stix-two-math.woff2?v=5.3', '400', '400', '∫'],
  ];
  window.calculusFontsReady = Promise.allSettled(faces.map(async ([family, path, weight, range, sample]) => {
    try {
      await document.fonts.load(`${weight} 1em "${family}"`, sample);
    } catch {
      const response = await fetch(new URL(path, base));
      if (!response.ok) throw Error('Font download failed: '+path);
      const fallback = new FontFace(family, await response.arrayBuffer(), {weight:range});
      document.fonts.add(await fallback.load());
    }
  }));
})();
