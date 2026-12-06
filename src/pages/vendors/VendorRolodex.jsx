import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Briefcase, Phone, Mail, Trash2, Star } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { addGlobalVendor, getGlobalVendors, deleteGlobalVendor, averageRating } from '../../services/vendorService';
import StarRating from '../../components/ui/StarRating';
import VendorReviewModal from '../../components/ui/VendorReviewModal';

export default function VendorRolodex() {
  const { currentUser } = useAuth();
  const [vendors, setVendors] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [ratingVendor, setRatingVendor] = useState(null);
  const [newVendor, setNewVendor] = useState({ name: '', role: 'Caterer', phone: '', email: '' });

  useEffect(() => {
    if (currentUser?.uid) loadVendors();
  }, [currentUser]);

  async function loadVendors() {
    const data = await getGlobalVendors(currentUser.uid);
    data.sort((a, b) => averageRating(b) - averageRating(a));
    setVendors(data);
  }

  async function handleAdd(e) {
    e.preventDefault();
    if (!newVendor.name) return;
    try {
      await addGlobalVendor(currentUser.uid, newVendor);
      setNewVendor({ name: '', role: 'Caterer', phone: '', email: '' });
      setIsModalOpen(false);
      await loadVendors();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleDelete(vendorId) {
    if (window.confirm('Remove this vendor from your Rolodex?')) {
      try {
        await deleteGlobalVendor(currentUser.uid, vendorId);
        await loadVendors();
      } catch (err) {
        console.error(err);
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-charcoal dark:text-cream">Vendor Rolodex</h1>
          <p className="mt-1 text-charcoal/60 dark:text-cream/60">Your trusted network — ranked by real performance.</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-violet px-5 py-2.5 font-semibold text-white shadow-glow-violet transition-all hover:bg-violet-glow"
        >
          <Plus size={18} /> Add to Rolodex
        </motion.button>
      </div>

      {vendors.length === 0 ? (
        <div className="glass rounded-3xl border border-dashed border-charcoal/20 p-12 text-center dark:border-white/20">
          <Briefcase className="mx-auto mb-4 text-charcoal/30 dark:text-cream/30" size={48} />
          <h3 className="text-xl font-semibold text-charcoal dark:text-cream">Your Rolodex is empty</h3>
          <p className="mt-2 text-charcoal/60 dark:text-cream/60">Save vendors here, then rate them after every event.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {vendors.map((vendor, index) => {
            const rating = averageRating(vendor);
            const reviewCount = (vendor.reviews || []).length;
            return (
              <motion.div
                key={vendor.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="glass relative rounded-2xl border border-charcoal/10 p-5 transition-all hover:border-violet/30 dark:border-white/10 dark:hover:border-violet/30"
              >
                <button
                  onClick={() => handleDelete(vendor.id)}
                  className="absolute right-4 top-4 rounded-lg p-1.5 text-charcoal/30 transition-colors hover:bg-red-500/10 hover:text-red-500 dark:text-cream/30"
                  title="Delete Vendor"
                >
                  <Trash2 size={16} />
                </button>

                <div className="mb-4 flex items-start justify-between pr-8">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/10 text-gold dark:text-gold-glow">
                    <Briefcase size={20} />
                  </div>
                  <span className="rounded-full bg-charcoal/10 px-2.5 py-0.5 text-xs font-semibold text-charcoal/60 dark:bg-white/10 dark:text-cream/60">
                    {vendor.role}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-charcoal dark:text-cream">{vendor.name}</h3>

                {/* Rating */}
                <div className="mt-2 flex items-center gap-2">
                  <StarRating value={rating} size={15} />
                  <span className="text-xs font-semibold text-charcoal/60 dark:text-cream/60">
                    {reviewCount > 0 ? `${rating.toFixed(1)} (${reviewCount})` : 'Not rated yet'}
                  </span>
                </div>

                <div className="mt-3 space-y-2 text-sm text-charcoal/60 dark:text-cream/60">
                  {vendor.phone && (
                    <div className="flex items-center gap-2">
                      <Phone size={14} className="text-violet dark:text-violet-glow" /> {vendor.phone}
                    </div>
                  )}
                  {vendor.email && (
                    <div className="flex items-center gap-2">
                      <Mail size={14} className="text-violet dark:text-violet-glow" /> {vendor.email}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setRatingVendor(vendor)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-gold/30 bg-gold/10 py-2 text-sm font-semibold text-gold-700 transition-all hover:bg-gold/20 dark:text-gold-glow"
                >
                  <Star size={14} /> Rate Vendor
                </button>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Add Vendor Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md glass rounded-2xl border border-white/10 p-6">
            <h3 className="mb-4 text-xl font-bold text-charcoal dark:text-cream">Save to Rolodex</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <input type="text" placeholder="Vendor Name" value={newVendor.name} onChange={(e) => setNewVendor({ ...newVendor, name: e.target.value })} className="w-full rounded-xl border border-white/10 bg-black/20 p-3 text-cream placeholder-cream/40 outline-none focus:border-violet/50" required />
              <select value={newVendor.role} onChange={(e) => setNewVendor({ ...newVendor, role: e.target.value })} className="w-full cursor-pointer appearance-none rounded-xl border border-white/20 bg-charcoal p-3 text-cream outline-none focus:border-violet/50">
                <option value="Caterer" className="bg-charcoal text-cream">Caterer</option>
                <option value="Venue" className="bg-charcoal text-cream">Venue</option>
                <option value="Photographer" className="bg-charcoal text-cream">Photographer</option>
                <option value="DJ / Entertainment" className="bg-charcoal text-cream">DJ / Entertainment</option>
                <option value="Decorator" className="bg-charcoal text-cream">Decorator</option>
                <option value="Other" className="bg-charcoal text-cream">Other</option>
              </select>
              <input type="text" placeholder="Phone Number" value={newVendor.phone} onChange={(e) => setNewVendor({ ...newVendor, phone: e.target.value })} className="w-full rounded-xl border border-white/10 bg-black/20 p-3 text-cream placeholder-cream/40 outline-none focus:border-violet/50" />
              <input type="email" placeholder="Email Address" value={newVendor.email} onChange={(e) => setNewVendor({ ...newVendor, email: e.target.value })} className="w-full rounded-xl border border-white/10 bg-black/20 p-3 text-cream placeholder-cream/40 outline-none focus:border-violet/50" />
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 rounded-xl border border-white/10 py-3 text-cream hover:bg-white/5">Cancel</button>
                <button type="submit" className="flex-1 rounded-xl bg-violet py-3 font-semibold text-white shadow-glow-violet hover:bg-violet-glow">Save Vendor</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      <VendorReviewModal isOpen={!!ratingVendor} onClose={() => { setRatingVendor(null); loadVendors(); }} vendor={ratingVendor} />
    </div>
  );
}