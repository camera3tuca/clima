/**
 * Robust image and file download helper for mobile, tablet, and desktop
 * Handles iframe sandboxing, Android Chrome restrictions, and Blob URL lifecycle
 */

export async function downloadFile(url: string, filename: string): Promise<boolean> {
  try {
    // 1. Fetch as blob
    const response = await fetch(url, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);

    // 2. Create invisible download anchor
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = blobUrl;
    a.download = filename;
    a.setAttribute('download', filename);
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);

    // 3. Dispatch click
    a.click();

    setTimeout(() => {
      document.body.removeChild(a);
      window.URL.revokeObjectURL(blobUrl);
    }, 1500);

    return true;
  } catch (err) {
    console.warn('Blob download fallback to direct window.open:', err);
    try {
      const absUrl = new URL(url, window.location.href).href;
      window.open(absUrl, '_blank', 'noopener,noreferrer');
      return true;
    } catch (_) {
      return false;
    }
  }
}

/**
 * Downloads image by drawing onto an in-memory canvas and triggering dataURL download
 * This bypasses sandboxed iframe blob restrictions in Android Chrome
 */
export async function downloadImageViaCanvas(url: string, filename: string): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('No canvas context');
        ctx.drawImage(img, 0, 0);

        canvas.toBlob((blob) => {
          if (!blob) {
            resolve(downloadFile(url, filename));
            return;
          }
          const blobUrl = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = blobUrl;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(blobUrl);
            resolve(true);
          }, 1000);
        }, 'image/png');
      } catch {
        resolve(downloadFile(url, filename));
      }
    };
    img.onerror = () => {
      resolve(downloadFile(url, filename));
    };
    img.src = url;
  });
}

/**
 * Shares image via native Android / iOS Web Share API
 */
export async function shareImageFile(url: string, filename: string, title: string = 'Imagem do Anúncio'): Promise<boolean> {
  if (typeof navigator !== 'undefined' && 'share' in navigator && 'canShare' in navigator) {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const file = new File([blob], filename, { type: 'image/png' });

      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: title,
          text: `Imagem para Google Ads: ${filename}`,
        });
        return true;
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        console.warn('Native share failed:', err);
      }
    }
  }
  return false;
}

export function getAbsoluteFileUrl(relativeUrl: string): string {
  try {
    return new URL(relativeUrl, window.location.origin).href;
  } catch {
    return relativeUrl;
  }
}
