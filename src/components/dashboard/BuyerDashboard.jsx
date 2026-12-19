import { useEffect, useState, useCallback } from 'react';
import { Plus, Trash2, Send, Briefcase, Sprout, MessageSquare, CheckCircle2, XCircle, User } from 'lucide-react';
import { apiFetch } from '../../lib/api.js';
import { useAuth } from '../../lib/auth.jsx';
import { useI18n } from '../../lib/i18n.jsx';

export default function BuyerDashboard() {
  const { user, updateProfile } = useAuth();
  const { cropName, districtName, formatINR, formatNumber } = useI18n();

  const [tab, setTab] = useState('requirements');
  const [crops, setCrops] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [requirements, setRequirements] = useState([]);
  const [farmerLots, setFarmerLots] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [toast, setToast] = useState('');

  const [showAdd, setShowAdd] = useState(false);
  const [newReq, setNewReq] = useState({
    cropId: 'onion',
    quantityQtl: '',
    gradeMin: 'A',
    maxPriceQtl: '',
    district: user.district,
    neededBy: '',
    notes: '',
  });

  const [inquiryTarget, setInquiryTarget] = useState(null);
  const [inquiryForm, setInquiryForm] = useState({ offeredPriceQtl: '', quantityQtl: '', message: '' });

  const [profileForm, setProfileForm] = useState({
    fullName: user.fullName,
    district: user.district,
    businessName: user.businessName || '',
    businessType: user.businessType || 'trader',
  });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const loadAll = useCallback(async () => {
    const [c, m, r, l, inq] = await Promise.all([
      apiFetch('/api/crops'),
      apiFetch('/api/meta'),
      apiFetch('/api/requirements'),
      apiFetch('/api/listings?scope=all'),
      apiFetch('/api/inquiries'),
    ]);
    setCrops(c.crops || []);
    setDistricts(m.districts || []);
    setRequirements(r.requirements || []);
    setFarmerLots(l.listings || []);
    setInquiries(inq.inquiries || []);
  }, []);

  useEffect(() => {
    loadAll().catch(() => {});
  }, [loadAll]);

  const handleAddReq = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/requirements', { method: 'POST', body: JSON.stringify(newReq) });
      setShowAdd(false);
      setNewReq({ cropId: 'onion', quantityQtl: '', gradeMin: 'A', maxPriceQtl: '', district: user.district, neededBy: '', notes: '' });
      notify('Procurement requirement posted!');
      loadAll();
    } catch (err) {
      notify(err.message);
    }
  };

  const handleDeleteReq = async (id) => {
    await apiFetch(`/api/requirements/${id}`, { method: 'DELETE' });
    notify('Requirement removed.');
    loadAll();
  };

  const handleMarkFulfilled = async (id) => {
    await apiFetch(`/api/requirements/${id}`, { method: 'PATCH', body: JSON.stringify({ status: 'fulfilled' }) });
    notify('Marked as fulfilled.');
    loadAll();
  };

  const handleSendOffer = async (e) => {
    e.preventDefault();
    if (!inquiryTarget) return;
    try {
      await apiFetch('/api/inquiries', {
        method: 'POST',
        body: JSON.stringify({
          receiverId: inquiryTarget.farmer_id,
          listingId: inquiryTarget.id,
          cropId: inquiryTarget.crop_id,
          offeredPriceQtl: inquiryForm.offeredPriceQtl || inquiryTarget.expected_price_qtl,
          quantityQtl: inquiryForm.quantityQtl || inquiryTarget.quantity_qtl,
          message: inquiryForm.message,
        }),
      });
      setInquiryTarget(null);
      setInquiryForm({ offeredPriceQtl: '', quantityQtl: '', message: '' });
      notify('Offer sent to farmer!');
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
    notify('Business profile updated.');
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-field text-white text-sm font-semibold shadow-xl">
          {toast}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'My requirements', value: requirements.length, color: 'text-harvest-ink' },
          { label: 'Available farmer lots', value: farmerLots.length, color: 'text-sprout' },
          { label: 'Accepted deals', value: inquiries.filter((i) => i.status === 'accepted').length, color: 'text-field' },
          { label: 'Total inquiries', value: inquiries.length, color: 'text-river' },
        ].map((k) => (
          <div key={k.label} className="card-surface p-5">
            <div className="text-xs font-semibold text-moss uppercase tracking-wide">{k.label}</div>
            <div className={`font-display font-extrabold text-3xl mt-1.5 tabular-nums ${k.color}`}>{k.value}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'requirements', label: 'My Requirements', icon: Briefcase },
          { id: 'farmers', label: 'Browse Farmer Lots', icon: Sprout },
          { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: MessageSquare },
          { id: 'profile', label: 'Profile', icon: User },
        ].map((tItem) => (
          <button
            key={tItem.id}
            type="button"
            onClick={() => setTab(tItem.id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${
              tab === tItem.id ? 'bg-field text-white shadow-sm' : 'bg-white border border-sand text-moss hover:text-soil'
            }`}
          >
            <tItem.icon className="w-4 h-4" />
            {tItem.label}
          </button>
        ))}
      </div>

      {tab === 'requirements' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-xl text-soil">Procurement Requirements</h2>
            <button
              type="button"
              onClick={() => setShowAdd((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-harvest hover:bg-[#be7b16] text-white text-sm font-semibold shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Post requirement
            </button>
          </div>

          {showAdd && (
            <form onSubmit={handleAddReq} className="card-surface p-6 space-y-4 border-2 border-harvest/30">
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-soil mb-1">Crop</label>
                  <select
                    value={newReq.cropId}
                    onChange={(e) => setNewReq({ ...newReq, cropId: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-sand bg-cream text-sm"
                  >
                    {crops.map((c) => <option key={c.id} value={c.id}>{cropName(c)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-soil mb-1">Quantity needed (quintal)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newReq.quantityQtl}
                    onChange={(e) => setNewReq({ ...newReq, quantityQtl: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-sand bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-soil mb-1">Max target price (₹/qtl)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newReq.maxPriceQtl}
                    onChange={(e) => setNewReq({ ...newReq, maxPriceQtl: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-sand bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-soil mb-1">Minimum grade</label>
                  <select
                    value={newReq.gradeMin}
                    onChange={(e) => setNewReq({ ...newReq, gradeMin: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-sand bg-cream text-sm"
                  >
                    <option value="A">Grade A</option>
                    <option value="B">Grade B</option>
                    <option value="C">Grade C</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-soil mb-1">Delivery district</label>
                  <select
                    value={newReq.district}
                    onChange={(e) => setNewReq({ ...newReq, district: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-sand bg-cream text-sm"
                  >
                    {districts.map((d) => <option key={d} value={d}>{districtName(d)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-soil mb-1">Needed by</label>
                  <input
                    type="date"
                    value={newReq.neededBy}
                    onChange={(e) => setNewReq({ ...newReq, neededBy: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-sand bg-white text-sm"
                  />
                </div>
              </div>
              <input
                type="text"
                value={newReq.notes}
                onChange={(e) => setNewReq({ ...newReq, notes: e.target.value })}
                placeholder="Quality criteria, payment terms, transport notes…"
                className="w-full px-3 py-2.5 rounded-xl border border-sand bg-white text-sm"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-xl border border-sand text-sm font-semibold text-moss cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-field text-white text-sm font-semibold cursor-pointer">
                  Post requirement
                </button>
              </div>
            </form>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            {requirements.map((r) => (
              <div key={r.id} className="card-surface p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-display font-bold text-lg text-soil">{cropName(r)}</h3>
                      <p className="text-xs text-moss">{districtName(r.district)} · Min Grade {r.grade_min}</p>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${r.status === 'open' ? 'bg-sprout-soft text-sprout' : 'bg-linen text-moss'}`}>
                      {r.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mt-4 p-3 rounded-xl bg-cream border border-sand/70">
                    <div>
                      <div className="text-[11px] text-moss">Needed</div>
                      <div className="font-bold text-soil tabular-nums">{formatNumber(r.quantity_qtl)} qtl</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-moss">Max price</div>
                      <div className="font-bold text-field tabular-nums">{formatINR(r.max_price_qtl)}/qtl</div>
                    </div>
                  </div>
                  {r.notes && <p className="text-xs text-moss mt-3">{r.notes}</p>}
                </div>
                <div className="flex justify-between pt-3 border-t border-sand">
                  {r.status === 'open' ? (
                    <button type="button" onClick={() => handleMarkFulfilled(r.id)} className="text-xs font-semibold text-sprout hover:underline cursor-pointer">
                      Mark fulfilled
                    </button>
                  ) : <span />}
                  <button type="button" onClick={() => handleDeleteReq(r.id)} className="inline-flex items-center gap-1 text-xs font-semibold text-terra hover:underline cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'farmers' && (
        <div className="space-y-4">
          <h2 className="font-display font-bold text-xl text-soil">Active Farmer Crop Lots</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {farmerLots.map((l) => (
              <div key={l.id} className="card-surface p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display font-bold text-lg text-soil">{cropName(l)}</h3>
                      <p className="text-xs text-moss">
                        {l.farmerName} {l.village ? `· ${l.village}` : ''} · {districtName(l.district)}
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-field-soft text-field">
                      Grade {l.grade}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mt-4 p-3 rounded-xl bg-cream border border-sand/70">
                    <div>
                      <div className="text-[11px] text-moss">Available</div>
                      <div className="font-bold text-soil tabular-nums">{formatNumber(l.quantity_qtl)} qtl</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-moss">Asking price</div>
                      <div className="font-bold text-field tabular-nums">{formatINR(l.expected_price_qtl)}/qtl</div>
                    </div>
                  </div>
                  {l.notes && <p className="text-xs text-moss mt-3">{l.notes}</p>}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setInquiryTarget(l);
                    setInquiryForm({ offeredPriceQtl: String(l.expected_price_qtl), quantityQtl: String(l.quantity_qtl), message: '' });
                  }}
                  className="w-full py-2.5 rounded-xl bg-field hover:bg-field-dark text-white text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-4 h-4" /> Send procurement offer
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
                        {incoming ? `From: ${inq.senderName}` : `To: ${inq.receiverName}`}
                      </span>
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold capitalize ${inq.status === 'accepted' ? 'bg-sprout-soft text-sprout' : inq.status === 'declined' ? 'bg-terra-soft text-terra' : 'bg-harvest-soft text-harvest-ink'}`}>
                        {inq.status}
                      </span>
                    </div>
                    <p className="text-sm text-soil">{inq.message}</p>
                    <p className="text-xs text-moss tabular-nums">
                      {inq.offered_price_qtl ? `Offer: ${formatINR(inq.offered_price_qtl)}/qtl` : ''}{' '}
                      {inq.quantity_qtl ? `· Qty: ${formatNumber(inq.quantity_qtl)} qtl` : ''}
                    </p>
                  </div>
                  {incoming && inq.status === 'pending' && (
                    <div className="flex gap-2 shrink-0">
                      <button type="button" onClick={() => handleRespondInquiry(inq.id, 'accepted')} className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-sprout text-white text-xs font-semibold cursor-pointer">
                        <CheckCircle2 className="w-4 h-4" /> Accept
                      </button>
                      <button type="button" onClick={() => handleRespondInquiry(inq.id, 'declined')} className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-terra-soft text-terra text-xs font-semibold cursor-pointer">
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
          <h2 className="font-display font-bold text-xl text-soil">Business Profile</h2>
          <input type="text" value={profileForm.fullName} onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })} placeholder="Contact name" className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-white text-sm" />
          <input type="text" value={profileForm.businessName} onChange={(e) => setProfileForm({ ...profileForm, businessName: e.target.value })} placeholder="Business name" className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-white text-sm" />
          <select value={profileForm.district} onChange={(e) => setProfileForm({ ...profileForm, district: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm">
            {districts.map((d) => <option key={d} value={d}>{districtName(d)}</option>)}
          </select>
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-field text-white text-sm font-semibold cursor-pointer">Save profile</button>
        </form>
      )}

      {inquiryTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleSendOffer} className="bg-white rounded-2xl border border-sand p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="font-display font-bold text-lg text-soil">Send offer to {inquiryTarget.farmerName}</h3>
            <p className="text-xs text-moss">{cropName(inquiryTarget)} · Asking {formatINR(inquiryTarget.expected_price_qtl)}/qtl</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-soil mb-1">Offered rate (₹/qtl)</label>
                <input type="number" required value={inquiryForm.offeredPriceQtl} onChange={(e) => setInquiryForm({ ...inquiryForm, offeredPriceQtl: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-sand text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-soil mb-1">Quantity (qtl)</label>
                <input type="number" required value={inquiryForm.quantityQtl} onChange={(e) => setInquiryForm({ ...inquiryForm, quantityQtl: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-sand text-sm" />
              </div>
            </div>
            <textarea rows="3" required value={inquiryForm.message} onChange={(e) => setInquiryForm({ ...inquiryForm, message: e.target.value })} placeholder="Mention pickup timeline & payment terms…" className="w-full px-3 py-2 rounded-xl border border-sand text-sm" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setInquiryTarget(null)} className="px-4 py-2 rounded-xl border border-sand text-sm font-semibold text-moss cursor-pointer">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-field text-white text-sm font-semibold cursor-pointer">Send offer</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
