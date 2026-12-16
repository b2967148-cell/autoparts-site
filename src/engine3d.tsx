import React, { useEffect, useRef, useState } from 'react';
import { useI18n } from './i18n';
import { ENGINE_MODEL_URL } from './model-url';
import { EXPLODED_IMAGE } from './media';
import { loadGlb, type GlbModel, type GlbNode, type GlbPrim } from './glb';

/**
 * Interactive engine explorer.
 *
 * Geometry: "Disassembled V8 Engine Block" by Tomaso, CC BY 4.0, from Sketchfab.
 * The asset is decoded from Draco and quantised at build time so the page needs
 * no decoder at runtime; it is drawn with a small custom WebGL renderer below
 * (PBR-ish studio shading, contact shadow, orbit/zoom/pan, exploded view).
 * Hotspots are anchored to real mesh groups and projected to the screen each
 * frame; each one is a real <button> in the accessibility tree.
 */

export type AssemblyId =
    | 'block' | 'head' | 'valveCover' | 'sump' | 'pistons' | 'crank'
    | 'timing' | 'waterPump' | 'intake' | 'exhaust' | 'flywheel';

export type Assembly = {
    id: AssemblyId;
    ar: string;
    en: string;
    defAr: string;
    defEn: string;
    anchor: [number, number, number];
    partIds: string[];
    category: string;
};

export const ASSEMBLIES: Assembly[] = [
    { id: 'block', ar: 'بلوك المحرك', en: 'Cylinder block', defAr: 'الهيكل المعدني اللي بيحمل السلندرات وعمود الكرنك، وأساس أي محرك.', defEn: 'The cast body that holds the cylinders and carries the crankshaft.', anchor: [0.4, 0.1, 1.15], category: 'engine', partIds: ['gawan-wesh', 'tarmba-zayt', 'bely-katina'] },
    { id: 'head', ar: 'وش السلندر', en: 'Cylinder head', defAr: 'الجزء اللي بيقفل السلندرات من فوق، وفيه غرف الاحتراق وممرات المياه والزيت.', defEn: 'Closes the top of the cylinders, and holds the combustion chambers and the water and oil passages.', anchor: [-0.9, 1.5, 1.1], category: 'engine', partIds: ['gawan-wesh', 'bogaihat', 'thermostat'] },
    { id: 'valveCover', ar: 'غطاء البوجيهات', en: 'Valve cover', defAr: 'الغطاء اللي بيحمي البوجيهات ورشاشات الزيت من التراب والزيت.', defEn: 'Covers the spark plugs and the oil spray, keeping dirt and oil where they belong.', anchor: [1.1, 2.15, 0.9], category: 'engine', partIds: ['gawan-ghata', 'bogaihat'] },
    { id: 'sump', ar: 'كرتير الزيت', en: 'Oil sump', defAr: 'حوض الزيت تحت المحرك، وبيمثل مخزون الزيت اللي الطرمبة بتسحب منه.', defEn: 'The oil pan under the block, and the reservoir the oil pump draws from.', anchor: [0.2, -1.7, 1.0], category: 'oils', partIds: ['zayt-5w30', 'filter-zayt', 'shahm'] },
    { id: 'pistons', ar: 'البساتم', en: 'Pistons', defAr: 'البساتم اللي بتتحرك جوه السلندرات وبتنقل الضغط لعمود الكرنك.', defEn: 'The pistons that travel inside the cylinders and pass the pressure to the crankshaft.', anchor: [1.9, 0.9, 1.1], category: 'engine', partIds: ['bogaihat', 'seer-mowaled'] },
    { id: 'crank', ar: 'عمود الكرنك', en: 'Crankshaft', defAr: 'العمود اللي بيحوّل حركة البساتم لحركة دوران تطلع للفتيس.', defEn: 'Turns the pistons up-and-down motion into rotation that reaches the gearbox.', anchor: [-1.6, -0.75, 1.1], category: 'engine', partIds: ['tarmba-zayt'] },
    { id: 'timing', ar: 'غطاء الكاتينة', en: 'Timing cover', defAr: 'غطاء الكاتينة اللي بيحمي سير أو جنزير التوقيت وبيحافظ على توقيت الصمامات.', defEn: 'Covers the timing belt or chain and keeps the valves timed to the crank.', anchor: [-2.4, 0.9, 0.9], category: 'engine', partIds: ['teqm-katina', 'bely-katina', 'seer-mowaled'] },
    { id: 'waterPump', ar: 'طرمبة المياه', en: 'Water pump', defAr: 'الطرمبة اللي بتدور سائل التبريد بين المحرك والرادياتير.', defEn: 'Circulates coolant between the engine and the radiator.', anchor: [-1.6, -0.3, 1.25], category: 'engine', partIds: ['tarmba-mayah', 'maya-radiator', 'thermostat'] },
    { id: 'intake', ar: 'مجمع السحب', en: 'Intake manifold', defAr: 'مجمع السحب اللي بيوزّع الهوا على السلندرات، وفيه بيتفلتر الهوا.', defEn: 'Distributes air to the cylinders, with the air filter upstream of it.', anchor: [1.2, 1.9, -0.4], category: 'filters', partIds: ['filter-hawa', 'filter-hawa-riyadi', 'filter-hawa-denso'] },
    { id: 'exhaust', ar: 'مجمع العادم', en: 'Exhaust manifold', defAr: 'مجمع العادم اللي بيجمع غازات الاحتراق ويطلعها للشكمان.', defEn: 'Collects the exhaust gases from the cylinders and sends them to the exhaust pipe.', anchor: [-1.1, 0.7, -1.1], category: 'engine', partIds: ['hassas-shakman', 'gawan-wesh'] },
    { id: 'flywheel', ar: 'الحدافة', en: 'Flywheel', defAr: 'الحدافة اللي بتخزن طاقة الدوران وبتوصل حركة المحرك للدبرياج والمارش.', defEn: 'Stores rotational energy and connects the engine to the clutch and the starter.', anchor: [2.6, -0.5, 0.6], category: 'engine', partIds: ['march', 'dynamo'] },
];

/* Which assembly a catalogue part genuinely belongs to in the licensed model.
   Parts that are not visible geometry in the block assembly (fluids, battery,
   wheel bearing, belts) are deliberately absent, so the product page offers no
   3D tab for them instead of pointing at an unrelated assembly. */
