// Turns a rendered card into a PNG. html-to-image is loaded only when needed.
export async function nodeToPng(node) {
  const { toPng } = await import('html-to-image');
  await document.fonts?.ready;
  return toPng(node, { pixelRatio: 2, cacheBust: true, backgroundColor: 'transparent' });
}

export async function dataUrlToBlob(dataUrl) {
  const res = await fetch(dataUrl);
  return res.blob();
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const input = document.createElement('textarea');
    input.value = text;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    const ok = document.execCommand('copy');
    input.remove();
    return ok;
  }
}
