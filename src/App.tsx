/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { 
  User, 
  Phone, 
  Mail, 
  Briefcase, 
  Globe, 
  Instagram, 
  Linkedin, 
  Facebook, 
  Twitter, 
  Plus, 
  Trash2, 
  ExternalLink,
  Download,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  LayoutDashboard
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  job_title: string;
  about: string;
  website: string;
  social_links: string;
  profile_photo_url: string;
  date_created: string;
}

// --- Components ---

const Navbar = () => (
  <nav className="bg-white border-b border-zinc-200 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
    <Link to="/" className="text-xl font-bold tracking-tighter flex items-center gap-2">
      <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center text-white">N</div>
      NFC Connect
    </Link>
    <div className="flex gap-6 text-sm font-medium text-zinc-600">
      <Link to="/create-profile" className="hover:text-black transition-colors">Create</Link>
      <Link to="/admin" className="hover:text-black transition-colors flex items-center gap-1">
        <ShieldCheck size={16} /> Admin
      </Link>
    </div>
  </nav>
);

const CreateProfile = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order_id');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<{ id: string, url: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    
    try {
      const response = await fetch('/api/profiles', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Failed to create profile');

      const data = await response.json();
      setSuccess(data);
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto py-20 px-6 text-center">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-12 rounded-3xl shadow-xl border border-zinc-100"
        >
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={40} />
          </div>
          <h2 className="text-3xl font-bold mb-4">Profile Created!</h2>
          <p className="text-zinc-600 mb-8">Your NFC business card is ready. You can now write this URL to your NFC chip.</p>
          
          <div className="bg-zinc-50 p-4 rounded-xl mb-8 break-all font-mono text-sm border border-zinc-200">
            {success.url}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to={`/profile/${success.id}`}
              className="px-8 py-3 bg-black text-white rounded-xl font-semibold hover:bg-zinc-800 transition-all"
            >
              View Digital Card
            </Link>
            <a 
              href={success.url}
              className="px-8 py-3 border border-zinc-200 rounded-xl font-semibold hover:bg-zinc-50 transition-all flex items-center justify-center gap-2"
            >
              <Download size={18} /> Test VCF
            </a>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-12 px-6">
      <div className="mb-10">
        <h1 className="text-4xl font-bold tracking-tight mb-2">Create Your Profile</h1>
        <p className="text-zinc-500">
          {orderId ? `Completing setup for Order #${orderId}` : 'Fill in your details to generate your NFC business card.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-zinc-700">Full Name</label>
            <input required name="name" type="text" className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-black outline-none transition-all" placeholder="John Doe" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-zinc-700">Job Title</label>
            <input name="job_title" type="text" className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-black outline-none transition-all" placeholder="Founder & CEO" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-zinc-700">Company</label>
            <input name="company" type="text" className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-black outline-none transition-all" placeholder="Acme Inc." />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-zinc-700">Email Address</label>
            <input required name="email" type="email" className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-black outline-none transition-all" placeholder="john@example.com" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-zinc-700">Phone Number</label>
            <input required name="phone" type="tel" className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-black outline-none transition-all" placeholder="+1 (555) 000-0000" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-zinc-700">Website</label>
            <input name="website" type="url" className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-black outline-none transition-all" placeholder="https://example.com" />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-zinc-700">Profile Photo</label>
          <input name="profile_photo" type="file" accept="image/*" className="w-full text-sm text-zinc-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-zinc-100 file:text-zinc-700 hover:file:bg-zinc-200" />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-zinc-700">About / Bio</label>
          <textarea name="about" rows={4} className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-black outline-none transition-all" placeholder="Tell people a bit about yourself..."></textarea>
        </div>

        {error && (
          <div className="p-4 bg-red-50 text-red-600 rounded-xl flex items-center gap-2 text-sm">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        <button 
          disabled={loading}
          type="submit" 
          className="w-full py-4 bg-black text-white rounded-xl font-bold text-lg hover:bg-zinc-800 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? 'Creating...' : 'Generate My NFC Card'}
        </button>
      </form>
    </div>
  );
};

const ProfileView = () => {
  const { id } = useParams();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/profiles/${id}`)
      .then(res => res.json())
      .then(data => {
        setProfile(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex justify-center py-20">Loading...</div>;
  if (!profile) return <div className="text-center py-20">Profile not found</div>;

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col items-center py-12 px-6">
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-zinc-100"
      >
        {/* Header/Cover */}
        <div className="h-32 bg-zinc-900 relative">
          <div className="absolute -bottom-16 left-1/2 -translate-x-1/2">
            <div className="w-32 h-32 rounded-full border-4 border-white overflow-hidden bg-zinc-200 shadow-lg">
              {profile.profile_photo_url ? (
                <img src={profile.profile_photo_url} alt={profile.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-400">
                  <User size={48} />
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="pt-20 pb-10 px-8 text-center">
          <h1 className="text-3xl font-bold text-zinc-900 mb-1">{profile.name}</h1>
          <p className="text-zinc-500 font-medium mb-2">{profile.job_title}</p>
          <p className="text-zinc-400 text-sm mb-6">{profile.company}</p>

          <div className="flex flex-col gap-3 mb-8">
            <a 
              href={`/u/${profile.id}`}
              className="flex items-center justify-center gap-2 w-full py-4 bg-black text-white rounded-2xl font-bold hover:scale-[1.02] transition-transform shadow-lg"
            >
              <Download size={20} /> Save Contact
            </a>
            <a 
              href={`mailto:${profile.email}`}
              className="flex items-center justify-center gap-2 w-full py-4 bg-zinc-100 text-zinc-900 rounded-2xl font-bold hover:bg-zinc-200 transition-colors"
            >
              <Mail size={20} /> Send Email
            </a>
          </div>

          <div className="space-y-6 text-left">
            {profile.about && (
              <div>
                <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">About</h3>
                <p className="text-zinc-600 leading-relaxed">{profile.about}</p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4">
              <div className="flex items-center gap-4 p-4 bg-zinc-50 rounded-2xl">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-zinc-400 shadow-sm">
                  <Phone size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Phone</p>
                  <p className="text-zinc-900 font-medium">{profile.phone}</p>
                </div>
              </div>

              {profile.website && (
                <a href={profile.website} target="_blank" rel="noreferrer" className="flex items-center gap-4 p-4 bg-zinc-50 rounded-2xl hover:bg-zinc-100 transition-colors">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-zinc-400 shadow-sm">
                    <Globe size={18} />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Website</p>
                    <p className="text-zinc-900 font-medium truncate">{profile.website.replace(/^https?:\/\//, '')}</p>
                  </div>
                  <ExternalLink size={16} className="text-zinc-300" />
                </a>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const AdminDashboard = () => {
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProfiles = () => {
    fetch('/api/admin/profiles')
      .then(res => res.json())
      .then(data => {
        setProfiles(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchProfiles();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this profile?')) return;
    await fetch(`/api/admin/profiles/${id}`, { method: 'DELETE' });
    fetchProfiles();
  };

  return (
    <div className="max-w-6xl mx-auto py-12 px-6">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Admin Dashboard</h1>
          <p className="text-zinc-500">Manage all generated NFC business card profiles.</p>
        </div>
        <Link to="/create-profile" className="px-6 py-3 bg-black text-white rounded-xl font-semibold flex items-center gap-2 hover:bg-zinc-800 transition-all">
          <Plus size={20} /> New Profile
        </Link>
      </div>

      <div className="bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-zinc-50 border-b border-zinc-200">
              <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">User</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Contact</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Created</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {loading ? (
              <tr><td colSpan={4} className="px-6 py-10 text-center text-zinc-400">Loading profiles...</td></tr>
            ) : profiles.length === 0 ? (
              <tr><td colSpan={4} className="px-6 py-10 text-center text-zinc-400">No profiles found.</td></tr>
            ) : profiles.map(p => (
              <tr key={p.id} className="hover:bg-zinc-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-zinc-100 overflow-hidden flex-shrink-0">
                      {p.profile_photo_url ? (
                        <img src={p.profile_photo_url} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-zinc-400"><User size={18} /></div>
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-zinc-900">{p.name}</p>
                      <p className="text-xs text-zinc-500">{p.job_title} @ {p.company}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <p className="text-sm text-zinc-600">{p.email}</p>
                  <p className="text-xs text-zinc-400">{p.phone}</p>
                </td>
                <td className="px-6 py-4 text-sm text-zinc-500">
                  {new Date(p.date_created).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <Link to={`/profile/${p.id}`} className="p-2 text-zinc-400 hover:text-black transition-colors" title="View Profile">
                      <LayoutDashboard size={18} />
                    </Link>
                    <a href={`/u/${p.id}`} className="p-2 text-zinc-400 hover:text-black transition-colors" title="Download VCF">
                      <Download size={18} />
                    </a>
                    <button onClick={() => handleDelete(p.id)} className="p-2 text-zinc-400 hover:text-red-600 transition-colors" title="Delete">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const Home = () => (
  <div className="max-w-5xl mx-auto py-20 px-6 text-center">
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      <h1 className="text-6xl md:text-7xl font-bold tracking-tighter mb-8 bg-gradient-to-b from-black to-zinc-500 bg-clip-text text-transparent">
        The Future of <br /> Networking is Here.
      </h1>
      <p className="text-xl text-zinc-500 mb-12 max-w-2xl mx-auto leading-relaxed">
        Instantly share your contact details with a single tap. Generate dynamic VCF files that open directly in your customer's phone contacts.
      </p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link to="/create-profile" className="px-10 py-4 bg-black text-white rounded-2xl font-bold text-lg hover:scale-105 transition-transform shadow-xl">
          Get Started Free
        </Link>
        <Link to="/admin" className="px-10 py-4 border border-zinc-200 rounded-2xl font-bold text-lg hover:bg-zinc-50 transition-all">
          Admin Dashboard
        </Link>
      </div>
    </motion.div>

    <div className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-12 text-left">
      <div className="space-y-4">
        <div className="w-12 h-12 bg-zinc-100 rounded-xl flex items-center justify-center text-black">
          <Download size={24} />
        </div>
        <h3 className="text-xl font-bold">Dynamic VCF</h3>
        <p className="text-zinc-500">Automatically generates a standard vCard file that opens instantly in iOS and Android contact apps.</p>
      </div>
      <div className="space-y-4">
        <div className="w-12 h-12 bg-zinc-100 rounded-xl flex items-center justify-center text-black">
          <LayoutDashboard size={24} />
        </div>
        <h3 className="text-xl font-bold">Digital Profile</h3>
        <p className="text-zinc-500">A beautiful, mobile-optimized digital business card for when users want to see more before saving.</p>
      </div>
      <div className="space-y-4">
        <div className="w-12 h-12 bg-zinc-100 rounded-xl flex items-center justify-center text-black">
          <ShieldCheck size={24} />
        </div>
        <h3 className="text-xl font-bold">Admin Control</h3>
        <p className="text-zinc-500">Full control over all generated profiles. Edit, delete, and monitor usage from a central dashboard.</p>
      </div>
    </div>
  </div>
);

// --- Main App ---

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-white font-sans text-zinc-900 selection:bg-black selection:text-white">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/create-profile" element={<CreateProfile />} />
          <Route path="/profile/:id" element={<ProfileView />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </div>
    </Router>
  );
}