export const PRODUCT_ASSEMBLY: Record<string, string> = {
    'gawan-wesh': 'head',
    'bogaihat': 'head',
    'gawan-ghata': 'valveCover',
    'tarmba-zayt': 'sump',
    'teqm-katina': 'timing',
    'bely-katina': 'timing',
    'tarmba-mayah': 'waterPump',
    'thermostat': 'waterPump',
    'hassas-shakman': 'exhaust',
    'filter-hawa': 'intake',
    'filter-hawa-riyadi': 'intake',
    'filter-hawa-denso': 'intake',
};

type M4 = Float32Array;

const mat4 = (): M4 => {
    const m = new Float32Array(16);
    m[0] = m[5] = m[10] = m[15] = 1;
    return m;
};

function multiply(out: M4, a: M4, b: M4): M4 {
    for (let c = 0; c < 4; c += 1) {
        for (let r = 0; r < 4; r += 1) {
            out[c * 4 + r] =
                a[r] * b[c * 4] +
                a[4 + r] * b[c * 4 + 1] +
                a[8 + r] * b[c * 4 + 2] +
                a[12 + r] * b[c * 4 + 3];
        }
    }
    return out;
}

function perspective(out: M4, fovy: number, aspect: number, near: number, far: number): M4 {
    const f = 1 / Math.tan(fovy / 2);
    out.fill(0);
    out[0] = f / aspect;
    out[5] = f;
    out[10] = (far + near) / (near - far);
    out[11] = -1;
    out[14] = (2 * far * near) / (near - far);
    return out;
}

function lookAt(out: M4, eye: number[], center: number[], up: number[]): M4 {
    let zx = eye[0] - center[0];
    let zy = eye[1] - center[1];
    let zz = eye[2] - center[2];
    let len = Math.hypot(zx, zy, zz) || 1;
    zx /= len; zy /= len; zz /= len;
    let xx = up[1] * zz - up[2] * zy;
    let xy = up[2] * zx - up[0] * zz;
    let xz = up[0] * zy - up[1] * zx;
    len = Math.hypot(xx, xy, xz) || 1;
    xx /= len; xy /= len; xz /= len;
    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;
    out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
    out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
    out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
    out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
    out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
    out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
    out[15] = 1;
    return out;
}

function modelMatrix(out: M4, pos: number[], rotX: number, rotY: number): M4 {
    const cx = Math.cos(rotX), sx = Math.sin(rotX);
    const cy = Math.cos(rotY), sy = Math.sin(rotY);
    // R = Ry * Rx, then translate
    out[0] = cy; out[1] = sy * sx; out[2] = sy * cx; out[3] = 0;
    out[4] = 0; out[5] = cx; out[6] = -sx; out[7] = 0;
    out[8] = -sy; out[9] = cy * sx; out[10] = cy * cx; out[11] = 0;
    out[12] = pos[0]; out[13] = pos[1]; out[14] = pos[2]; out[15] = 1;
    return out;
}

/* ------------------------------- geometry -------------------------------- */

type Mesh = { positions: Float32Array; normals: Float32Array; indices: Uint16Array };

function boxMesh(w: number, h: number, d: number): Mesh {
    const x = w / 2, y = h / 2, z = d / 2;
    const faces: { n: number[]; v: number[][] }[] = [
        { n: [0, 0, 1], v: [[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]] },
        { n: [0, 0, -1], v: [[x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z]] },
        { n: [1, 0, 0], v: [[x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z]] },
        { n: [-1, 0, 0], v: [[-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z]] },
        { n: [0, 1, 0], v: [[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]] },
        { n: [0, -1, 0], v: [[-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z]] },
    ];
    const positions: number[] = [];
    const normals: number[] = [];
    const indices: number[] = [];
    faces.forEach((f, i) => {
        f.v.forEach((v) => { positions.push(v[0], v[1], v[2]); normals.push(f.n[0], f.n[1], f.n[2]); });
        const b = i * 4;
        indices.push(b, b + 1, b + 2, b, b + 2, b + 3);
    });
    return { positions: new Float32Array(positions), normals: new Float32Array(normals), indices: new Uint16Array(indices) };
}

