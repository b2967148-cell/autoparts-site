import React, { createContext, useContext, useEffect, useState } from 'react';
import { productById, type Product } from './data';

/* Cart, chosen vehicle, search query, last order and the wishlist.
   All of it lives in one provider so every page reads the same state, and every
   write is mirrored into browser storage: a refresh must not empty the basket or
   forget the visitor's car. Storage can be unavailable (sandboxed frame, private
   mode, quota), so each access is guarded and the app falls back to memory. */

export type Vehicle = { make: string; model: string; year: number; engine: string } | null;
export type CartLine = { id: string; qty: number };
export type OrderItem = { id: string; name: string; brand: string; oem: string; price: number; qty: number };
export type Order = {
    ref: string; name: string; phone: string; gov: string; govName: string; address: string; notes: string;
    items: OrderItem[]; subtotal: number; shipping: number; total: number; payment: string; createdAt: string;
} | null;

export type Store = {
    cart: CartLine[];
    count: number;
    add: (p: Product, qty?: number) => void;
    setQty: (id: string, qty: number) => void;
    remove: (id: string) => void;
    clear: () => void;
    vehicle: Vehicle;
    setVehicle: (v: Vehicle) => void;
    query: string;
    setQuery: (q: string) => void;
    order: Order;
    setOrder: (o: Order) => void;
    wish: string[];
    inWish: (id: string) => boolean;
    toggleWish: (id: string) => void;
};

const CART_KEY = 'autoparts.cart.v1';
const VEHICLE_KEY = 'autoparts.vehicle.v1';

function storageAreas(): Storage[] {
    const areas: Storage[] = [];
    for (const get of [() => window.localStorage, () => window.sessionStorage]) {
        try {
            const area = get();
            const probe = '__autoparts_probe__';
            area.setItem(probe, '1');
            area.removeItem(probe);
            areas.push(area);
        } catch {
            /* this storage is blocked (sandboxed frame, private mode, quota) */
        }
    }
    return areas;
}

function readStore<T>(key: string): T | null {
    for (const area of storageAreas()) {
        try {
            const raw = area.getItem(key);
            if (raw) return JSON.parse(raw) as T;
        } catch {
            /* unreadable value: try the next storage */
        }
    }
    return null;
}

function writeStore(key: string, value: unknown) {
    const raw = JSON.stringify(value);
    for (const area of storageAreas()) {
        try {
            area.setItem(key, raw);
        } catch {
            /* full or blocked: the next storage still gets a try */
        }
    }
}

const WISH_KEY = 'autoparts-wish-v1';

function loadWish(): string[] {
    const saved = readStore<string[]>(WISH_KEY);
    if (!Array.isArray(saved)) return [];
    return saved.filter((id) => typeof id === 'string' && !!productById(id));
}

function loadCart(): CartLine[] {
    const saved = readStore<CartLine[]>(CART_KEY);
    if (!Array.isArray(saved)) return [];
    return saved
        .filter((l) => l && typeof l.id === 'string' && !!productById(l.id))
        .map((l) => ({ id: l.id, qty: Math.max(1, Math.min(9, Number(l.qty) || 1)) }));
}


const Ctx = createContext<Store | null>(null);

export const useStore = () => {
    const s = useContext(Ctx);
    if (!s) throw new Error('store');
    return s;
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
    const [cart, setCart] = useState<CartLine[]>(loadCart);
    const [vehicle, setVehicle] = useState<Vehicle>(() => {
        const saved = readStore<Vehicle>(VEHICLE_KEY);
        return saved && saved.make && saved.model && saved.year ? saved : null;
    });
    const [query, setQuery] = useState('');
    const [order, setOrder] = useState<Order>(null);
    const [wish, setWish] = useState<string[]>(loadWish);
    useEffect(() => { writeStore(CART_KEY, cart); }, [cart]);
    useEffect(() => { writeStore(VEHICLE_KEY, vehicle); }, [vehicle]);
    useEffect(() => { writeStore(WISH_KEY, wish); }, [wish]);
    const add = (p: Product, qty = 1) => {
        setCart((c) => {
            const found = c.find((l) => l.id === p.id);
            return found ? c.map((l) => (l.id === p.id ? { ...l, qty: l.qty + qty } : l)) : [...c, { id: p.id, qty }];
        });
    };
    const store: Store = {
        cart, count: cart.reduce((n, l) => n + l.qty, 0), add,
        setQty: (id, qty) => setCart((c) => c.map((l) => (l.id === id ? { ...l, qty: Math.max(1, Math.min(9, qty)) } : l))),
        remove: (id) => setCart((c) => c.filter((l) => l.id !== id)),
        clear: () => setCart([]),
        vehicle, setVehicle, query, setQuery, order, setOrder,
        wish,
        inWish: (id) => wish.includes(id),
        toggleWish: (id) => setWish((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])),
    };
    return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}
