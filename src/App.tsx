import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { supabase } from './lib/supabase';
import { PawPrint, LogIn, LayoutDashboard, LogOut, Search, Filter, MessageCircle, MapPin, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { Pet, Shelter } from './types';

// --- Components ---

function Navbar() {
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      console.log('Logging out...');
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      console.log('Logout successful');
      setUser(null); // Force local state update
      navigate('/');
    } catch (err: any) {
      console.error('Logout error:', err);
      // Even if Supabase fails, we should try to clear local state and redirect
      setUser(null);
      navigate('/login');
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2 text-orange-600 font-bold text-xl tracking-tight">
        <PawPrint className="w-6 h-6" />
        <span>PawAdopt</span>
      </Link>
      <div className="flex items-center gap-4">
        {user ? (
          <>
            <Link to="/dashboard" className="flex items-center gap-2 text-gray-600 hover:text-orange-600 transition-colors text-sm font-medium">
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Link>
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 text-gray-600 hover:text-red-600 transition-colors text-sm font-medium"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </>
        ) : (
          <Link to="/login" className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-full hover:bg-orange-700 transition-all text-sm font-medium shadow-sm active:scale-95">
            <LogIn className="w-4 h-4" />
            Shelter Login
          </Link>
        )}
      </div>
    </nav>
  );
}

// --- Pages ---