/** Cylinder along the given axis, centred at the origin. */
function roundedBoxMesh(w: number, h: number, d: number, radius = 0.1, seg = 5): Mesh {
    const r = Math.min(radius, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
    const ix = w / 2 - r, iy = h / 2 - r, iz = d / 2 - r;
    const positions: number[] = [];
    const normals: number[] = [];
    const indices: number[] = [];
    const faces: { axis: 0 | 1 | 2; sign: 1 | -1 }[] = [
        { axis: 0, sign: 1 }, { axis: 0, sign: -1 },
        { axis: 1, sign: 1 }, { axis: 1, sign: -1 },
        { axis: 2, sign: 1 }, { axis: 2, sign: -1 },
    ];
    faces.forEach((f) => {
        const base = positions.length / 3;
        for (let a = 0; a <= seg; a += 1) {
            for (let b = 0; b <= seg; b += 1) {
                const u = (a / seg) * 2 - 1;
                const v = (b / seg) * 2 - 1;
                const p = [0, 0, 0];
                const half = [w / 2, h / 2, d / 2];
                p[f.axis] = half[f.axis] * f.sign;
                p[(f.axis + 1) % 3] = u * half[(f.axis + 1) % 3];
                p[(f.axis + 2) % 3] = v * half[(f.axis + 2) % 3];
                // project onto the rounded shell
                const inner = [ix, iy, iz];
                const q = [
                    Math.max(-inner[0], Math.min(inner[0], p[0])),
                    Math.max(-inner[1], Math.min(inner[1], p[1])),
                    Math.max(-inner[2], Math.min(inner[2], p[2])),
                ];
                let nx = p[0] - q[0], ny = p[1] - q[1], nz = p[2] - q[2];
                const len = Math.hypot(nx, ny, nz) || 1;
                nx /= len; ny /= len; nz /= len;
                positions.push(q[0] + nx * r, q[1] + ny * r, q[2] + nz * r);
                normals.push(nx, ny, nz);
            }
        }
        for (let a = 0; a < seg; a += 1) {
            for (let b = 0; b < seg; b += 1) {
                const i0 = base + a * (seg + 1) + b;
                const i1 = i0 + 1;
                const i2 = i0 + (seg + 1);
                const i3 = i2 + 1;
                if (f.sign > 0) indices.push(i0, i1, i3, i0, i3, i2);
                else indices.push(i0, i3, i1, i0, i2, i3);
            }
        }
    });
    return { positions: new Float32Array(positions), normals: new Float32Array(normals), indices: new Uint16Array(indices) };
}

function cylinderMesh(r: number, h: number, axis: 'x' | 'y' | 'z', segments = 20): Mesh {
    const positions: number[] = [];
    const normals: number[] = [];
    const indices: number[] = [];
    const half = h / 2;
    const put = (a: number, b: number, c: number, na: number, nb: number, nc: number) => {
        if (axis === 'y') { positions.push(a, b, c); normals.push(na, nb, nc); }
        else if (axis === 'x') { positions.push(b, a, c); normals.push(nb, na, nc); }
        else { positions.push(a, c, b); normals.push(na, nc, nb); }
    };
    for (let i = 0; i < segments; i += 1) {
        const a0 = (i / segments) * Math.PI * 2;
        const a1 = ((i + 1) / segments) * Math.PI * 2;
        const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        const base = positions.length / 3;
        put(c0 * r, -half, s0 * r, c0, 0, s0);
        put(c1 * r, -half, s1 * r, c1, 0, s1);
        put(c1 * r, half, s1 * r, c1, 0, s1);
        put(c0 * r, half, s0 * r, c0, 0, s0);
        indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    // caps
    [1, -1].forEach((sign) => {
        const center = positions.length / 3;
        put(0, sign * half, 0, 0, sign, 0);
        for (let i = 0; i <= segments; i += 1) {
            const a = (i / segments) * Math.PI * 2;
            put(Math.cos(a) * r, sign * half, Math.sin(a) * r, 0, sign, 0);
        }
        for (let i = 0; i < segments; i += 1) {
            if (sign > 0) indices.push(center, center + 1 + i, center + 2 + i);
            else indices.push(center, center + 2 + i, center + 1 + i);
        }
    });
    return { positions: new Float32Array(positions), normals: new Float32Array(normals), indices: new Uint16Array(indices) };
}

type Part = {
    id: AssemblyId;
    mesh: Mesh;
    base: number[];
    explode: number[];
    color: number[];
    metal?: number;
    rough?: number;
    aniso?: number;
    rotX?: number;
    rotY?: number;
    spin?: 'crank' | 'piston' | null;
    phase?: number;
};

/* --- material palette -------------------------------------------------------
   Colours are linear-ish base colours; metal/rough/aniso drive the PBR shader.
   Cast iron is dark and slightly rough, machined aluminium is brighter with a
   low roughness and strong anisotropy along the machined direction, anodised
   covers are dark with a soft sheen, and the store reds/blues stay as accents. */
const IRON: number[] = [0.105, 0.112, 0.130];
const ALU: number[] = [0.185, 0.196, 0.220];
const DARK: number[] = [0.030, 0.036, 0.055];
const RED: number[] = [0.42, 0.032, 0.052];
const PIPE: number[] = [0.115, 0.098, 0.088];

const MAT: Record<string, number[]> = {
    //            metal  rough  aniso
    block: [0.92, 0.58, 0.28],   // cast iron block
    head: [0.94, 0.30, 0.55],    // machined aluminium head
    valveCover: [0.72, 0.26, 0.12], // dark anodised cover
    sump: [0.80, 0.46, 0.18],    // pressed steel sump
    pistons: [0.96, 0.20, 0.62], // polished piston crowns and rods
    crank: [0.98, 0.17, 0.70],   // ground crankshaft journals
    flywheel: [0.95, 0.28, 0.75],// machined flywheel face
    timing: [0.68, 0.40, 0.10],  // timing cover
    waterPump: [0.86, 0.34, 0.22],
    intake: [0.90, 0.28, 0.45],  // cast aluminium manifold
    exhaust: [0.74, 0.60, 0.20], // heat-stained steel
};

function buildParts(): Part[] {
    const parts: Part[] = [];
    const add = (p: Part) => parts.push(p);

    add({ id: 'block', mesh: roundedBoxMesh(4.2, 2.1, 2.0, 0.16), base: [0, 0.1, 0], explode: [0, 0, 0], color: IRON });
    add({ id: 'head', mesh: roundedBoxMesh(4.2, 0.55, 1.95, 0.10), base: [0, 1.45, 0], explode: [0, 1.5, 0], color: ALU });
    add({ id: 'valveCover', mesh: roundedBoxMesh(3.7, 0.5, 1.7, 0.12), base: [0, 2.0, 0], explode: [0, 3.0, 0], color: DARK });
    add({ id: 'sump', mesh: roundedBoxMesh(3.5, 0.75, 1.7, 0.14), base: [0, -1.35, 0], explode: [0, -2.1, 0], color: DARK });

    for (let i = 0; i < 4; i += 1) {
        const x = -1.5 + i;
        add({ id: 'pistons', mesh: cylinderMesh(0.34, 0.72, 'y'), base: [x, 0.75, 0], explode: [0, 0.9, 0], color: ALU, spin: 'piston', phase: i * 0.9 });
        add({ id: 'pistons', mesh: cylinderMesh(0.07, 0.85, 'y'), base: [x, 0.2, 0], explode: [0, 0.35, 0], color: IRON, spin: 'piston', phase: i * 0.9 });
    }
    add({ id: 'crank', mesh: cylinderMesh(0.22, 4.1, 'x'), base: [0, -0.55, 0], explode: [0, -0.9, 0], color: IRON, spin: 'crank' });
    for (let i = 0; i < 4; i += 1) {
        add({ id: 'crank', mesh: cylinderMesh(0.3, 0.24, 'x'), base: [-1.5 + i, -0.55, 0.28], explode: [0, -0.9, 0.3], color: IRON, spin: 'crank' });
    }
    add({ id: 'flywheel', mesh: cylinderMesh(0.85, 0.22, 'x'), base: [2.35, -0.5, 0], explode: [1.6, -0.4, 0], color: IRON, spin: 'crank' });
    add({ id: 'timing', mesh: roundedBoxMesh(0.28, 2.2, 1.95, 0.08), base: [-2.2, 0.2, 0], explode: [-2.0, 0.1, 0], color: DARK });
    add({ id: 'waterPump', mesh: cylinderMesh(0.46, 0.42, 'x'), base: [-1.65, -0.35, 0.75], explode: [-1.3, -0.9, 1.0], color: ALU });

    // intake manifold: plenum plus four runners
    add({ id: 'intake', mesh: roundedBoxMesh(3.2, 0.42, 0.6, 0.14), base: [0, 2.35, -0.85], explode: [0, 2.2, -1.4], color: ALU });
    for (let i = 0; i < 4; i += 1) {
        add({ id: 'intake', mesh: cylinderMesh(0.14, 0.75, 'z'), base: [-1.5 + i, 2.15, -0.4], explode: [0, 1.9, -1.1], color: ALU, rotX: Math.PI / 2 });
    }
    // exhaust manifold: rail plus runners on the far side
    add({ id: 'exhaust', mesh: roundedBoxMesh(3.2, 0.34, 0.5, 0.12), base: [0, 0.55, -1.05], explode: [0, 0.4, -1.8], color: PIPE });
    for (let i = 0; i < 4; i += 1) {
        add({ id: 'exhaust', mesh: cylinderMesh(0.12, 0.6, 'z'), base: [-1.5 + i, 0.7, -0.85], explode: [0, 0.5, -1.6], color: PIPE, rotX: Math.PI / 2 });
    }
    // red accent: oil filter on the block
    add({ id: 'block', mesh: cylinderMesh(0.24, 0.5, 'z'), base: [1.4, -0.35, 1.0], explode: [0.4, -0.6, 1.2], color: RED, metal: 0.45, rough: 0.34, aniso: 0.05, rotX: Math.PI / 2 });

    parts.forEach((p) => {
        const m = MAT[p.id] || [0.85, 0.4, 0.2];
        if (p.metal === undefined) p.metal = m[0];
        if (p.rough === undefined) p.rough = m[1];
        if (p.aniso === undefined) p.aniso = m[2];
    });
    return parts;
}

const VERT = `
attribute vec3 aPos;
attribute vec3 aNormal;
uniform mat4 uVP;
uniform mat4 uModel;
varying vec3 vN;
varying vec3 vW;
void main() {
    vec4 w = uModel * vec4(aPos, 1.0);
    vW = w.xyz;
    vN = mat3(uModel) * aNormal;
    gl_Position = uVP * w;
}`;

const FRAG = `
precision mediump float;
varying vec3 vN;
varying vec3 vW;
uniform vec3 uEye;
uniform vec3 uBase;
uniform float uMetal;
uniform float uRough;
uniform float uAniso;
uniform float uMode;   /* 0 = part, 1 = studio floor */
uniform float uDim;

float D_GGX(float NoH, float a) {
    float a2 = a * a;
    float d = NoH * NoH * (a2 - 1.0) + 1.0;
    return a2 / (3.14159265 * d * d + 1e-4);
}
float V_Smith(float NoV, float NoL, float a) {
    float k = a * 0.5;
    return 0.25 / ((NoV * (1.0 - k) + k) * (NoL * (1.0 - k) + k) + 1e-4);
}
vec3 F_Schlick(vec3 f0, float u) {
    return f0 + (1.0 - f0) * pow(clamp(1.0 - u, 0.0, 1.0), 5.0);
}

/* procedural studio environment: dark room, overhead softbox, two side strips */
vec3 envSample(vec3 d, float rough) {
    vec3 top = vec3(0.030, 0.038, 0.058);
    vec3 hor = vec3(0.055, 0.066, 0.095);
    vec3 bot = vec3(0.010, 0.013, 0.022);
    vec3 c = d.y >= 0.0 ? mix(hor, top, pow(max(d.y, 0.0), 0.7)) : mix(hor, bot, pow(max(-d.y, 0.0), 0.5));
    // overhead softbox: narrow, very bright, blurred by roughness
    float box = smoothstep(0.82, 0.995, d.y);
    c += vec3(1.0, 0.98, 0.94) * box * (3.4 - rough * 2.9);
    // two tall side strips, the studio signature on machined metal
    float strip = smoothstep(0.86, 0.985, abs(d.x)) * smoothstep(-0.05, 0.45, d.y);
    c += vec3(0.55, 0.72, 1.0) * strip * (3.0 - rough * 2.4);
    // cool back rim wall
    float back = smoothstep(0.70, 0.98, -d.z) * smoothstep(-0.1, 0.4, d.y);
    c += vec3(0.6, 0.75, 1.0) * back * (1.4 - rough * 1.1);
    return c;
}

vec3 shadeLight(vec3 N, vec3 V, vec3 L, vec3 C, vec3 f0, vec3 diff, float a) {
    float NoL = max(dot(N, L), 0.0);
    if (NoL <= 0.0) return vec3(0.0);
    vec3 H = normalize(L + V);
    float NoH = max(dot(N, H), 0.0);
    float NoV = max(dot(N, V), 1e-3);
    float VoH = max(dot(V, H), 0.0);
    vec3 F = F_Schlick(f0, VoH);
    float D = D_GGX(NoH, a);
    float Vis = V_Smith(NoV, NoL, a);
    return (diff * 0.3183099 + F * D * Vis) * C * NoL;
}

float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void main() {
    vec3 N = normalize(vN);
    vec3 V = normalize(uEye - vW);

    if (uMode > 0.5) {
        vec2 p = vW.xz;
        float r = length(p);
        float fade = smoothstep(12.0, 3.0, r);
        float contact = exp(-(p.x * p.x * 0.16 + p.y * p.y * 1.05));
        vec3 c = mix(vec3(0.10, 0.12, 0.18), vec3(0.02, 0.026, 0.045), smoothstep(0.0, 7.5, r));
        c *= 1.0 - 0.92 * contact;
        float fres = pow(1.0 - clamp(V.y, 0.0, 1.0), 2.4);
        c += vec3(0.20, 0.36, 0.72) * fres * 0.55;
        c += vec3(0.13, 0.24, 0.58) * exp(-length(p - vec2(0.0, -1.7)) * 0.55) * 0.55;
        c += vec3(0.05, 0.09, 0.20) * exp(-length(p) * 0.32);
        gl_FragColor = vec4(c, fade * 0.96);
        return;
    }

    /* three point studio rig plus a low red kicker */
    vec3 L0 = normalize(vec3(0.55, 0.86, 0.62));
    vec3 L1 = normalize(vec3(-0.72, 0.26, 0.52));
    vec3 L2 = normalize(vec3(-0.20, 0.44, -0.88));
    vec3 L3 = normalize(vec3(0.86, -0.06, -0.34));
    vec3 C0 = vec3(1.0, 0.97, 0.92) * 2.9;
    vec3 C1 = vec3(0.34, 0.50, 0.88) * 0.55;
    vec3 C2 = vec3(0.30, 0.54, 1.0) * 0.95;
    vec3 C3 = vec3(1.0, 0.13, 0.19) * 0.32;

    /* surface break-up: cast texture plus fine machining lines where it fits */
    float grain = noise2(vW.xz * 6.0 + vW.y * 2.7) * 0.62 + noise2(vW.xy * 15.0 + vW.zy * 9.0) * 0.38;
    float stripes = 0.5 + 0.5 * sin(vW.x * 210.0 + vW.z * 55.0 + vW.y * 30.0);
    float machined = smoothstep(0.30, 0.70, uAniso) * stripes;

    vec3 base = pow(uBase, vec3(0.82)) * (0.96 + 0.14 * grain);
    float baseLum = dot(base, vec3(0.299, 0.587, 0.114));
    base = mix(base, vec3(0.23, 0.24, 0.27), smoothstep(0.17, 0.02, baseLum) * 0.8);
    base *= 1.0 + (machined - 0.5) * 0.14;

    float rough = clamp(uRough + (grain - 0.5) * 0.10 + (machined - 0.5) * 0.07, 0.05, 1.0);
    vec3 T = normalize(cross(N, vec3(0.0, 0.0, 1.0)) + vec3(0.0001, 0.0001, 0.0));
    float along = abs(dot(N, T));
    float a = max(mix(rough, rough * 0.42, uAniso * along), 0.045);

    vec3 f0 = mix(vec3(0.045), base, uMetal);
    vec3 diff = base * (1.0 - uMetal);

    vec3 col = vec3(0.0);
    col += shadeLight(N, V, L0, C0, f0, diff, a);
    col += shadeLight(N, V, L1, C1, f0, diff, a);
    col += shadeLight(N, V, L2, C2, f0, diff, a);
    col += shadeLight(N, V, L3, C3, f0, diff, a);

    float NoV = max(dot(N, V), 1e-3);
    vec3 irr = envSample(N, 1.0) * 0.16 + vec3(0.02, 0.024, 0.036);
    col += diff * irr;

    vec3 R = reflect(-V, N);
    vec3 pre = envSample(R, a);
    vec3 Fenv = f0 + (max(vec3(1.0 - a), f0) - f0) * pow(1.0 - NoV, 5.0);
    col += pre * Fenv * 1.02;

    float rim = pow(1.0 - NoV, 5.0);
    col += vec3(0.22, 0.42, 0.98) * rim * 0.52;
    col += vec3(1.0, 0.96, 0.90) * pow(1.0 - NoV, 3.0) * max(N.y, 0.0) * 0.30;
    col += vec3(1.0, 0.11, 0.17) * rim * 0.07;

    col *= uDim * 0.76;
    col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
    gl_FragColor = vec4(col, 1.0);
}`;

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
    return shader;
}


/* --------------------------- model preparation ---------------------------- */

const GROUP_LABEL: Record<string, { ar: string; en: string }> = {
    block: { ar: 'بلوك المحرك', en: 'Cylinder block' },
    head: { ar: 'وش السلندر', en: 'Cylinder head' },
    valveCover: { ar: 'غطاء البوجيهات', en: 'Valve cover' },
    sump: { ar: 'كرتير الزيت', en: 'Oil sump' },
    pistons: { ar: 'البساتم', en: 'Pistons' },
    crank: { ar: 'عمود الكرنك', en: 'Crankshaft' },
    intake: { ar: 'مجمع السحب', en: 'Intake manifold' },
    exhaust: { ar: 'مجمع العادم', en: 'Exhaust manifold' },
    timing: { ar: 'غطاء الكاتينة', en: 'Timing cover' },
    waterPump: { ar: 'طرمبة المياه', en: 'Water pump' },
    flywheel: { ar: 'الحدافة', en: 'Flywheel' },
};

type DrawItem = {
    prim: GlbPrim;
    matrix: Float32Array;   // world placement including global fit
    group: AssemblyId;
    center: number[];       // world centre after fit
    push: number[];         // direction to pull the part out when exploding
};

function fitModel(model: GlbModel) {
    const [minX, minY, minZ] = model.min;
    const [maxX, maxY, maxZ] = model.max;
    const height = Math.max(maxY - minY, 0.001);
    const scale = 9.0 / height;
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const cz = (minZ + maxZ) / 2;
    const G = new Float32Array([
        scale, 0, 0, 0,
        0, scale, 0, 0,
        0, 0, scale, 0,
        -cx * scale, -cy * scale, -cz * scale, 1,
    ]);
    return { G, scale, centre: [0, 0, 0], height: height * scale };
}

function groupForNode(node: GlbNode, fit: { G: Float32Array; height: number }, extent: { halfX: number }) {
    const c = node.center;
    const w = [
        fit.G[0] * c[0] + fit.G[4] * c[1] + fit.G[8] * c[2] + fit.G[12],
        fit.G[1] * c[0] + fit.G[5] * c[1] + fit.G[9] * c[2] + fit.G[13],
        fit.G[2] * c[0] + fit.G[6] * c[1] + fit.G[10] * c[2] + fit.G[14],
    ];
    const f = (w[1] + fit.height / 2) / fit.height; // 0 bottom, 1 top
    const side = Math.abs(w[0]) > extent.halfX * 0.62;
    if (side && f > 0.28 && f < 0.62) return 'exhaust' as AssemblyId;
    if (f > 0.86) return 'valveCover' as AssemblyId;
    if (f > 0.72) return 'head' as AssemblyId;
    if (f > 0.60) return 'head' as AssemblyId;
    if (f > 0.34) return 'block' as AssemblyId;
    if (f > 0.24) return 'crank' as AssemblyId;
    if (f > 0.12) return 'pistons' as AssemblyId;
    return 'sump' as AssemblyId;
}


type GLState = {
    gl: WebGLRenderingContext;
    program: WebGLProgram;
    uVP: WebGLUniformLocation | null;
    uModel: WebGLUniformLocation | null;
    uEye: WebGLUniformLocation | null;
    uBase: WebGLUniformLocation | null;
    uMetal: WebGLUniformLocation | null;
    uRough: WebGLUniformLocation | null;
    uAniso: WebGLUniformLocation | null;
    uMode: WebGLUniformLocation | null;
    uDim: WebGLUniformLocation | null;
};

type Buf = { pos: WebGLBuffer; norm: WebGLBuffer | null; idx: WebGLBuffer; count: number; posType: number; posNorm: boolean; normType: number; normNorm: boolean; idxType: number };

function makeProgram(gl: WebGLRenderingContext): { program: WebGLProgram; state: Omit<GLState, 'gl'> } | null {
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return null;
    const program = gl.createProgram();
    if (!program) return null;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    const g = (n: string) => gl.getUniformLocation(program, n);
    return {
        program,
        state: {
            program,
            uVP: g('uVP'), uModel: g('uModel'), uEye: g('uEye'), uBase: g('uBase'),
            uMetal: g('uMetal'), uRough: g('uRough'), uAniso: g('uAniso'), uMode: g('uMode'), uDim: g('uDim'),
        },
    };
}

function uploadPrim(gl: WebGLRenderingContext, prim: GlbPrim): Buf {
    const pos = gl.createBuffer() as WebGLBuffer;
    gl.bindBuffer(gl.ARRAY_BUFFER, pos);
    gl.bufferData(gl.ARRAY_BUFFER, prim.pos as any, gl.STATIC_DRAW);
    let norm: WebGLBuffer | null = null;
    if (prim.norm) {
        norm = gl.createBuffer() as WebGLBuffer;
        gl.bindBuffer(gl.ARRAY_BUFFER, norm);
        gl.bufferData(gl.ARRAY_BUFFER, prim.norm as any, gl.STATIC_DRAW);
    }
    const idx = gl.createBuffer() as WebGLBuffer;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, prim.idx as any, gl.STATIC_DRAW);
    return { pos, norm, idx, count: prim.count, posType: prim.posType, posNorm: prim.posNorm, normType: prim.normType, normNorm: prim.normNorm, idxType: prim.idxType };
}

