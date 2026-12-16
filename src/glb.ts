/* Minimal glTF 2.0 binary reader for the engine viewer.
   Handles what this project ships: a single .glb with KHR_mesh_quantization
   (normalised integer attributes) and no texture maps. No Draco, no skinning,
   no animation: the engine asset is pre-decoded and quantised at build time. */

import { readZip } from './zip';

export type GlbPrim = {
    pos: ArrayBufferView;
    posType: number;      // gl.FLOAT / gl.SHORT / gl.BYTE
    posNorm: boolean;
    norm: ArrayBufferView | null;
    normType: number;
    normNorm: boolean;
    idx: ArrayBufferView;
    idxType: number;      // gl.UNSIGNED_SHORT / gl.UNSIGNED_INT
    count: number;
    base: number[];
    metal: number;
    rough: number;
    uv: ArrayBufferView | null;
    uvType: number;
    uvNorm: boolean;
    tex: number;          // index into GlbModel.images, -1 when untextured
    clear: number;        // clearcoat factor (0..1)
    glass: boolean;       // KHR_materials_transmission: window glass, not paint
    matName: string;      // source material name, used for tyres and trim
};

export type GlbNode = {
    name: string;
    matrix: number[];     // column-major 4x4, world
    prims: GlbPrim[];
    center: number[];     // world AABB centre of this node's own meshes
    radius: number;
};

export type GlbModel = {
    nodes: GlbNode[];
    min: number[];
    max: number[];
    images: string[];     // data URLs for baseColor textures
};

const COMP: Record<number, { size: number; ctor: any }> = {
    5120: { size: 1, ctor: Int8Array },
    5121: { size: 1, ctor: Uint8Array },
    5122: { size: 2, ctor: Int16Array },
    5123: { size: 2, ctor: Uint16Array },
    5125: { size: 4, ctor: Uint32Array },
    5126: { size: 4, ctor: Float32Array },
};
const TYPE_N: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

function ident(): number[] {
    return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
}

function mul(a: number[], b: number[]): number[] {
    const o = new Array(16).fill(0);
    for (let c = 0; c < 4; c += 1) {
        for (let r = 0; r < 4; r += 1) {
            let s = 0;
            for (let k = 0; k < 4; k += 1) s += a[k * 4 + r] * b[c * 4 + k];
            o[c * 4 + r] = s;
        }
    }
    return o;
}

function fromTRS(t: number[], r: number[], s: number[]): number[] {
    const [x, y, z, w] = r;
    const m = [
        (1 - 2 * (y * y + z * z)) * s[0], 2 * (x * y + z * w) * s[0], 2 * (x * z - y * w) * s[0], 0,
        2 * (x * y - z * w) * s[1], (1 - 2 * (x * x + z * z)) * s[1], 2 * (y * z + x * w) * s[1], 0,
        2 * (x * z + y * w) * s[2], 2 * (y * z - x * w) * s[2], (1 - 2 * (x * x + y * y)) * s[2], 0,
        t[0], t[1], t[2], 1,
    ];
    return m;
}

function apply(m: number[], v: number[]): number[] {
    return [
        m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12],
        m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13],
        m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14],
    ];
}


/* Rebuilds smooth vertex normals for meshes shipped without them.
   Quantised positions are normalised to -1..1 first; a uniform quantisation
   scale keeps the normal directions correct. */
function buildNormals(pos: ArrayLike<number>, normalized: boolean, comps: number, idx: ArrayLike<number>, idxType: number): Float32Array {
    const n = (pos as any).length / 3;
    const p = new Float32Array(n * 3);
    const div = normalized ? (pos instanceof Int16Array ? 32767 : pos instanceof Int8Array ? 127 : 65535) : 1;
    for (let i = 0; i < n * 3; i += 1) p[i] = (pos as any)[i] / div;
    const out = new Float32Array(n * 3);
    for (let i = 0; i + 2 < (idx as any).length; i += 3) {
        const a = (idx as any)[i] * 3, b = (idx as any)[i + 1] * 3, c = (idx as any)[i + 2] * 3;
        const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2];
        const vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        out[a] += nx; out[a + 1] += ny; out[a + 2] += nz;
        out[b] += nx; out[b + 1] += ny; out[b + 2] += nz;
        out[c] += nx; out[c + 1] += ny; out[c + 2] += nz;
    }
    for (let i = 0; i < n * 3; i += 3) {
        const l = Math.hypot(out[i], out[i + 1], out[i + 2]) || 1;
        out[i] /= l; out[i + 1] /= l; out[i + 2] /= l;
    }
    return out;
}

