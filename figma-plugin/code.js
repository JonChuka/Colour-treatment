// Colour Treatment – main thread (Figma sandbox)
figma.showUI(__html__, { width: 340, height: 680, themeColors: true });

const imageFill = n =>
  Array.isArray(n.fills) ? n.fills.find(f => f.type === 'IMAGE' && f.visible !== false && f.imageHash) : null;

async function sendSelection() {
  const n = figma.currentPage.selection[0];
  if (!n || !('exportAsync' in n)) { figma.ui.postMessage({ type: 'none' }); return; }
  let bytes, source;
  const f = imageFill(n);
  if (f) {
    // Original-resolution pixels, not the cropped/rendered node
    bytes = await figma.getImageByHash(f.imageHash).getBytesAsync();
    source = 'fill';
  } else {
    bytes = await n.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 2 } });
    source = 'export';
  }
  figma.ui.postMessage({ type: 'image', bytes, name: n.name, source });
}

figma.on('selectionchange', sendSelection);

figma.ui.onmessage = async m => {
  if (m.type === 'ready') {
    const p = await figma.clientStorage.getAsync('params');
    figma.ui.postMessage({ type: 'params', p });
    sendSelection();
  }
  if (m.type === 'save') figma.clientStorage.setAsync('params', m.p);

  if (m.type === 'apply') {
    const n = figma.currentPage.selection[0];
    if (!n) return figma.notify('Select a layer first');
    const img = figma.createImage(new Uint8Array(m.bytes));
    let target;

    if (m.source === 'fill') {
      target = m.mode === 'copy' ? n.clone() : n;
      if (m.mode === 'copy') { target.name = n.name + ' – treated'; target.x = n.x + n.width + 40; }
      let done = false;
      target.fills = target.fills.map(f => {
        if (!done && f.type === 'IMAGE' && f.visible !== false) { done = true; return Object.assign({}, f, { imageHash: img.hash }); }
        return f;
      });
    } else {
      // Non-image layer: place the treated render beside it as a new rectangle
      target = figma.createRectangle();
      target.name = n.name + ' – treated';
      target.resize(n.width, n.height);
      target.x = n.x + n.width + 40;
      target.y = n.y;
      target.fills = [{ type: 'IMAGE', imageHash: img.hash, scaleMode: 'FILL' }];
      n.parent.appendChild(target);
    }
    figma.currentPage.selection = [target];
    figma.viewport.scrollAndZoomIntoView([target]);
    figma.notify('Colour treatment applied');
  }
};
