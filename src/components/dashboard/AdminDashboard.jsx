import { useEffect, useState, useCallback } from 'react';
import { ShieldCheck, PlusCircle, Truck, Users, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../../lib/api.js';
import { useI18n } from '../../lib/i18n.jsx';

export default function AdminDashboard() {
  const { formatINR, formatNumber, formatDate, districtName } = useI18n();
  const [overview, setOverview] = useState(null);
  const [crops, setCrops] = useState([]);
  const [markets, setMarkets] = useState([]);
  const [toast, setToast] = useState('');

  const today = new Date().toISOString().slice(0, 10);
  const [priceForm, setPriceForm] = useState({
    cropId: 'onion',
    marketId: 'lasalgaon',
    priceDate: today,
    minPrice: '',
    modalPrice: '',
    maxPrice: '',
    source: 'Admin verified APMC entry',
  });
  const [arrivalForm, setArrivalForm] = useState({
    cropId: 'onion',
    marketId: 'lasalgaon',
    arrivalDate: today,
    quantityQtl: '',
    source: 'Admin verified APMC entry',
  });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const loadAll = useCallback(async () => {
    const [ov, c, m] = await Promise.all([
      apiFetch('/api/admin/overview'),
      apiFetch('/api/crops'),
      apiFetch('/api/markets'),
    ]);
    setOverview(ov);
    setCrops(c.crops || []);
    setMarkets(m.markets || []);
  }, []);

  useEffect(() => {
    loadAll().catch(() => {});
  }, [loadAll]);

  const submitPrice = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/prices', { method: 'POST', body: JSON.stringify(priceForm) });
      setPriceForm((p) => ({ ...p, minPrice: '', modalPrice: '', maxPrice: '' }));
      notify('Verified market price saved! Live on /prices & /trends.');
      loadAll();
    } catch (err) {
      notify(err.message);
    }
  };

  const submitArrival = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/arrivals', { method: 'POST', body: JSON.stringify(arrivalForm) });
      setArrivalForm((a) => ({ ...a, quantityQtl: '' }));
      notify('Verified arrival record saved!');
      loadAll();
    } catch (err) {
      notify(err.message);
    }
  };

  const toggleVerify = async (u) => {
    await apiFetch(`/api/admin/users/${u.id}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ verified: !u.verified }),
    });
    notify(`${u.fullName} verification updated.`);
    loadAll();
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-field text-white text-sm font-semibold shadow-xl">
          {toast}
        </div>
      )}

      {overview && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Verified price records', value: formatNumber(overview.stats.priceRecords), color: 'text-field' },
            { label: 'Arrival records', value: formatNumber(overview.stats.arrivalRecords), color: 'text-river' },
            { label: 'Registered farmers', value: overview.stats.farmersCount, color: 'text-sprout' },
            { label: 'Registered buyers', value: overview.stats.buyersCount, color: 'text-harvest-ink' },
          ].map((k) => (
            <div key={k.label} className="card-surface p-5">
              <div className="text-xs font-semibold text-moss uppercase tracking-wide">{k.label}</div>
              <div className={`font-display font-extrabold text-3xl mt-1.5 tabular-nums ${k.color}`}>{k.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Entry forms */}
      <div className="grid lg:grid-cols-2 gap-6">
        <form onSubmit={submitPrice} className="card-surface p-6 space-y-4">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-field" />
            <h2 className="font-display font-bold text-lg text-soil">Add / Update Verified Mandi Price</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <select value={priceForm.cropId} onChange={(e) => setPriceForm({ ...priceForm, cropId: e.target.value })} className="px-3 py-2.5 rounded-xl border border-sand bg-cream text-sm">
              {crops.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={priceForm.marketId} onChange={(e) => setPriceForm({ ...priceForm, marketId: e.target.value })} className="px-3 py-2.5 rounded-xl border border-sand bg-cream text-sm">
              {markets.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          <div className="grid sm:grid-cols-4 gap-3">
            <input type="date" value={priceForm.priceDate} onChange={(e) => setPriceForm({ ...priceForm, priceDate: e.target.value })} className="sm:col-span-2 px-3 py-2.5 rounded-xl border border-sand text-sm" />
            <input type="number" placeholder="Min ₹" value={priceForm.minPrice} onChange={(e) => setPriceForm({ ...priceForm, minPrice: e.target.value })} className="px-3 py-2.5 rounded-xl border border-sand text-sm" />
            <input type="number" placeholder="Max ₹" value={priceForm.maxPrice} onChange={(e) => setPriceForm({ ...priceForm, maxPrice: e.target.value })} className="px-3 py-2.5 rounded-xl border border-sand text-sm" />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <input type="number" required placeholder="Modal price (₹ / quintal)" value={priceForm.modalPrice} onChange={(e) => setPriceForm({ ...priceForm, modalPrice: e.target.value })} className="px-3 py-2.5 rounded-xl border border-sand text-sm font-semibold" />
            <input type="text" placeholder="Source label" value={priceForm.source} onChange={(e) => setPriceForm({ ...priceForm, source: e.target.value })} className="px-3 py-2.5 rounded-xl border border-sand text-sm" />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-field hover:bg-field-dark text-white text-sm font-semibold cursor-pointer">
            Save verified price record
          </button>
        </form>

        <form onSubmit={submitArrival} className="card-surface p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-harvest" />
            <h2 className="font-display font-bold text-lg text-soil">Add / Update Market Arrivals</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <select value={arrivalForm.cropId} onChange={(e) => setArrivalForm({ ...arrivalForm, cropId: e.target.value })} className="px-3 py-2.5 rounded-xl border border-sand bg-cream text-sm">
              {crops.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={arrivalForm.marketId} onChange={(e) => setArrivalForm({ ...arrivalForm, marketId: e.target.value })} className="px-3 py-2.5 rounded-xl border border-sand bg-cream text-sm">
              {markets.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <input type="date" value={arrivalForm.arrivalDate} onChange={(e) => setArrivalForm({ ...arrivalForm, arrivalDate: e.target.value })} className="px-3 py-2.5 rounded-xl border border-sand text-sm" />
            <input type="number" required placeholder="Quantity (quintal)" value={arrivalForm.quantityQtl} onChange={(e) => setArrivalForm({ ...arrivalForm, quantityQtl: e.target.value })} className="px-3 py-2.5 rounded-xl border border-sand text-sm font-semibold" />
          </div>
          <input type="text" placeholder="Source label" value={arrivalForm.source} onChange={(e) => setArrivalForm({ ...arrivalForm, source: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border border-sand text-sm" />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-harvest hover:bg-[#be7b16] text-white text-sm font-semibold cursor-pointer">
            Save verified arrival record
          </button>
        </form>
      </div>

      {/* Recent Prices Table */}
      {overview && (
        <div className="card-surface overflow-hidden">
          <div className="px-5 py-4 bg-linen/70 border-b border-sand flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-field" />
            <h3 className="font-display font-bold text-base text-soil">Recent Verified Price Entries</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-cream text-xs font-semibold text-moss uppercase border-b border-sand">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Crop</th>
                  <th className="px-5 py-3">APMC Market</th>
                  <th className="px-5 py-3 text-right">Min</th>
                  <th className="px-5 py-3 text-right">Modal</th>
                  <th className="px-5 py-3 text-right">Max</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/70">
                {overview.recentPrices.map((p) => (
                  <tr key={p.id} className="hover:bg-cream/60">
                    <td className="px-5 py-3 text-moss whitespace-nowrap">{formatDate(p.date)}</td>
                    <td className="px-5 py-3 font-semibold text-soil">{p.cropName}</td>
                    <td className="px-5 py-3 text-soil">{p.marketName}</td>
                    <td className="px-5 py-3 text-right tabular-nums text-moss">{formatINR(p.minPrice)}</td>
                    <td className="px-5 py-3 text-right tabular-nums font-bold text-field">{formatINR(p.modalPrice)}</td>
                    <td className="px-5 py-3 text-right tabular-nums text-moss">{formatINR(p.maxPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* User Verification Table */}
      {overview && (
        <div className="card-surface overflow-hidden">
          <div className="px-5 py-4 bg-linen/70 border-b border-sand flex items-center gap-2">
            <Users className="w-4 h-4 text-field" />
            <h3 className="font-display font-bold text-base text-soil">Registered Users</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-cream text-xs font-semibold text-moss uppercase border-b border-sand">
                <tr>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">District</th>
                  <th className="px-5 py-3">Phone</th>
                  <th className="px-5 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/70">
                {overview.users.map((u) => (
                  <tr key={u.id} className="hover:bg-cream/60">
                    <td className="px-5 py-3 font-semibold text-soil">{u.fullName}</td>
                    <td className="px-5 py-3 capitalize text-moss">{u.role}</td>
                    <td className="px-5 py-3 text-moss">{districtName(u.district)}</td>
                    <td className="px-5 py-3 tabular-nums text-moss">{u.phone}</td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleVerify(u)}
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                          u.verified ? 'bg-sprout-soft text-sprout' : 'bg-linen text-moss'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {u.verified ? 'Verified' : 'Verify'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