export type Engine3DProps = {
    explode?: number;
    selected?: AssemblyId | null;
    onSelect?: (id: AssemblyId) => void;
    compact?: boolean;
    label?: string;
    /* true: the hint and the licence credit are rendered by Engine3DCaption
       underneath the stage instead of floating over the model */
    bare?: boolean;
};

export function Engine3D({ explode = 0, selected = null, onSelect, compact = false, label, bare = false }: Engine3DProps) {
    const { lang } = useI18n();
    const wrapRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [failed, setFailed] = useState(false);
    const [ready, setReady] = useState(false);
    const [loaded, setLoaded] = useState<GlbModel | null>(null);
    const anchorsRef = useRef<Record<string, number[]>>({});
    const selRef = useRef<AssemblyId | null>(selected);
    const state = useRef({ yaw: -0.62, pitch: 0.18, dist: 12.2, panX: 0, panY: 0, dragging: false, lastX: 0, lastY: 0, explode: 0, explodeTarget: explode, visible: true, reduced: false });

    useEffect(() => { state.current.explodeTarget = explode; }, [explode]);
    useEffect(() => { selRef.current = selected; }, [selected]);

    useEffect(() => {
        let alive = true;
        const start = () => {
            loadGlb(ENGINE_MODEL_URL)
                .then((m) => { if (alive) setLoaded(m); })
                .catch(() => { if (alive) setFailed(true); });
        };
        /* Fetch the model only when the stage is close to the viewport: it is a
           1.5 MB binary, and it has no business on the critical path of a page
           the visitor may never scroll to. 600px of margin means it is already
           there by the time the stage is actually seen. */
        const wrap = wrapRef.current;
        if (!wrap || typeof IntersectionObserver === 'undefined') { start(); return () => { alive = false; }; }
        const io = new IntersectionObserver((entries) => {
            if (entries.some((e) => e.isIntersecting)) { io.disconnect(); start(); }
        }, { rootMargin: '600px 0px', threshold: 0 });
        io.observe(wrap);
        return () => { alive = false; io.disconnect(); };
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        const wrap = wrapRef.current;
        if (!canvas || !wrap || !loaded) return;
        const gl = (canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false })
            || canvas.getContext('experimental-webgl', { antialias: true, alpha: true })) as WebGLRenderingContext | null;
        if (!gl) { setFailed(true); return; }
        const made = makeProgram(gl);
        if (!made) { setFailed(true); return; }
        const gs: GLState = { gl, ...made.state };

        const fit = fitModel(loaded);
        const extent = { halfX: Math.max(Math.abs(loaded.min[0]), Math.abs(loaded.max[0])) * fit.scale };
        const items: DrawItem[] = [];
        const bufs: Buf[] = [];
        loaded.nodes.forEach((node) => {
            const group = groupForNode(node, fit, extent);
            const M = multiply(new Float32Array(16), fit.G, new Float32Array(node.matrix));
            const c = node.center;
            const wc = [
                fit.G[0] * c[0] + fit.G[4] * c[1] + fit.G[8] * c[2] + fit.G[12],
                fit.G[1] * c[0] + fit.G[5] * c[1] + fit.G[9] * c[2] + fit.G[13],
                fit.G[2] * c[0] + fit.G[6] * c[1] + fit.G[10] * c[2] + fit.G[14],
            ];
            node.prims.forEach((prim) => {
                items.push({ prim, matrix: M, group, center: wc, push: [wc[0] * 0.55, wc[1] * 0.55, wc[2] * 0.55] });
                bufs.push(uploadPrim(gl, prim));
            });
        });

        // anchor each assembly at the average position of its meshes
        const acc: Record<string, { sum: number[]; n: number }> = {};
        items.forEach((it) => {
            const a = acc[it.group] || (acc[it.group] = { sum: [0, 0, 0], n: 0 });
            a.sum[0] += it.center[0]; a.sum[1] += it.center[1]; a.sum[2] += it.center[2]; a.n += 1;
        });
        const anchors: Record<string, number[]> = {};
        Object.keys(acc).forEach((k) => { anchors[k] = [acc[k].sum[0] / acc[k].n, acc[k].sum[1] / acc[k].n, acc[k].sum[2] / acc[k].n]; });
        anchorsRef.current = anchors;

        gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.clearColor(0, 0, 0, 0);
        gl.useProgram(gs.program);
        setReady(true);

        const reduced = typeof window !== 'undefined' && window.matchMedia
            ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
            : false;
        state.current.reduced = reduced;
        const s = state.current;
        s.explode = reduced ? s.explodeTarget : 0;

        const posLoc = gl.getAttribLocation(gs.program, 'aPos');
        const normLoc = gl.getAttribLocation(gs.program, 'aNormal');
        const vp = mat4();
        const proj = mat4();
        const view = mat4();
        const model = mat4();
        let raf = 0;
        let last = 0;

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
            const w = Math.max(1, Math.round(wrap.clientWidth));
            const h = Math.max(1, Math.round(wrap.clientHeight));
            if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
                canvas.width = Math.round(w * dpr);
                canvas.height = Math.round(h * dpr);
                canvas.style.width = w + 'px';
                canvas.style.height = h + 'px';
            }
        };

        const project = (world: number[], w: number, h: number): [number, number] | null => {
            const x = world[0], y = world[1], z = world[2];
            const cx = vp[0] * x + vp[4] * y + vp[8] * z + vp[12];
            const cy = vp[1] * x + vp[5] * y + vp[9] * z + vp[13];
            const cw = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
            if (cw <= 0.001) return null;
            return [((cx / cw) * 0.5 + 0.5) * w, (0.5 - (cy / cw) * 0.5) * h];
        };

        const draw = (time: number) => {
            raf = window.requestAnimationFrame(draw);
            if (!s.visible) return;
            const dt = last ? Math.min(48, time - last) : 16;
            last = time;
            if (!s.dragging && !reduced) s.yaw += dt * 0.00006;
            const ease = reduced ? 1 : 1 - Math.exp(-dt / 300);
            s.explode += (s.explodeTarget - s.explode) * ease;

            resize();
            const w = canvas.clientWidth;
            const h = canvas.clientHeight;
            if (w === 0 || h === 0) return;
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

            const cy2 = Math.cos(s.yaw), sy = Math.sin(s.yaw);
            const cp = Math.cos(s.pitch), sp = Math.sin(s.pitch);
            const bob = reduced ? 0 : Math.sin(time * 0.00019) * 0.18;
            const eye = [s.dist * cp * sy + s.panX, s.dist * sp + s.panY + bob, s.dist * cp * cy2];
            const target = [s.panX * 0.35, s.panY * 0.35, 0];
            perspective(proj, (compact ? 42 : 38) * Math.PI / 180, w / h, 0.1, 200);
            lookAt(view, eye, target, [0, 1, 0]);
            multiply(vp, proj, view);

            gl.useProgram(gs.program);
            gl.uniformMatrix4fv(gs.uVP, false, vp);
            gl.uniform3fv(gs.uEye, new Float32Array(eye));

            // studio floor
            const fm = mat4();
            modelMatrix(fm, [0, -4.1, 0], 0, 0);
            const sm = mat4();
            sm[0] = sm[5] = sm[10] = 40;
            multiply(model, fm, sm);
            gl.uniformMatrix4fv(gs.uModel, false, model);
            gl.uniform1f(gs.uMode, 1);
            gl.uniform1f(gs.uDim, 1);
            gl.uniform1f(gs.uMetal, 0);
            gl.uniform1f(gs.uRough, 1);
            gl.uniform1f(gs.uAniso, 0);
            gl.uniform3fv(gs.uBase, new Float32Array([0.1, 0.12, 0.18]));
            drawFloor(gl, gs, posLoc, normLoc);
            gl.uniform1f(gs.uMode, 0);

            const shift = 1 - s.explode;
            items.forEach((it, i) => {
                const b = bufs[i];
                const t = mat4();
                t[12] = it.push[0] * -0.55 * shift;
                t[13] = it.push[1] * -0.55 * shift;
                t[14] = it.push[2] * -0.55 * shift;
                multiply(model, t, it.matrix);
                gl.uniformMatrix4fv(gs.uModel, false, model);
                const base = it.prim.base;
                const lum = base[0] * 0.3 + base[1] * 0.55 + base[2] * 0.15;
                gl.uniform3fv(gs.uBase, new Float32Array([base[0], base[1], base[2]]));
                gl.uniform1f(gs.uMetal, lum > 0.5 ? 0.92 : lum > 0.28 ? 0.86 : 0.6);
                gl.uniform1f(gs.uRough, lum > 0.5 ? 0.30 : lum > 0.28 ? 0.42 : 0.55);
                gl.uniform1f(gs.uAniso, 0.30);
                gl.uniform1f(gs.uDim, selRef.current && it.group !== selRef.current ? 0.35 : 1);
                gl.bindBuffer(gl.ARRAY_BUFFER, b.pos);
                gl.enableVertexAttribArray(posLoc);
                gl.vertexAttribPointer(posLoc, 3, b.posType, b.posNorm, 0, 0);
                if (b.norm) {
                    gl.bindBuffer(gl.ARRAY_BUFFER, b.norm);
                    gl.enableVertexAttribArray(normLoc);
                    gl.vertexAttribPointer(normLoc, 3, b.normType, b.normNorm, 0, 0);
                }
                gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.idx);
                gl.drawElements(gl.TRIANGLES, b.count, b.idxType, 0);
            });

        };
        raf = window.requestAnimationFrame(draw);

        const io = typeof IntersectionObserver !== 'undefined'
            ? new IntersectionObserver((es) => { es.forEach((e) => { state.current.visible = e.isIntersecting; }); }, { threshold: 0 })
            : null;
        io?.observe(wrap);

        const onDown = (e: PointerEvent) => { s.dragging = true; s.lastX = e.clientX; s.lastY = e.clientY; canvas.setPointerCapture?.(e.pointerId); };
        const onMove = (e: PointerEvent) => {
            if (!s.dragging) return;
            s.yaw -= (e.clientX - s.lastX) * 0.006;
            s.pitch = Math.max(-0.5, Math.min(1.15, s.pitch + (e.clientY - s.lastY) * 0.004));
            s.lastX = e.clientX; s.lastY = e.clientY;
        };
        const onUp = () => { s.dragging = false; };
        const onWheel = (e: WheelEvent) => {
            e.preventDefault();
            s.dist = Math.max(7.5, Math.min(26, s.dist + e.deltaY * 0.008));
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'ArrowLeft') { s.yaw -= 0.12; e.preventDefault(); }
            else if (e.key === 'ArrowRight') { s.yaw += 0.12; e.preventDefault(); }
            else if (e.key === 'ArrowUp') { s.pitch = Math.min(1.15, s.pitch + 0.08); e.preventDefault(); }
            else if (e.key === 'ArrowDown') { s.pitch = Math.max(-0.5, s.pitch - 0.08); e.preventDefault(); }
            else if (e.key === '+' || e.key === '=') { s.dist = Math.max(7.5, s.dist - 1); }
            else if (e.key === '-' || e.key === '_') { s.dist = Math.min(26, s.dist + 1); }
            else if (e.key === 'Home') { s.yaw = -0.62; s.pitch = 0.18; s.dist = 12.2; s.panX = 0; s.panY = 0; }
        };
        canvas.addEventListener('pointerdown', onDown);
        canvas.addEventListener('pointermove', onMove);
        canvas.addEventListener('pointerup', onUp);
        canvas.addEventListener('pointercancel', onUp);
        canvas.addEventListener('wheel', onWheel, { passive: false });
        canvas.addEventListener('keydown', onKey);

        return () => {
            window.cancelAnimationFrame(raf);
            io?.disconnect();
            canvas.removeEventListener('pointerdown', onDown);
            canvas.removeEventListener('pointermove', onMove);
            canvas.removeEventListener('pointerup', onUp);
            canvas.removeEventListener('pointercancel', onUp);
            canvas.removeEventListener('wheel', onWheel);
            canvas.removeEventListener('keydown', onKey);
        };
    }, [loaded, compact]);

    const hint = lang === 'ar'
        ? 'اسحب للدوران · عجلة الماوس للتقريب · أسهم الكيبورد لما المؤشر على المشهد'
        : 'Drag to orbit · scroll to zoom · arrow keys when the scene has focus';

    return (
        <div
            className={'pe3d' + (compact ? ' is-compact' : '')}
            ref={wrapRef}
            style={ready ? undefined : { backgroundImage: 'url(' + EXPLODED_IMAGE + ')' }}
            role="group"
            aria-label={label ?? (lang === 'ar' ? 'مخطط المحرك ثلاثي الأبعاد' : 'Interactive 3D engine')}
        >
            <canvas
                ref={canvasRef}
                className="pe3d-canvas"
                tabIndex={0}
                aria-label={lang === 'ar' ? 'مشهد ثلاثي الأبعاد للمحرك، استخدم الأسهم للدوران' : '3D engine scene, use the arrow keys to rotate'}
            />
            {failed && (
                <div className="pe3d-fallback">
                    <img src={EXPLODED_IMAGE} alt={lang === 'ar' ? 'رسم تفكيكي للمحرك' : 'Exploded engine render'} loading="lazy" />
                    <p>{lang === 'ar'
                        ? 'المشهد التفاعلي مش شغال في المتصفح ده. اختار أي مجموعة من القايمة تحت.'
                        : 'The interactive scene could not start in this browser. Pick an assembly from the list below.'}</p>
                </div>
            )}
            {!bare && <p className="pe3d-hint">{hint}</p>}
            {!bare && <p className="pe3d-credit">
                {lang === 'ar' && <span>النسبة والمصدر: </span>}
                <span dir="ltr">
                    {'"Disassembled V8 Engine Block" by Tomaso, licensed under '}
                    <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>
                    {'. Source: '}
                    <a href="https://sketchfab.com/3d-models/disassembled-v8-engine-block-3026bd87ca3945d6829d24c86ce695f0" target="_blank" rel="noreferrer">https://sketchfab.com/3d-models/disassembled-v8-engine-block-3026bd87ca3945d6829d24c86ce695f0</a>
                    {' . Modified: geometry compressed with Draco and a reduced level of detail for web use.'}
                </span>
            </p>}
        </div>
    );
}

