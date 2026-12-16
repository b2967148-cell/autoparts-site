/* Loads three.js, GLTFLoader, Reflector and the meshopt decoder as one lazily
   fetched module, so none of them sit in main.js on the critical path.
   The renderer ships as a deflated zip entry (about 212 KB) and is imported from
   a blob URL once the browser is idle. */

import vendorZip from './automotive/vendor/three-vendor.js.zip';
import { readZip } from './zip';

export type Vendor = {
    THREE: Record<string, any>;
    GLTFLoader: any;
    Reflector: any;
    MeshoptDecoder: any;
};

let pending: Promise<Vendor> | null = null;

export function loadVendor(): Promise<Vendor> {
    if (pending) return pending;
    pending = (async () => {
        const response = await fetch(vendorZip);
        if (!response.ok) throw new Error('renderer fetch failed: ' + response.status);
        const buffer = await response.arrayBuffer();
        const code = await readZip(buffer, 'three-vendor.js');
        const blob = new Blob([code], { type: 'text/javascript' });
        const url = URL.createObjectURL(blob);
        try {
            const mod = await import(/* @vite-ignore */ url);
            return { THREE: mod.THREE, GLTFLoader: mod.GLTFLoader, Reflector: mod.Reflector, MeshoptDecoder: mod.MeshoptDecoder };
        } finally {
            URL.revokeObjectURL(url);
        }
    })();
    return pending;
}
