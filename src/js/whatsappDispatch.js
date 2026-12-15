export function canShareFileNatively(
  file,
  nav = typeof navigator !== 'undefined' ? navigator : undefined
) {
  if (!file || !nav) return false;
  if (typeof nav.share !== 'function' || typeof nav.canShare !== 'function') {
    return false;
  }
  try {
    return nav.canShare({ files: [file] });
  } catch {
    return false;
  }
}

export async function convertImageFileToPngBlob(file) {
  if (file.type === 'image/png') {
    return file;
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('No se pudo preparar la imagen.'));
          return;
        }
        ctx.drawImage(img, 0, 0);
        canvas.toBlob((blob) => {
          URL.revokeObjectURL(objectUrl);
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('No se pudo convertir la imagen a PNG.'));
          }
        }, 'image/png');
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Error al leer la imagen seleccionada.'));
    };
    img.src = objectUrl;
  });
}

export async function writePngBlobToClipboard(
  pngBlob,
  nav = typeof navigator !== 'undefined' ? navigator : undefined
) {
  if (!pngBlob || !nav?.clipboard?.write || typeof ClipboardItem === 'undefined') {
    return false;
  }
  try {
    const item = new ClipboardItem({ 'image/png': pngBlob });
    await nav.clipboard.write([item]);
    return true;
  } catch {
    return false;
  }
}

export async function dispatchWhatsAppWithDocument(params) {
  const nav =
    params.nav ?? (typeof navigator !== 'undefined' ? navigator : undefined);

  if (
    params.preferNativeShare &&
    params.file &&
    canShareFileNatively(params.file, nav) &&
    nav?.share
  ) {
    try {
      await nav.share({
        title: 'Solicitud Póliza CIVG Deportistas',
        text: params.text,
        files: [params.file],
      });
      return {
        method: 'native-share',
        imageCopied: false,
        aborted: false,
      };
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return {
          method: 'native-share',
          imageCopied: false,
          aborted: true,
        };
      }
    }
  }

  let copyPromise = Promise.resolve(false);
  const blobToCopy =
    params.pngBlob ?? (params.file?.type === 'image/png' ? params.file : null);
  if (blobToCopy) {
    copyPromise = writePngBlobToClipboard(blobToCopy, nav);
  }

  params.openLink(params.whatsappUrl);
  const imageCopied = await copyPromise;

  return {
    method: 'whatsapp-link',
    imageCopied,
    aborted: false,
  };
}