function HomePage() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    fetchPets();
  }, []);

  async function fetchPets() {
    try {
      const { data, error } = await supabase
        .from('pets')
        .select('*, shelters(*)')
        .eq('status', 'Available')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPets(data || []);
    } catch (err) {
      console.error('Error fetching pets:', err);
    } finally {
      setLoading(false);
    }
  }

  const filteredPets = pets.filter(pet => {
    const matchesSearch = pet.name.toLowerCase().includes(search.toLowerCase()) || 
                          pet.breed.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'All' || pet.species === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <header className="mb-12 text-center max-w-2xl mx-auto">
        <h1 className="text-5xl font-extrabold text-gray-900 mb-4 tracking-tight leading-tight">
          Find your new <span className="text-orange-600 italic">best friend</span>
        </h1>
        <p className="text-gray-500 text-lg">
          Browse through hundreds of pets waiting for a loving home. Connect directly with verified shelters.
        </p>
      </header>

      <div className="flex flex-col md:flex-row gap-4 mb-12 items-center justify-center">
        <div className="relative w-full md:max-w-md group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-600 transition-colors w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search by name or breed..." 
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto no-scrollbar">
          {['All', 'Dog', 'Cat', 'Other'].map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-6 py-3 rounded-2xl text-sm font-semibold transition-all whitespace-nowrap active:scale-95 ${
                filter === type 
                ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/20' 
                : 'bg-white text-gray-600 border border-gray-200 hover:border-orange-200 hover:bg-orange-50'
              }`}
            >
              {type}s
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-gray-100 rounded-3xl aspect-[4/5] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          <AnimatePresence mode="popLayout">
            {filteredPets.map((pet) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                key={pet.id}
                className="group bg-white rounded-3xl overflow-hidden border border-gray-100 hover:border-orange-200 hover:shadow-2xl hover:shadow-orange-600/5 transition-all duration-500"
              >
                <Link to={`/pet/${pet.id}`}>
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <img 
                      src={pet.image_url || `https://picsum.photos/seed/${pet.id}/800/1000`} 
                      alt={pet.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-orange-600 shadow-sm">
                        {pet.species}
                      </span>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-bold text-gray-900 leading-tight">{pet.name}</h3>
                      <span className="text-sm font-medium text-gray-400">{pet.age}</span>
                    </div>
                    <p className="text-gray-500 text-sm mb-4 line-clamp-1">{pet.breed}</p>
                    <div className="flex items-center gap-2 text-gray-400 text-xs font-medium">
                      <MapPin className="w-3 h-3" />
                      {pet.shelters?.location || 'Unknown Location'}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {!loading && filteredPets.length === 0 && (
        <div className="text-center py-24">
          <div className="bg-orange-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="text-orange-600 w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">No pets found</h3>
          <p className="text-gray-500 mt-2">Try adjusting your search or filters.</p>
        </div>
      )}
    </div>
  );
}

function PetDetailsPage() {
  const { id } = (window as any).location.pathname.split('/').pop(); // Simple way to get ID without params hook for now
  const [pet, setPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real app we'd use useParams() from react-router-dom
    const petId = window.location.pathname.split('/').pop();
    if (petId) fetchPet(petId);
  }, []);

  async function fetchPet(petId: string) {
    try {
      const { data, error } = await supabase
        .from('pets')
        .select('*, shelters(*)')
        .eq('id', petId)
        .single();

      if (error) throw error;
      setPet(data);
    } catch (err) {
      console.error('Error fetching pet:', err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-orange-600 border-t-transparent rounded-full animate-spin" /></div>;
  if (!pet) return <div className="text-center py-24">Pet not found</div>;

  const whatsappUrl = `https://wa.me/${pet.shelters?.whatsapp_number}?text=Hi, I'm interested in adopting ${pet.name}!`;

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-[40px] overflow-hidden shadow-2xl shadow-orange-600/10"
        >
          <img 
            src={pet.image_url || `https://picsum.photos/seed/${pet.id}/1200/1500`} 
            alt={pet.name}
            className="w-full aspect-[4/5] object-cover"
            referrerPolicy="no-referrer"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:pt-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <span className="bg-orange-100 text-orange-600 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
              {pet.species}
            </span>
            <span className="bg-green-100 text-green-600 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
              {pet.status}
            </span>
          </div>

          <h1 className="text-6xl font-black text-gray-900 mb-2 tracking-tighter">{pet.name}</h1>
          <p className="text-2xl text-gray-400 font-medium mb-8">{pet.breed} • {pet.age}</p>

          <div className="bg-gray-50 rounded-3xl p-8 mb-8">
            <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4 flex items-center gap-2">
              <Info className="w-4 h-4" />
              About {pet.name}
            </h3>
            <p className="text-gray-600 leading-relaxed text-lg">
              {pet.description}
            </p>
          </div>

          <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm mb-8">
            <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6">Shelter Information</h3>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-orange-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl">
                {pet.shelters?.name[0]}
              </div>
              <div>
                <h4 className="font-bold text-gray-900 text-lg">{pet.shelters?.name}</h4>
                <div className="flex items-center gap-2 text-gray-500 text-sm">
                  <MapPin className="w-4 h-4" />
                  {pet.shelters?.location}
                </div>
              </div>
            </div>
            <a 
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-3 w-full bg-[#25D366] text-white py-4 rounded-2xl font-bold text-lg hover:bg-[#20bd5a] transition-all active:scale-[0.98] shadow-lg shadow-green-600/20"
            >
              <MessageCircle className="w-6 h-6" />
              Chat on WhatsApp
            </a>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isRegister) {
        console.log('Attempting registration for:', email);
        const { data: authData, error: authError } = await supabase.auth.signUp({ 
          email, 
          password,
          options: {
            data: {
              display_name: name
            }
          }
        });
        
        if (authError) {
          console.error('Auth Error:', authError);
          throw authError;
        }

        if (authData.user) {
          console.log('Auth successful, creating shelter profile...');
          const { error: profileError } = await supabase
            .from('shelters')
            .insert([{ 
              id: authData.user.id, 
              name, 
              whatsapp_number: whatsapp, 
              location, 
              email 
            }]);
          
          if (profileError) {
            console.error('Profile Creation Error:', profileError);
            // If profile fails, we might want to alert the user specifically about the table
            if (profileError.code === '42P01') {
              throw new Error('Database tables not found. Please run the SQL setup in Supabase SQL Editor.');
            }
            throw profileError;
          }
        }
        
        if (authData.session) {
          navigate('/dashboard');
        } else {
          alert('Registration successful! If you cannot login, please check your email for a verification link or disable "Confirm Email" in Supabase settings.');
        }
      } else {
        const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
        if (loginError) throw loginError;
        navigate('/dashboard');
      }
    } catch (err: any) {
      console.error('Full Error Object:', err);
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-[40px] p-10 border border-gray-100 shadow-2xl shadow-orange-600/5"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-orange-600 rounded-3xl flex items-center justify-center text-white mx-auto mb-6 shadow-xl shadow-orange-600/20">
            <PawPrint className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">
            {isRegister ? 'Create Shelter Account' : 'Shelter Login'}
          </h2>
          <p className="text-gray-500 mt-2">
            {isRegister ? 'Join our network of loving shelters' : 'Welcome back, hero!'}
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          {isRegister && (
            <>
              <input 
                type="text" placeholder="Shelter Name" required
                className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all"
                value={name} onChange={(e) => setName(e.target.value)}
              />
              <input 
                type="text" placeholder="WhatsApp Number (e.g. 1234567890)" required
                className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all"
                value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)}
              />
              <input 
                type="text" placeholder="Location (City, State)" required
                className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all"
                value={location} onChange={(e) => setLocation(e.target.value)}
              />
            </>
          )}
          <input 
            type="email" placeholder="Email Address" required
            className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all"
            value={email} onChange={(e) => setEmail(e.target.value)}
          />
          <input 
            type="password" placeholder="Password" required
            className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all"
            value={password} onChange={(e) => setPassword(e.target.value)}
          />

          {error && <p className="text-red-500 text-sm font-medium px-2">{error}</p>}

          <button 
            type="submit" disabled={loading}
            className="w-full bg-orange-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-orange-700 transition-all active:scale-[0.98] shadow-lg shadow-orange-600/20 disabled:opacity-50"
          >
            {loading ? 'Processing...' : (isRegister ? 'Register' : 'Login')}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button 
            onClick={() => setIsRegister(!isRegister)}
            className="text-orange-600 font-bold hover:underline"
          >
            {isRegister ? 'Already have an account? Login' : "Don't have an account? Register"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function DashboardPage() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newPet, setNewPet] = useState({
    name: '', species: 'Dog', breed: '', age: '', description: '', image_url: ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    checkUser();
  }, []);

  async function checkUser() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate('/login');
      return;
    }
    fetchMyPets(session.user.id);
  }

  async function fetchMyPets(userId: string) {
    try {
      const { data, error } = await supabase
        .from('pets')
        .select('*')
        .eq('shelter_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPets(data || []);
    } catch (err) {
      console.error('Error fetching pets:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleAddPet = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    try {
      const { error } = await supabase
        .from('pets')
        .insert([{ ...newPet, shelter_id: session.user.id, status: 'Available' }]);
      
      if (error) throw error;
      setIsAdding(false);
      setNewPet({ name: '', species: 'Dog', breed: '', age: '', description: '', image_url: '' });
      fetchMyPets(session.user.id);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const toggleStatus = async (pet: Pet) => {
    const newStatus = pet.status === 'Available' ? 'Adopted' : 'Available';
    try {
      const { error } = await supabase
        .from('pets')
        .update({ status: newStatus })
        .eq('id', pet.id);
      
      if (error) throw error;
      setPets(pets.map(p => p.id === pet.id ? { ...p, status: newStatus as any } : p));
    } catch (err: any) {
      alert(err.message);
    }
  };

  const deletePet = async (id: string) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    try {
      const { error } = await supabase.from('pets').delete().eq('id', id);
      if (error) throw error;
      setPets(pets.filter(p => p.id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-12">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Shelter Dashboard</h1>
          <p className="text-gray-500 mt-1">Manage your pet listings and adoption status</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-orange-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-orange-700 transition-all active:scale-95 shadow-lg shadow-orange-600/20"
        >
          Add New Pet
        </button>
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-2xl rounded-[40px] p-10 shadow-2xl"
          >
            <h2 className="text-3xl font-black text-gray-900 mb-8">Add New Pet</h2>
            <form onSubmit={handleAddPet} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <input 
                type="text" placeholder="Pet Name" required
                className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all"
                value={newPet.name} onChange={(e) => setNewPet({ ...newPet, name: e.target.value })}
              />
              <select 
                className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all"
                value={newPet.species} onChange={(e) => setNewPet({ ...newPet, species: e.target.value as any })}
              >
                <option value="Dog">Dog</option>
                <option value="Cat">Cat</option>
                <option value="Other">Other</option>
              </select>
              <input 
                type="text" placeholder="Breed" required
                className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all"
                value={newPet.breed} onChange={(e) => setNewPet({ ...newPet, breed: e.target.value })}
              />
              <input 
                type="text" placeholder="Age (e.g. 2 years, 3 months)" required
                className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all"
                value={newPet.age} onChange={(e) => setNewPet({ ...newPet, age: e.target.value })}
              />
              <input 
                type="url" placeholder="Image URL (Unsplash/Picsum recommended)" required
                className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all md:col-span-2"
                value={newPet.image_url} onChange={(e) => setNewPet({ ...newPet, image_url: e.target.value })}
              />
              <textarea 
                placeholder="Description" required rows={4}
                className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all md:col-span-2"
                value={newPet.description} onChange={(e) => setNewPet({ ...newPet, description: e.target.value })}
              />
              <div className="flex gap-4 md:col-span-2 pt-4">
                <button 
                  type="submit"
                  className="flex-1 bg-orange-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-orange-700 transition-all active:scale-[0.98]"
                >
                  Save Listing
                </button>
                <button 
                  type="button" onClick={() => setIsAdding(false)}
                  className="flex-1 bg-gray-100 text-gray-600 py-4 rounded-2xl font-bold text-lg hover:bg-gray-200 transition-all active:scale-[0.98]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-24">Loading your pets...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {pets.map((pet) => (
            <div key={pet.id} className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500">
              <div className="relative aspect-video">
                <img 
                  src={pet.image_url || `https://picsum.photos/seed/${pet.id}/800/600`} 
                  alt={pet.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-4 right-4">
                  <span className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                    pet.status === 'Available' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {pet.status}
                  </span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-1">{pet.name}</h3>
                <p className="text-gray-500 text-sm mb-6">{pet.breed} • {pet.age}</p>
                <div className="flex gap-3">
                  <button 
                    onClick={() => toggleStatus(pet)}
                    className="flex-1 bg-gray-50 text-gray-900 py-3 rounded-xl text-sm font-bold hover:bg-gray-100 transition-all active:scale-95"
                  >
                    Mark as {pet.status === 'Available' ? 'Adopted' : 'Available'}
                  </button>
                  <button 
                    onClick={() => deletePet(pet.id)}
                    className="px-4 bg-red-50 text-red-600 py-3 rounded-xl text-sm font-bold hover:bg-red-100 transition-all active:scale-95"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
          {pets.length === 0 && (
            <div className="col-span-full text-center py-24 bg-gray-50 rounded-[40px] border-2 border-dashed border-gray-200">
              <h3 className="text-xl font-bold text-gray-400">No pets listed yet</h3>
              <p className="text-gray-400 mt-2">Start by adding your first pet listing!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#FAFAFA] font-sans text-gray-900">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/pet/:id" element={<PetDetailsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
          </Routes>
        </main>
        <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-gray-100 text-center text-gray-400 text-sm font-medium">
          © 2026 PawAdopt • Built with Google AI Studio & Supabase
        </footer>
      </div>
    </Router>
  );
}
