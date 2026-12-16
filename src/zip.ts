/* Minimal reader for a single-entry zip.
   The bundler accepts images, fonts and documents but not .glb or .js, so the
   model and the renderer ship as stored or deflated zip entries next to the
   source and are unpacked here. No library, no inflate implementation: the
   browser's own DecompressionStream does the work. */

export type ZipEntry = { name: string; data: ArrayBuffer };

function findEntry(buffer: ArrayBuffer, want?: string): ZipEntry {
    const view = new DataView(buffer);
    const bytes = new Uint8Array(buffer);
    if (view.getUint32(0, true) !== 0x04034b50) throw new Error('not a zip');

    const method = view.getUint16(8, true);
    const compressedSize = view.getUint32(18, true);
    const nameLen = view.getUint16(26, true);
    const extraLen = view.getUint16(28, true);
    const name = new TextDecoder().decode(bytes.subarray(30, 30 + nameLen));
    const start = 30 + nameLen + extraLen;

    if (want && name !== want) throw new Error('unexpected zip entry: ' + name);
    if (!compressedSize || start + compressedSize > bytes.length) throw new Error('zip entry is truncated');
    if (method !== 0 && method !== 8) throw new Error('unsupported zip method ' + method);

    return { name, data: buffer.slice(start, start + compressedSize) };
}

async function inflateRaw(data: ArrayBuffer): Promise<ArrayBuffer> {
    const Decompress = (window as unknown as { DecompressionStream?: new (format: string) => unknown }).DecompressionStream;
    if (!Decompress) throw new Error('no DecompressionStream');
    const stream = new (Decompress as unknown as { new (format: string): { readable: ReadableStream; writable: WritableStream } })('deflate-raw');
    const writer = stream.writable.getWriter();
    void writer.write(new Uint8Array(data));
    void writer.close();
    const response = new Response(stream.readable);
    return response.arrayBuffer();
}

/** Read the first entry of a zip, inflating it when it was deflated. */
export async function readZip(buffer: ArrayBuffer, want?: string): Promise<ArrayBuffer> {
    const view = new DataView(buffer);
    const method = view.getUint16(8, true);
    const entry = findEntry(buffer, want);
    if (method === 0) return entry.data;
    return inflateRaw(entry.data);
}
