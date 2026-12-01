"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AlertCircle, PackagePlus, Pencil, Save, Trash2, X } from "lucide-react";
import { endpoint, Heading, Panel } from "@/components/glocal-admin/helpers";

type Product = {
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    emoji: string;
    tag: string | null;
    stock: number;
    isActive: boolean;
    sortOrder: number;
};

type ProductForm = Omit<Product, "id">;

const emptyForm: ProductForm = {
    name: "", description: "", price: 0, category: "", emoji: "🛍️", tag: "", stock: 0, isActive: true, sortOrder: 0,
};

export default function StoreProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [form, setForm] = useState<ProductForm>(emptyForm);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadProducts = useCallback(async () => {
        try {
            const response = await endpoint("/api/store/admin/products");
            setProducts(Array.isArray(response.data) ? response.data : []);
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "Unable to load products");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const timer = window.setTimeout(() => { void loadProducts(); }, 0);
        return () => window.clearTimeout(timer);
    }, [loadProducts]);

    function startEditing(product: Product) {
        setEditingId(product.id);
        setForm({ ...product, tag: product.tag || "" });
        setError("");
        setSuccess("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function resetForm() {
        setEditingId(null);
        setForm(emptyForm);
    }

    async function saveProduct(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setSuccess("");

        const payload = { ...form, price: Number(form.price), stock: Number(form.stock), sortOrder: Number(form.sortOrder), tag: form.tag || null };
        if (!payload.name.trim() || !payload.category.trim() || !Number.isSafeInteger(payload.price) || payload.price <= 0 || !Number.isSafeInteger(payload.stock) || payload.stock < 0) {
            setError("Enter a product name and category, a positive whole-number price, and a non-negative stock count.");
            return;
        }

        setSaving(true);
        try {
            await endpoint(editingId ? `/api/store/admin/products/${encodeURIComponent(editingId)}` : "/api/store/admin/products", {
                method: editingId ? "PUT" : "POST",
                body: JSON.stringify(payload),
            });
            setSuccess(editingId ? "Product updated." : "Product added.");
            resetForm();
            await loadProducts();
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "Unable to save product");
        } finally {
            setSaving(false);
        }
    }

    async function deleteProduct(product: Product) {
        if (!window.confirm(`Delete “${product.name}” from the store? This cannot be undone.`)) return;
        setError("");
        setSuccess("");
        try {
            await endpoint(`/api/store/admin/products/${encodeURIComponent(product.id)}`, { method: "DELETE" });
            if (editingId === product.id) resetForm();
            setSuccess(`${product.name} deleted.`);
            await loadProducts();
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "Unable to delete product");
        }
    }

    return (
        <main className="p-6">
            <Heading title="Store products" desc="Manage the products shown in the mobile store." />

            <Panel>
                <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><PackagePlus size={21} /></div>
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">{editingId ? "Edit product" : "Add a product"}</h2>
                        <p className="text-sm text-slate-500">Changes are reflected in the mobile store menu.</p>
                    </div>
                </div>

                {error && <div role="alert" className="mb-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700"><AlertCircle size={18} className="mt-0.5 shrink-0" />{error}</div>}
                {success && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-800">{success}</p>}

                <form onSubmit={saveProduct} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="text-sm font-medium text-slate-700">Product name<input required maxLength={120} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="admin-input mt-1.5" placeholder="Sulaimani Tea" /></label>
                    <label className="text-sm font-medium text-slate-700">Category<input required maxLength={80} value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="admin-input mt-1.5" placeholder="Tea & Coffee" /></label>
                    <label className="text-sm font-medium text-slate-700">Price (Glocal Coins)<input required type="number" min={1} step={1} value={form.price || ""} onChange={(event) => setForm({ ...form, price: Number(event.target.value) })} className="admin-input mt-1.5" /></label>
                    <label className="text-sm font-medium text-slate-700">Stock<input required type="number" min={0} step={1} value={form.stock} onChange={(event) => setForm({ ...form, stock: Number(event.target.value) })} className="admin-input mt-1.5" /></label>
                    <label className="text-sm font-medium text-slate-700">Emoji<input maxLength={32} value={form.emoji} onChange={(event) => setForm({ ...form, emoji: event.target.value })} className="admin-input mt-1.5" placeholder="🛍️" /></label>
                    <label className="text-sm font-medium text-slate-700">Tag <span className="font-normal text-slate-400">(optional)</span><input maxLength={40} value={form.tag || ""} onChange={(event) => setForm({ ...form, tag: event.target.value })} className="admin-input mt-1.5" placeholder="POPULAR" /></label>
                    <label className="text-sm font-medium text-slate-700">Sort order<input type="number" step={1} value={form.sortOrder} onChange={(event) => setForm({ ...form, sortOrder: Number(event.target.value) })} className="admin-input mt-1.5" /></label>
                    <label className="flex items-center gap-2 self-end pb-3 text-sm font-medium text-slate-700"><input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} className="h-4 w-4 rounded border-slate-300 text-emerald-600" />Available in store</label>
                    <label className="text-sm font-medium text-slate-700 sm:col-span-2 lg:col-span-4">Description<textarea maxLength={500} rows={2} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="admin-input mt-1.5 resize-y" placeholder="Short product description" /></label>
                    <div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-4">
                        <button type="submit" disabled={saving} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"><Save size={17} />{saving ? "Saving…" : editingId ? "Save changes" : "Add product"}</button>
                        {editingId && <button type="button" onClick={resetForm} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"><X size={17} />Cancel edit</button>}
                    </div>
                </form>
            </Panel>

            <Panel>
                <div className="mb-4 flex items-center justify-between gap-3">
                    <div><h2 className="text-lg font-bold text-slate-900">Products</h2><p className="text-sm text-slate-500">{products.length} products configured</p></div>
                    <button type="button" onClick={() => { setLoading(true); setError(""); void loadProducts(); }} disabled={loading} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">Refresh</button>
                </div>
                {loading ? <p className="py-10 text-center text-sm text-slate-500">Loading products…</p> : products.length === 0 ? <p className="py-10 text-center text-sm text-slate-500">No products yet. Add your first product above.</p> : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[720px] text-left text-sm">
                            <thead><tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500"><th className="px-3 py-3">Product</th><th className="px-3 py-3">Category</th><th className="px-3 py-3">Price</th><th className="px-3 py-3">Stock</th><th className="px-3 py-3">Availability</th><th className="px-3 py-3"><span className="sr-only">Actions</span></th></tr></thead>
                            <tbody>{products.map((product) => <tr key={product.id} className="border-b border-slate-100 last:border-0">
                                <td className="px-3 py-3"><div className="flex items-center gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-2xl">{product.emoji}</span><div><p className="font-semibold text-slate-900">{product.name}</p><p className="max-w-xs truncate text-xs text-slate-500">{product.description || "No description"}</p></div></div></td>
                                <td className="px-3 py-3 text-slate-600">{product.category}</td><td className="px-3 py-3 font-semibold text-slate-800">{product.price.toLocaleString("en-IN")}</td><td className="px-3 py-3 text-slate-600">{product.stock}</td>
                                <td className="px-3 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${product.isActive && product.stock > 0 ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{!product.isActive ? "Hidden" : product.stock === 0 ? "Out of stock" : "Available"}</span></td>
                                <td className="px-3 py-3"><div className="flex gap-2"><button type="button" onClick={() => startEditing(product)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800"><Pencil size={14} />Edit</button><button type="button" onClick={() => void deleteProduct(product)} aria-label={`Delete ${product.name}`} className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"><Trash2 size={14} />Delete</button></div></td>
                            </tr>)}</tbody>
                        </table>
                    </div>
                )}
            </Panel>
        </main>
    );
}
