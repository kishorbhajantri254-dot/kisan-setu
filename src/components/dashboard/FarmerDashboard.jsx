import { useEffect, useState, useCallback } from 'react';
import { Plus, Trash2, CheckCircle2, XCircle, Send, Sprout, Handshake, MessageSquare, User } from 'lucide-react';
import { apiFetch } from '../../lib/api.js';
import { useAuth } from '../../lib/auth.jsx';
import { useI18n } from '../../lib/i18n.jsx';

export default function FarmerDashboard() {
  const { user, updateProfile } = useAuth();
  const { cropName, districtName, formatINR, formatNumber } = useI18n();

  const [tab, setTab] = useState('listings');
  const [crops, setCrops] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [listings, setListings] = useState([]);
  const [requirements, setRequirements] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [toast, setToast] = useState('');

  const [showAdd, setShowAdd] = useState(false);
  const [newListing, setNewListing] = useState({
    cropId: 'onion',
    quantityQtl: '',
    grade: 'A',
    expectedPriceQtl: '',
    district: user.district,
    harvestDate: '',
    notes: '',
  });

  const [inquiryTarget, setInquiryTarget] = useState(null);
  const [inquiryForm, setInquiryForm] = useState({ offeredPriceQtl: '', quantityQtl: '', message: '' });

  const [profileForm, setProfileForm] = useState({
    fullName: user.fullName,
    district: user.district,
    villageOrCity: user.villageOrCity || '',
  });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const loadAll = useCallback(async () => {
    const [c, m, l, r, inq] = await Promise.all([
      apiFetch('/api/crops'),
      apiFetch('/api/meta'),
      apiFetch('/api/listings'),
      apiFetch('/api/requirements?scope=all'),
      apiFetch('/api/inquiries'),
    ]);
    setCrops(c.crops || []);
    setDistricts(m.districts || []);
    setListings(l.listings || []);
    setRequirements(r.requirements || []);
    setInquiries(inq.inquiries || []);
  }, []);

  useEffect(() => {
    loadAll().catch(() => {});
  }, [loadAll]);

  const handleAddListing = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/listings', {
        method: 'POST',
        body: JSON.stringify(newListing),
      });
      setShowAdd(false);
      setNewListing({ cropId: 'onion', quantityQtl: '', grade: 'A', expectedPriceQtl: '', district: user.district, harvestDate: '', notes: '' });
      notify('Crop listing published!');
      loadAll();
    } catch (err) {
      notify(err.message);
    }
  };

  const handleStatusChange = async (id, status) => {
    await apiFetch(`/api/listings/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
    notify(`Listing marked as ${status}.`);
    loadAll();
  };

  const handleDelete = async (id) => {
    await apiFetch(`/api/listings/${id}`, { method: 'DELETE' });
    notify('Listing deleted.');
    loadAll();
  };

  const handleSendInquiry = async (e) => {
    e.preventDefault();
    if (!inquiryTarget) return;
    try {
      await apiFetch('/api/inquiries', {
        method: 'POST',
        body: JSON.stringify({
          receiverId: inquiryTarget.buyer_id,
          requirementId: inquiryTarget.id,
          cropId: inquiryTarget.crop_id,
          offeredPriceQtl: inquiryForm.offeredPriceQtl || inquiryTarget.max_price_qtl,
          quantityQtl: inquiryForm.quantityQtl || inquiryTarget.quantity_qtl,
          message: inquiryForm.message,
        }),
      });
      setInquiryTarget(null);
      setInquiryForm({ offeredPriceQtl: '', quantityQtl: '', message: '' });
      notify('Inquiry sent to buyer!');
      loadAll();
    } catch (err) {
      notify(err.message);
    }
  };

  const handleRespondInquiry = async (id, status) => {
    await apiFetch(`/api/inquiries/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
    notify(`Inquiry ${status}.`);
    loadAll();
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await updateProfile(profileForm);
    notify('Profile updated.');
  };

  const activeCount = listings.filter((l) => l.status === 'active').length;
  const pendingInq = inquiries.filter((i) => i.receiver_id === user.id && i.status === 'pending').length;

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-field text-white text-sm font-semibold shadow-xl">
          {toast}
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active crop lots', value: activeCount, color: 'text-sprout' },
          { label: 'Open buyer needs', value: requirements.length, color: 'text-harvest-ink' },
          { label: 'Pending offers', value: pendingInq, color: 'text-river' },
          { label: 'Total inquiries', value: inquiries.length, color: 'text-field' },
        ].map((k) => (
          <div key={k.label} className="card-surface p-5">
            <div className="text-xs font-semibold text-moss uppercase tracking-wide">{k.label}</div>
            <div className={`font-display font-extrabold text-3xl mt-1.5 tabular-nums ${k.color}`}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'listings', label: 'My Crop Listings', icon: Sprout },
          { id: 'buyers', label: 'Matching Buyers', icon: Handshake },
          { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: MessageSquare },
          { id: 'profile', label: 'Profile', icon: User },
        ].map((tItem) => (
          <button
            key={tItem.id}
            type="button"
            onClick={() => setTab(tItem.id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              tab === tItem.id ? 'bg-field text-white shadow-sm' : 'bg-white border border-sand text-moss hover:text-soil'
            }`}
          >
            <tItem.icon className="w-4 h-4" />
            {tItem.label}
          </button>
        ))}
      </div>

      {tab === 'listings' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-xl text-soil">My Crop Listings</h2>
            <button
              type="button"
              onClick={() => setShowAdd((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-harvest hover:bg-[#be7b16] text-white text-sm font-semibold shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add crop lot
            </button>
          </div>

          {showAdd && (
            <form onSubmit={handleAddListing} className="card-surface p-6 space-y-4 border-2 border-field/20">
              <h3 className="font-display font-bold text-base text-soil">Publish a new crop lot</h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-soil mb-1">Crop</label>
                  <select
                    value={newListing.cropId}
                    onChange={(e) => setNewListing({ ...newListing, cropId: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-sand bg-cream text-sm"
                  >
                    {crops.map((c) => (
                      <option key={c.id} value={c.id}>{cropName(c)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-soil mb-1">Quantity (quintal)</label>
                  <input
                    type="number"
                    min="1"
                    step="0.5"
                    required
                    value={newListing.quantityQtl}
                    onChange={(e) => setNewListing({ ...newListing, quantityQtl: e.target.value })}
                    placeholder="e.g. 50"
                    className="w-full px-3 py-2.5 rounded-xl border border-sand bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-soil mb-1">Expected price (₹ / quintal)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newListing.expectedPriceQtl}
                    onChange={(e) => setNewListing({ ...newListing, expectedPriceQtl: e.target.value })}
                    placeholder="e.g. 2100"
                    className="w-full px-3 py-2.5 rounded-xl border border-sand bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-soil mb-1">Quality grade</label>
                  <select
                    value={newListing.grade}
                    onChange={(e) => setNewListing({ ...newListing, grade: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-sand bg-cream text-sm"
                  >
                    <option value="A">Grade A (Premium)</option>
                    <option value="B">Grade B (Standard)</option>
                    <option value="C">Grade C (Fair)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-soil mb-1">District</label>
                  <select
                    value={newListing.district}
                    onChange={(e) => setNewListing({ ...newListing, district: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-sand bg-cream text-sm"
                  >
                    {districts.map((d) => (
                      <option key={d} value={d}>{districtName(d)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-soil mb-1">Harvest date</label>
                  <input
                    type="date"
                    value={newListing.harvestDate}
                    onChange={(e) => setNewListing({ ...newListing, harvestDate: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-sand bg-white text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-soil mb-1">Notes (moisture, storage, pickup)</label>
                <input
                  type="text"
                  value={newListing.notes}
                  onChange={(e) => setNewListing({ ...newListing, notes: e.target.value })}
                  placeholder="e.g. Dry cured red onions packed in 50kg mesh bags"
                  className="w-full px-3 py-2.5 rounded-xl border border-sand bg-white text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-xl border border-sand text-sm font-semibold text-moss cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-field text-white text-sm font-semibold cursor-pointer">
                  Publish listing
                </button>
              </div>
            </form>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            {listings.length === 0 ? (
              <div className="md:col-span-2 card-surface p-10 text-center text-moss text-sm">
                You haven’t listed any crops yet. Click “Add crop lot” to connect with buyers.
              </div>
            ) : (
              listings.map((l) => (
                <div key={l.id} className="card-surface p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display font-bold text-lg text-soil">{cropName(l)}</h3>
                        <p className="text-xs text-moss">{districtName(l.district)} · Grade {l.grade}</p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${
                          l.status === 'active'
                            ? 'bg-sprout-soft text-sprout'
                            : l.status === 'sold'
                            ? 'bg-harvest-soft text-harvest-ink'
                            : 'bg-linen text-moss'
                        }`}
                      >
                        {l.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 mt-4 p-3 rounded-xl bg-cream border border-sand/70">
                      <div>
                        <div className="text-[11px] text-moss">Quantity</div>
                        <div className="font-bold text-soil tabular-nums">{formatNumber(l.quantity_qtl)} qtl</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-moss">Expected rate</div>
                        <div className="font-bold text-field tabular-nums">{formatINR(l.expected_price_qtl)} / qtl</div>
                      </div>
                    </div>
                    {l.notes && <p className="text-xs text-moss mt-3 leading-relaxed">{l.notes}</p>}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-sand">
                    <div className="flex gap-2">
                      {l.status === 'active' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(l.id, 'sold')}
                          className="text-xs font-semibold text-sprout hover:underline cursor-pointer"
                        >
                          Mark sold
                        </button>
                      )}
                      {l.status === 'sold' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(l.id, 'active')}
                          className="text-xs font-semibold text-field hover:underline cursor-pointer"
                        >
                          Re-activate
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(l.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-terra hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'buyers' && (
        <div className="space-y-4">
          <h2 className="font-display font-bold text-xl text-soil">Open Buyer Requirements</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {requirements.map((r) => (
              <div key={r.id} className="card-surface p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display font-bold text-lg text-soil">{cropName(r)}</h3>
                      <p className="text-xs text-moss">
                        {r.businessName || r.buyerName} · <span className="capitalize">{r.businessType || 'buyer'}</span> · {districtName(r.district)}
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-harvest-soft text-harvest-ink">
                      Min Grade {r.grade_min}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mt-4 p-3 rounded-xl bg-cream border border-sand/70">
                    <div>
                      <div className="text-[11px] text-moss">Needed</div>
                      <div className="font-bold text-soil tabular-nums">{formatNumber(r.quantity_qtl)} qtl</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-moss">Up to price</div>
                      <div className="font-bold text-sprout tabular-nums">{formatINR(r.max_price_qtl)} / qtl</div>
                    </div>
                  </div>
                  {r.notes && <p className="text-xs text-moss mt-3">{r.notes}</p>}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setInquiryTarget(r);
                    setInquiryForm({ offeredPriceQtl: String(r.max_price_qtl), quantityQtl: '', message: '' });
                  }}
                  className="w-full py-2.5 rounded-xl bg-field hover:bg-field-dark text-white text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Contact buyer with my offer
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'inquiries' && (
        <div className="space-y-3">
          <h2 className="font-display font-bold text-xl text-soil">Offers & Inquiries</h2>
          {inquiries.length === 0 ? (
            <div className="card-surface p-10 text-center text-moss text-sm">No inquiries yet.</div>
          ) : (
            inquiries.map((inq) => {
              const incoming = inq.receiver_id === user.id;
              return (
                <div key={inq.id} className="card-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display font-bold text-base text-soil">{cropName(inq)}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-linen text-moss font-semibold">
                        {incoming ? `From: ${inq.senderBusiness || inq.senderName}` : `To: ${inq.receiverBusiness || inq.receiverName}`}
                      </span>
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-bold capitalize ${
                          inq.status === 'accepted'
                            ? 'bg-sprout-soft text-sprout'
                            : inq.status === 'declined'
                            ? 'bg-terra-soft text-terra'
                            : 'bg-harvest-soft text-harvest-ink'
                        }`}
                      >
                        {inq.status}
                      </span>
                    </div>
                    <p className="text-sm text-soil">{inq.message}</p>
                    <p className="text-xs text-moss tabular-nums">
                      {inq.offered_price_qtl ? `Offer: ${formatINR(inq.offered_price_qtl)}/qtl` : ''}{' '}
                      {inq.quantity_qtl ? `· Qty: ${formatNumber(inq.quantity_qtl)} qtl` : ''}{' '}
                      {inq.status === 'accepted' && incoming ? `· Phone: ${inq.senderPhone}` : ''}
                    </p>
                  </div>

                  {incoming && inq.status === 'pending' && (
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleRespondInquiry(inq.id, 'accepted')}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-sprout text-white text-xs font-semibold cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRespondInquiry(inq.id, 'declined')}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-terra-soft text-terra text-xs font-semibold cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" /> Decline
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="card-surface p-6 max-w-xl space-y-4">
          <h2 className="font-display font-bold text-xl text-soil">Farmer Profile</h2>
          <div>
            <label className="block text-xs font-semibold text-soil mb-1">Full name</label>
            <input
              type="text"
              value={profileForm.fullName}
              onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-soil mb-1">District</label>
            <select
              value={profileForm.district}
              onChange={(e) => setProfileForm({ ...profileForm, district: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm"
            >
              {districts.map((d) => (
                <option key={d} value={d}>{districtName(d)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-soil mb-1">Village / Taluka</label>
            <input
              type="text"
              value={profileForm.villageOrCity}
              onChange={(e) => setProfileForm({ ...profileForm, villageOrCity: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-white text-sm"
            />
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-field text-white text-sm font-semibold cursor-pointer">
            Save changes
          </button>
        </form>
      )}

      {/* Send Inquiry Modal */}
      {inquiryTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleSendInquiry} className="bg-white rounded-2xl border border-sand p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="font-display font-bold text-lg text-soil">
              Send offer to {inquiryTarget.businessName || inquiryTarget.buyerName}
            </h3>
            <p className="text-xs text-moss">For {cropName(inquiryTarget)} · Up to {formatINR(inquiryTarget.max_price_qtl)}/qtl</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-soil mb-1">Your rate (₹/qtl)</label>
                <input
                  type="number"
                  required
                  value={inquiryForm.offeredPriceQtl}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, offeredPriceQtl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-sand text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-soil mb-1">Quantity (qtl)</label>
                <input
                  type="number"
                  required
                  value={inquiryForm.quantityQtl}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, quantityQtl: e.target.value })}
                  placeholder="e.g. 40"
                  className="w-full px-3 py-2 rounded-xl border border-sand text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-soil mb-1">Message</label>
              <textarea
                rows="3"
                required
                value={inquiryForm.message}
                onChange={(e) => setInquiryForm({ ...inquiryForm, message: e.target.value })}
                placeholder="Share quality grade, harvest readiness, and pickup location…"
                className="w-full px-3 py-2 rounded-xl border border-sand text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setInquiryTarget(null)} className="px-4 py-2 rounded-xl border border-sand text-sm font-semibold text-moss cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-field text-white text-sm font-semibold cursor-pointer">
                Send offer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