/* The model ships as an inline data: URL. Decoding it here instead of through
   fetch() keeps the hero working under a strict connect-src CSP, which is one
   of the ways a browser can refuse a data: fetch. */
function dataUrlBytes(url: string): ArrayBuffer | null {
    const comma = url.indexOf(',');
    if (comma < 0) return null;
    const meta = url.slice(5, comma);
    const body = url.slice(comma + 1);
    if (meta.indexOf('base64') < 0) return null;
    const bin = atob(body);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
    return out.buffer;
}

export async function loadGlb(url: string): Promise<GlbModel> {
    let buf: ArrayBuffer;
    if (url.slice(0, 5) === 'data:') {
        const direct = dataUrlBytes(url);
        if (!direct) throw new Error('bad data url');
        buf = direct;
    } else {
        const res = await fetch(url);
        if (!res.ok) throw new Error('model ' + res.status);
        buf = await res.arrayBuffer();
        /* The bundler will not emit .glb, so the model ships zipped; unpack it
           before parsing. A plain .glb would start with 'glTF'. */
        if (new DataView(buf).getUint32(0, true) === 0x04034b50) {
            buf = await readZip(buf, 'v8-engine.glb');
        }
    }
    const dv = new DataView(buf);
    if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('not a glb');
    const total = dv.getUint32(8, true);
    let off = 12;
    let json: any = null;
    let bin: ArrayBuffer | null = null;
    while (off < total) {
        const len = dv.getUint32(off, true);
        const type = dv.getUint32(off + 4, true);
        const start = off + 8;
        if (type === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, start, len)));
        else if (type === 0x4e4942) bin = buf.slice(start, start + len);
        off = start + len;
    }
    if (!json || !bin) throw new Error('glb chunks');

    const images: string[] = (json.images || []).map((im: any) => {
        if (im.bufferView === undefined) return '';
        const bv = json.bufferViews[im.bufferView];
        const start = bv.byteOffset || 0;
        const bytes = new Uint8Array(bin as ArrayBuffer, start, bv.byteLength);
        let out = '';
        for (let i = 0; i < bytes.length; i += 1) out += String.fromCharCode(bytes[i]);
        return 'data:' + (im.mimeType || 'image/png') + ';base64,' + btoa(out);
    });

    const readAccessor = (i: number): { view: ArrayBufferView; type: number; normalized: boolean; comps: number; count: number } => {
        const a = json.accessors[i];
        const c = COMP[a.componentType];
        const comps = TYPE_N[a.type];
        const count = a.count;
        const bv = a.bufferView !== undefined ? json.bufferViews[a.bufferView] : null;
        const byteOffset = (bv?.byteOffset || 0) + (a.byteOffset || 0);
        const stride = bv?.byteStride || 0;
        const packed = comps * c.size;
        let view: ArrayBufferView;
        if (!stride || stride === packed) {
            view = new c.ctor(bin as ArrayBuffer, byteOffset, count * comps);
        } else {
            // de-interleave
            const out = new c.ctor(count * comps);
            const src = new DataView(bin as ArrayBuffer);
            for (let e = 0; e < count; e += 1) {
                for (let k = 0; k < comps; k += 1) {
                    const at = byteOffset + e * stride + k * c.size;
                    let v = 0;
                    if (a.componentType === 5126) v = src.getFloat32(at, true);
                    else if (a.componentType === 5123) v = src.getUint16(at, true);
                    else if (a.componentType === 5125) v = src.getUint32(at, true);
                    else if (a.componentType === 5122) v = src.getInt16(at, true);
                    else if (a.componentType === 5121) v = src.getUint8(at);
                    else v = src.getInt8(at);
                    (out as any)[e * comps + k] = v;
                }
            }
            view = out;
        }
        return { view, type: a.componentType, normalized: !!a.normalized, comps, count };
    };

    const GLTYPE: Record<number, number> = { 5126: 0x1406, 5123: 0x1403, 5125: 0x1405, 5122: 0x1402, 5121: 0x1401, 5120: 0x1400 };

    const nodes: GlbNode[] = [];
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];

    const walk = (i: number, parent: number[]) => {
        const n = json.nodes[i];
        let local = ident();
        if (n.matrix) local = n.matrix.slice();
        else local = fromTRS(n.translation || [0, 0, 0], n.rotation || [0, 0, 0, 1], n.scale || [1, 1, 1]);
        const world = mul(parent, local);
        if (n.mesh !== undefined) {
            const mesh = json.meshes[n.mesh];
            const prims: GlbPrim[] = [];
            const lo = [Infinity, Infinity, Infinity];
            const hi = [-Infinity, -Infinity, -Infinity];
            mesh.primitives.forEach((p: any) => {
                const pos = readAccessor(p.attributes.POSITION);
                const nrm = p.attributes.NORMAL !== undefined ? readAccessor(p.attributes.NORMAL) : null;
                const idx = p.indices !== undefined ? readAccessor(p.indices) : null;
                const mat = p.material !== undefined ? json.materials[p.material] : null;
                const pbr = mat?.pbrMetallicRoughness || {};
                const base = (pbr.baseColorFactor || [0.7, 0.7, 0.72, 1]).slice(0, 3);
                const uvAcc = p.attributes.TEXCOORD_0 !== undefined ? readAccessor(p.attributes.TEXCOORD_0) : null;
                const texRef = pbr.baseColorTexture && pbr.baseColorTexture.index !== undefined ? json.textures[pbr.baseColorTexture.index] : null;
                const texSrc = texRef ? (texRef.source ?? texRef.extensions?.EXT_texture_webp?.source) : undefined;
                const texIdx = texSrc !== undefined ? texSrc : -1;
                const clear = mat?.extensions?.KHR_materials_clearcoat?.clearcoatFactor ?? 0;
                const trans = mat?.extensions?.KHR_materials_transmission?.transmissionFactor ?? 0;
                const acc = json.accessors[p.attributes.POSITION];
                if (acc.min && acc.max) {
                    // quantised accessors store min/max in integer units; the GPU reads them normalised
                    const nd = acc.normalized
                        ? (acc.componentType === 5122 ? 32767 : acc.componentType === 5120 ? 127 : acc.componentType === 5121 ? 255 : 65535)
                        : 1;
                    for (let c = 0; c < 8; c += 1) {
                        const v = [
                            (c & 1 ? acc.max[0] : acc.min[0]) / nd,
                            (c & 2 ? acc.max[1] : acc.min[1]) / nd,
                            (c & 4 ? acc.max[2] : acc.min[2]) / nd,
                        ];
                        const w = apply(world, v);
                        for (let k = 0; k < 3; k += 1) { lo[k] = Math.min(lo[k], w[k]); hi[k] = Math.max(hi[k], w[k]); }
                    }
                }
                if (idx) {
                    const builtNorm = nrm ? null : buildNormals(pos.view as any, pos.normalized, pos.comps, idx.view as any, idx.type);
                    prims.push({
                        pos: pos.view, posType: GLTYPE[pos.type], posNorm: pos.normalized,
                        norm: nrm ? nrm.view : builtNorm, normType: nrm ? GLTYPE[nrm.type] : 0x1406, normNorm: nrm ? nrm.normalized : false,
                        idx: idx.view, idxType: GLTYPE[idx.type], count: idx.count,
                        base, metal: pbr.metallicFactor ?? 1, rough: pbr.roughnessFactor ?? 0.45,
                        glass: trans > 0.05,
                        matName: mat?.name || '',
                        uv: uvAcc ? uvAcc.view : null, uvType: uvAcc ? GLTYPE[uvAcc.type] : 0, uvNorm: uvAcc ? uvAcc.normalized : false,
                        tex: texIdx, clear,
                    });
                }
            });
            if (prims.length) {
                for (let k = 0; k < 3; k += 1) { min[k] = Math.min(min[k], lo[k]); max[k] = Math.max(max[k], hi[k]); }
                nodes.push({
                    name: n.name || mesh.name || 'part',
                    matrix: world,
                    prims,
                    center: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2],
                    radius: Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2,
                });
            }
        }
        (n.children || []).forEach((c: number) => walk(c, world));
    };
    (json.scenes?.[json.scene ?? 0]?.nodes || []).forEach((r: number) => walk(r, ident()));
    return { nodes, min, max, images };
}
