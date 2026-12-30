export const heicPath = (name: string) => /\.hei[cf]$/i.test(name);
export const heicFile = (file: File) =>
  heicPath(file.name) || /^image\/hei[cf](-sequence)?$/i.test(file.type);
function checkSize(w: number, h: number) {
  if (
    !Number.isSafeInteger(w) ||
    !Number.isSafeInteger(h) ||
    w <= 0 ||
    h <= 0 ||
    w > 16384 ||
    h > 16384 ||
    w * h > 55_000_000
  )
    throw Error("photoSize");
}
// Decode only on explicit import. Leaving the module instance local allows
// the browser to reclaim the high-water mark of the WebAssembly heap.
async function pixels(data: ArrayBuffer) {
  const { default: init } = await import(
    "libheif-js/libheif-wasm/libheif-bundle.mjs"
  );
  const lib = await init();
  const decoder = new lib.HeifDecoder();
  try {
    const images = decoder.decode(new Uint8Array(data));
    try {
      const primary = images.find((x) => x.is_primary()) ?? images[0];
      if (!primary) throw Error("heicError");
      checkSize(primary.get_width(), primary.get_height());
      const decoded = await lib.heif_js_decode_image2(
        primary.handle,
        lib.heif_colorspace.heif_colorspace_RGB,
        lib.heif_chroma.heif_chroma_interleaved_RGBA,
      );
      if (!decoded?.image || decoded.code) throw Error("heicError");
      try {
        const plane = decoded.channels.find(
          (c) => c.id === lib.heif_channel.heif_channel_interleaved,
        );
        if (!plane) throw Error("heicError");
        const { width, height, stride, data: rgba } = plane;
        checkSize(width, height);
        // Rows in libheif can contain alignment bytes. Do not copy padding.
        const n = width * 4;
        if (stride < n || rgba.length < (height - 1) * stride + n)
          throw Error("heicError");
        const out = new ImageData(width, height);
        for (let i = 0; i < height; i++)
          out.data.set(rgba.subarray(i * stride, i * stride + n), i * n);
        return out;
      } finally {
        lib.heif_image_release(decoded.image);
      }
    } finally {
      for (const image of images) image.free();
    }
  } finally {
    if (decoder.decoder) lib.heif_context_free(decoder.decoder);
  }
}
export async function toJpeg(
  data: ArrayBuffer,
  options: { jpegQuality: number; fullResolution: boolean },
): Promise<ArrayBuffer> {
  const canvas = createEl("canvas");
  let bitmap: ImageBitmap | undefined;
  try {
    if (data.byteLength > 64 * 1024 * 1024) throw Error("photoSize");
    // WebKit can sometimes decode the original itself. Chromium uses libheif.
    if (typeof createImageBitmap === "function") {
      try {
        bitmap = await createImageBitmap(
          new Blob([data], { type: "image/heic" }),
          { imageOrientation: "from-image" },
        );
      } catch {
        /* Fall back to the bundled decoder. */
      }
    }
    const image = bitmap ?? (await pixels(data));
    checkSize(image.width, image.height);
    const scale = options.fullResolution
      ? 1
      : Math.min(1, 2048 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("heicError");
    ctx.imageSmoothingQuality = "high";
    if (!(image instanceof ImageData)) {
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    } else if (scale === 1) {
      ctx.putImageData(image, 0, 0);
    } else {
      // putImageData ignores transforms. Draw the decoded pixels once at the target size.
      const source = createEl("canvas");
      try {
        source.width = image.width;
        source.height = image.height;
        const pixelsContext = source.getContext("2d");
        if (!pixelsContext) throw Error("heicError");
        pixelsContext.putImageData(image, 0, 0);
        ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
      } finally {
        source.width = source.height = 0;
      }
    }
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", options.jpegQuality / 100),
    );
    if (!blob?.size || blob.type !== "image/jpeg") throw Error("heicError");
    return await blob.arrayBuffer();
  } catch (err) {
    if (err instanceof Error && err.message === "photoSize") throw err;
    throw Error("heicError");
  } finally {
    bitmap?.close();
    canvas.width = canvas.height = 0;
  }
}