function drawFloor(gl: WebGLRenderingContext, gs: GLState, posLoc: number, normLoc: number) {
    const key = floorKey(gl);
    gl.bindBuffer(gl.ARRAY_BUFFER, key.pos);
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, key.norm);
    gl.enableVertexAttribArray(normLoc);
    gl.vertexAttribPointer(normLoc, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, key.idx);
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
}

const floorCache = new WeakMap<WebGLRenderingContext, { pos: WebGLBuffer; norm: WebGLBuffer; idx: WebGLBuffer }>();
function floorKey(gl: WebGLRenderingContext) {
    const hit = floorCache.get(gl);
    if (hit) return hit;
    const pos = gl.createBuffer() as WebGLBuffer;
    gl.bindBuffer(gl.ARRAY_BUFFER, pos);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]), gl.STATIC_DRAW);
    const norm = gl.createBuffer() as WebGLBuffer;
    gl.bindBuffer(gl.ARRAY_BUFFER, norm);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]), gl.STATIC_DRAW);
    const idx = gl.createBuffer() as WebGLBuffer;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
    const made = { pos, norm, idx };
    floorCache.set(gl, made);
    return made;
}


/* Hint and licence credit for the explorer stage. Rendered underneath the
   canvas so no text ever sits on top of the model. */
export function Engine3DCaption() {
    const { lang } = useI18n();
    return (
        <div className="pe3d-caption">
            <p className="pe3d-caption-hint">
                {lang === 'ar'
                    ? 'اسحب للدوران · عجلة الماوس للتقريب · اختار جزء من القايمة عشان تعزله'
                    : 'Drag to orbit · scroll to zoom · pick a part in the list to isolate it'}
            </p>
            <p className="pe3d-caption-credit">
                {lang === 'ar' && <span>النسبة والمصدر: </span>}
                <span dir="ltr">
                    {'"Disassembled V8 Engine Block" by Tomaso, licensed under '}
                    <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>
                    {'. Source: '}
                    <a href="https://sketchfab.com/3d-models/disassembled-v8-engine-block-3026bd87ca3945d6829d24c86ce695f0" target="_blank" rel="noreferrer">sketchfab.com/3d-models/disassembled-v8-engine-block</a>
                    {' . Modified: geometry compressed with Draco and a reduced level of detail for web use.'}
                </span>
            </p>
        </div>
    );
}
