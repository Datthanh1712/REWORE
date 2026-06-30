import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addProduct } from '../../utils/storage';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import { ArrowLeft, Package, Lock, Tag, Info } from 'lucide-react';

const CONDITIONS  = ['Excellent', 'Very Good', 'Good', 'Fair', 'Poor'];
const CATEGORIES  = ['Tops', 'Bottoms', 'Outerwear', 'Dresses', 'Accessories', 'Shoes', 'Bags', 'Jewelry'];
const SIZES       = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size', '36', '37', '38', '39', '40', '41', '42', '43', '1', '2', '3', '4'];

const INITIAL = {
  name: '', category: 'Tops', size: 'M', brand: '', condition: 'Very Good',
  price: '', description: '', defects: 'None.', tags: '',
  sellingMode: 'sell_now', dropDate: '', dropTime: '',
  image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80',
};

export default function AddProduct() {
  const navigate = useNavigate();
  const [form, setForm]     = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const dropDateTime = form.dropDate && form.dropTime
    ? new Date(`${form.dropDate}T${form.dropTime}`).toISOString()
    : null;

  const previewStatus = form.sellingMode === 'scheduled_drop' ? 'coming_soon' : 'available';

  const validate = () => {
    const e = {};
    if (!form.name.trim())        e.name        = 'Required';
    if (!form.brand.trim())       e.brand       = 'Required';
    if (!form.price || isNaN(+form.price) || +form.price <= 0) e.price = 'Enter a valid price';
    if (!form.description.trim()) e.description = 'Required';
    if (form.sellingMode === 'scheduled_drop') {
      if (!form.dropDate) e.dropDate = 'Required';
      if (!form.dropTime) e.dropTime = 'Required';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setTimeout(() => {
      addProduct({
        id:          `prod_${Date.now()}`,
        name:        form.name,
        shopName:    'ThreadsVault',
        image:       form.image,
        images:      [form.image],
        price:       Number(form.price),
        size:        form.size,
        brand:       form.brand,
        category:    form.category,
        condition:   form.condition,
        description: form.description,
        defects:     form.defects || 'None.',
        quantity:    1,
        status:      previewStatus,
        sellingMode: form.sellingMode,
        dropTime:    dropDateTime,
        currentHolderId: null,
        holdExpiresAt:   null,
        queue:           [],
        tags:            form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        createdAt:   new Date().toISOString(),
      });
      setSaving(false);
      setSuccess('Product saved to demo inventory. Redirecting to Products...');
      window.setTimeout(() => navigate('/seller/products'), 700);
    }, 700);
  };

  const Label = ({ children, error }) => (
    <label className="mb-1.5 block text-sm font-semibold text-[#3C3029]">
      {children}
      {error && <span className="ml-2 text-xs text-red-500 font-normal">{error}</span>}
    </label>
  );

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-6xl animate-fade-in">
      <button type="button" onClick={() => navigate(-1)} className="mb-5 flex items-center gap-1.5 text-sm font-semibold text-[#6F5F55] transition-colors hover:text-[#2C2420]">
        <ArrowLeft size={15} /> Back
      </button>

      {success && (
        <div className="mb-5 rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
        {/* Left — form */}
        <div className="space-y-6">
          {/* Basic details */}
          <Card className="!p-6">
            <h3 className="mb-1 flex items-center gap-2 text-lg font-bold text-[#2C2420]">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F2EDE4] text-[#654E3C]"><Package size={18} /></span> Product Details
            </h3>
            <p className="mb-5 ml-11 text-sm text-[#78685E]">Add the essential details buyers need to evaluate this piece.</p>
            <div className="space-y-4">
              <div>
                <Label error={errors.name}>Product Name *</Label>
                <input value={form.name} onChange={set('name')} className="input-base" placeholder="e.g. Vintage Levi's 501 Jacket" />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label>Category</Label>
                  <select value={form.category} onChange={set('category')} className="input-base">
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <Label error={errors.brand}>Brand *</Label>
                  <input value={form.brand} onChange={set('brand')} className="input-base" placeholder="e.g. Levi's" />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <Label>Size</Label>
                  <select value={form.size} onChange={set('size')} className="input-base">
                    {SIZES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <Label>Condition</Label>
                  <select value={form.condition} onChange={set('condition')} className="input-base">
                    {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <Label error={errors.price}>Price (VND) *</Label>
                  <input value={form.price} onChange={set('price')} type="number" className="input-base font-mono" placeholder="1850000" />
                </div>
              </div>

              {/* Quantity — locked */}
              <div className="flex items-start gap-3 rounded-xl border border-[#DED5C9] bg-[#F7F4F0] p-4">
                <Lock size={16} className="mt-0.5 flex-shrink-0 text-[#6F5F55]" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <Label>Quantity</Label>
                    <span className="text-sm font-mono font-bold text-[#4A3728] bg-[#E8DFD0] px-2.5 py-0.5 rounded-lg">1</span>
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-xs text-[#6F5F55]">
                    <Info size={11} />
                    REWORE automatically locks quantity to 1 for one-of-one secondhand items.
                  </p>
                </div>
              </div>

              <div>
                <Label error={errors.description}>Description *</Label>
                <textarea value={form.description} onChange={set('description')} rows={3} className="input-base resize-none" placeholder="Describe the piece, its history, and what makes it special..." />
              </div>
              <div>
                <Label>Known Defects / Notes</Label>
                <textarea value={form.defects} onChange={set('defects')} rows={2} className="input-base resize-none" placeholder="None, or describe any flaws accurately..." />
              </div>
              <div>
                <Label>Tags (comma-separated)</Label>
                <div className="relative">
                  <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A08060]" />
                  <input value={form.tags} onChange={set('tags')} className="input-base pl-9" placeholder="vintage, levi's, denim, 90s" />
                </div>
              </div>
            </div>
          </Card>

          {/* Selling mode */}
          <Card className="!p-6">
            <h3 className="text-lg font-bold text-[#2C2420]">Selling Mode</h3>
            <p className="mb-4 mt-1 text-sm text-[#78685E]">Choose when this item becomes available to buyers.</p>
            <div className="grid grid-cols-1 gap-3 mb-4 sm:grid-cols-2">
              {[
                { value: 'sell_now',       label: 'Sell Immediately', desc: 'Buyers can hold this mock item right away.' },
                { value: 'scheduled_drop', label: 'Schedule a Drop',  desc: 'Set a future local release time for the demo.' },
              ].map(({ value, label, desc }) => (
                <button type="button" key={value} onClick={() => setForm((f) => ({ ...f, sellingMode: value }))}
                  className={['rounded-xl border-2 p-4 text-left transition-all', form.sellingMode === value ? 'border-[#4A3728] bg-[#F4EEE8] shadow-sm' : 'border-[#DED5C9] bg-white hover:border-[#BBA998]'].join(' ')}>
                  <p className="text-sm font-semibold text-[#2C2420]">{label}</p>
                  <p className="mt-1 text-xs leading-5 text-[#6F5F55]">{desc}</p>
                </button>
              ))}
            </div>
            {form.sellingMode === 'scheduled_drop' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label error={errors.dropDate}>Drop Date *</Label>
                  <input type="date" value={form.dropDate} onChange={set('dropDate')} className="input-base" />
                </div>
                <div>
                  <Label error={errors.dropTime}>Drop Time *</Label>
                  <input type="time" value={form.dropTime} onChange={set('dropTime')} className="input-base" />
                </div>
                <div className="col-span-2 bg-[#FBF5E6] border border-[#E8C97A]/40 rounded-xl p-3 text-xs text-[#A08060]">
                  Status will be set to <strong>Coming Soon</strong>. The Hold Item button stays disabled until the local drop time.
                </div>
              </div>
            )}
          </Card>

          {/* Image */}
          <Card className="!p-6">
            <h3 className="text-lg font-bold text-[#2C2420]">Product Image</h3>
            <p className="mb-4 mt-1 text-sm text-[#78685E]">Use a clear image URL for this frontend demo.</p>
            <div className="flex gap-4">
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-[#F2EDE4] flex-shrink-0 border border-[#E8DFD0]">
                <img src={form.image} alt="preview" className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = 'https://via.placeholder.com/96?text=No+Image'; }} />
              </div>
              <div className="flex-1">
                <Label>Image URL</Label>
                <input value={form.image} onChange={set('image')} className="input-base text-sm" placeholder="https://images.unsplash.com/..." />
                <p className="text-xs text-[#A08060] mt-1">Paste a direct image URL. Unsplash works great.</p>
              </div>
            </div>
          </Card>

          {/* Actions */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button type="submit" variant="primary" size="lg" loading={saving} className="min-h-12 flex-1">
              {saving ? 'Saving...' : 'Publish Product'}
            </Button>
            <Button type="button" variant="secondary" size="lg" className="sm:min-w-28" onClick={() => navigate(-1)}>Cancel</Button>
          </div>
        </div>

        {/* Right — preview card */}
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[#6F5F55]">Live Preview</p>
          <div className="sticky top-24">
            <div className="overflow-hidden rounded-2xl border border-[#DED5C9] bg-white shadow-[0_16px_38px_rgba(44,36,32,0.10)]">
              <div className="relative h-56 bg-[#F2EDE4]">
                <img src={form.image} alt="preview" className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = 'https://via.placeholder.com/400x300?text=Product+Image'; }} />
                <div className="absolute top-3 left-3">
                  <StatusBadge status={previewStatus} />
                </div>
                {form.sellingMode === 'scheduled_drop' && (
                  <div className="absolute top-3 right-3">
                    <span className="bg-[#2C2420] text-[#FAF7F2] text-[10px] font-semibold px-2 py-0.5 rounded-full">Drop</span>
                  </div>
                )}
              </div>
              <div className="p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#6F5F55]">ThreadsVault</p>
                <h3 className="mt-1 text-base font-bold text-[#2C2420]">{form.name || 'Product Name'}</h3>
                <p className="mt-1 text-xs text-[#6F5F55]">{form.brand || 'Brand'} / Size {form.size} / {form.condition}</p>
                {form.tags && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {form.tags.split(',').slice(0, 3).map((t) => t.trim()).filter(Boolean).map((tag) => (
                      <span key={tag} className="text-[10px] bg-[#F2EDE4] text-[#7A5C3E] px-2 py-0.5 rounded-full">#{tag}</span>
                    ))}
                  </div>
                )}
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-bold tabular-nums text-[#4A3728]">
                    {form.price ? `${new Intl.NumberFormat('vi-VN').format(form.price)} VND` : '-'}
                  </span>
                  <span className="text-xs text-[#A08060]">Qty: 1</span>
                </div>
                {form.sellingMode === 'scheduled_drop' && dropDateTime && (
                  <p className="text-[11px] text-[#C9A84C] mt-2">
                    Drops at {new Date(dropDateTime).toLocaleString('vi-VN')}
                  </p>
                )}
                {form.sellingMode === 'scheduled_drop' && (
                  <p className="text-[10px] text-[#A08060] mt-1 italic">Hold button disabled until drop time</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
