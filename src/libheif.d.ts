// Browser build shipped with the decoder embedded. Only the API used by ourTime.
declare module "libheif-js/libheif-wasm/libheif-bundle.mjs" {
  interface Handle {
    handle: unknown;
    is_primary(): boolean;
    get_width(): number;
    get_height(): number;
    free(): void;
  }
  interface Decoder {
    decoder?: unknown;
    decode(bytes: Uint8Array): Handle[];
  }
  interface Plane {
    width: number;
    height: number;
    stride: number;
    data: Uint8Array;
    id: unknown;
  }
  interface Library {
    HeifDecoder: new () => Decoder;
    heif_context_free(handle: unknown): void;
    heif_image_release(image: unknown): void;
    heif_colorspace: { heif_colorspace_RGB: unknown };
    heif_chroma: { heif_chroma_interleaved_RGBA: unknown };
    heif_channel: { heif_channel_interleaved: unknown };
    heif_js_decode_image2(
      handle: unknown,
      space: unknown,
      chroma: unknown,
    ): Promise<{ image: unknown; channels: Plane[]; code?: unknown }>;
  }
  export default function init(): Promise<Library>;
}
