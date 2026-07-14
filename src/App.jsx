import React, { useState, useEffect } from 'react';
import { 
  User, 
  Brain, 
  BookOpen, 
  Grid, 
  Calendar, 
  MessageSquare, 
  Save, 
  Trash2, 
  Check, 
  AlertCircle,
  ExternalLink,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_URL = 'https://uday-bot-backend.vercel.app';

function App() {
  const [activeTab, setActiveTab] = useState('profile');
  const [saveStatus, setSaveStatus] = useState('');
  const [loading, setLoading] = useState(true);

  // Retrieve persistent sessionId (for reset triggers)
  const [sessionId] = useState(() => {
    let id = localStorage.getItem('uday_session_id');
    if (!id) {
      id = 'session-' + Math.random().toString(36).substring(2, 11);
      localStorage.setItem('uday_session_id', id);
    }
    return id;
  });

  // Local Form Data for all 20 sections of configurations
  const [formData, setFormData] = useState({
    profile: { fullName: '', artistName: '', biography: '', mission: '', vision: '', values: '', languages: '', location: '', occupation: '', experience: '', achievements: '', awards: '' },
    personality: { friendly: true, humble: true, polite: true, respectful: true, patient: true, funny: false, professional: true, emotional: false, motivational: true, confident: true, humorLevel: 2, energyLevel: 5, emojiUsage: 'Low', responseLength: 'Short' },
    speakingStyle: { greetingStyle: '', closingStyle: '' },
    writingSamples: '',
    conversations: [],
    faqs: [],
    knowledgeBase: '',
    artworkDatabase: [],
    stories: { firstPainting: '', biggestFailure: '', bestMemory: '', mostEmotionalArtwork: '', howIBecameArtist: '', lessonsLearned: '' },
    communityRules: [],
    toneExamples: [],
    opinions: { ai: '', modernArt: '', digitalArt: '', oilPainting: '', sketching: '', education: '', creativity: '', business: '', socialMedia: '', nft: '', traditionalArt: '' },
    eventDetails: [],
    products: [],
    contactInformation: { email: '', website: '', instagram: '', facebook: '', youtube: '', discord: '', telegram: '' },
    responseRules: { maxWords: 50, minWords: 10, useEmojis: true, askFollowUp: false, canJoke: false, sayIDontKnow: true, recommendProducts: false, discussPrices: false },
    doAndDont: { do: [], dont: [] },
    sampleResponses: [],
    memoryPreferences: { favoriteBrush: '', favoriteColors: '', favoriteArtists: '', favoriteQuotes: '', favoritePaintingStyle: '', favoriteMusic: '', favoriteBooks: '' },
    systemPrompt: ''
  });

  // Load character settings from database on startup
  useEffect(() => {
    const fetchCharacter = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${API_URL}/api/admin/character`);
        if (response.ok) {
          const data = await response.json();
          if (data) {
            setFormData(prev => ({
              ...prev,
              ...data,
              profile: { ...prev.profile, ...data.profile },
              personality: { ...prev.personality, ...data.personality },
              speakingStyle: { ...prev.speakingStyle, ...data.speakingStyle },
              stories: { ...prev.stories, ...data.stories },
              opinions: { ...prev.opinions, ...data.opinions },
              contactInformation: { ...prev.contactInformation, ...data.contactInformation },
              responseRules: { ...prev.responseRules, ...data.responseRules },
              doAndDont: { ...prev.doAndDont, ...data.doAndDont },
              memoryPreferences: { ...prev.memoryPreferences, ...data.memoryPreferences }
            }));
          }
        }
      } catch (err) {
        console.warn("Failed to load character settings:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCharacter();
  }, []);

  const handleNestedChange = (section, field, val) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: val
      }
    }));
  };

  const handleArrayChange = (field, index, key, val) => {
    setFormData(prev => {
      const copy = [...prev[field]];
      copy[index] = { ...copy[index], [key]: val };
      return { ...prev, [field]: copy };
    });
  };

  const handlePushItem = (field, defaultObj) => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], defaultObj]
    }));
  };

  const handleRemoveItem = (field, index) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, idx) => idx !== index)
    }));
  };

  // Save Settings to MongoDB
  const handleSaveSettings = async () => {
    setSaveStatus('Saving changes...');
    try {
      const response = await fetch(`${API_URL}/api/admin/character`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        setSaveStatus('Settings updated successfully in MongoDB!');
        setTimeout(() => setSaveStatus(''), 3500);
      } else {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update configurations.');
      }
    } catch (err) {
      setSaveStatus(`Error: ${err.message}`);
    }
  };

  // Clear Chat history in MongoDB
  const handleClearHistory = async () => {
    if (!window.confirm("Are you sure you want to clear your conversation history? This will reset the AI's short-term memory.")) return;
    try {
      const response = await fetch(`${API_URL}/api/admin/chat/clear`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId })
      });
      if (response.ok) {
        alert("Conversation memory reset successfully!");
      }
    } catch (err) {
      alert("Error resetting memory: " + err.message);
    }
  };

  // Sidebar navigation options
  const navItems = [
    { id: 'profile', name: '1. Personal Profile', icon: User },
    { id: 'personality', name: '2. Personality & Voice', icon: Brain },
    { id: 'knowledge', name: '3. Knowledge & FAQs', icon: BookOpen },
    { id: 'artworks', name: '4. Artworks & Shop', icon: Grid },
    { id: 'events', name: '5. Events & Schedules', icon: Calendar },
    { id: 'toneRules', name: '6. Response Rules & Tone', icon: MessageSquare }
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#0b0f19] text-[#f3f4f6]">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-sm text-white/50 tracking-wider">Syncing database parameters...</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#0b0f19] text-[#f3f4f6] flex flex-col justify-between">
      {/* Background Glowing Overlays */}
      <div className="bg-glow bg-glow-1"></div>
      <div className="bg-glow bg-glow-2"></div>

      {/* Main desktop layout */}
      <div className="flex-1 flex flex-col md:flex-row">
        
        {/* Left Control Center Sidebar */}
        <aside className="w-full md:w-64 shrink-0 bg-slate-950/40 border-b md:border-b-0 md:border-r border-white/5 p-5 flex flex-col justify-between z-10 backdrop-blur-md">
          <div className="space-y-6">
            
            {/* Control Panel Logo */}
            <div className="flex items-center gap-3 pb-4 border-b border-white/5">
              <div className="w-8 h-8 rounded-lg overflow-hidden border border-white/10 bg-white/5 flex items-center justify-center text-sm font-bold text-red-500">
                🎨
              </div>
              <div>
                <h1 className="text-sm font-extrabold uppercase tracking-wider" style={{ fontFamily: "'League Spartan', sans-serif" }}>
                  <span>uday (</span>
                  <span className="text-red-500">ART</span>
                  <span>ARTIST)</span>
                </h1>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                  <span className="text-[9px] font-bold text-blue-400 tracking-wider uppercase">Control Room</span>
                </div>
              </div>
            </div>

            {/* Sidebar Navigation */}
            <nav className="space-y-1">
              {navItems.map(item => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                      activeTab === item.id
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10'
                        : 'text-white/40 hover:text-white/80 hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {item.name}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Quick link actions */}
          <div className="pt-6 border-t border-white/5 mt-6 space-y-2">
            <a 
              href="http://localhost:3000" 
              target="_blank" 
              rel="noreferrer" 
              className="flex items-center justify-between w-full px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-[11px] font-semibold text-white/70 hover:text-white transition-all"
            >
              <span>Go to Chat Client</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button 
              onClick={handleClearHistory}
              className="w-full text-left px-3 py-2 border border-white/5 hover:bg-red-500/15 hover:text-red-400 text-white/40 rounded-xl text-[11px] font-semibold transition-all"
            >
              Reset Chat Memory
            </button>
          </div>
        </aside>

        {/* Workspace panel */}
        <main className="flex-grow p-6 md:p-8 z-10 overflow-y-auto max-h-screen">
          <div className="max-w-4xl mx-auto space-y-6">
            
            {/* Header branding */}
            <div className="flex items-center justify-between pb-4 border-b border-white/5">
              <div>
                <h2 className="text-xl font-extrabold uppercase tracking-tight text-white">Digital Twin Settings</h2>
                <p className="text-xs text-white/50">Modify parameters loaded dynamically by the chatbot client</p>
              </div>

              <button 
                onClick={handleSaveSettings}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 active:scale-95 text-xs font-bold text-white rounded-xl shadow-md transition-all shrink-0"
              >
                <Save className="w-4 h-4" />
                Save Configurations
              </button>
            </div>

            {/* Form workspace panels */}
            <div className="space-y-6">

              {/* TAB 1: Profile & Contact */}
              {activeTab === 'profile' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Personal profile details */}
                  <div className="md:col-span-2 space-y-4 bg-slate-900/40 border border-white/5 rounded-2xl p-5 backdrop-blur-md">
                    <h3 className="text-xs font-bold text-white/40 tracking-wider uppercase border-b border-white/5 pb-2">1. Personal Profile</h3>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-bold text-white/60 uppercase">Full Name</label>
                        <input 
                          type="text" 
                          value={formData.profile.fullName} 
                          onChange={(e) => handleNestedChange('profile', 'fullName', e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:border-blue-500 outline-none mt-1.5 transition-all"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-white/60 uppercase">Artist Name</label>
                        <input 
                          type="text" 
                          value={formData.profile.artistName} 
                          onChange={(e) => handleNestedChange('profile', 'artistName', e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:border-blue-500 outline-none mt-1.5 transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-bold text-white/60 uppercase">Occupation</label>
                        <input 
                          type="text" 
                          value={formData.profile.occupation} 
                          onChange={(e) => handleNestedChange('profile', 'occupation', e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:border-blue-500 outline-none mt-1.5 transition-all"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-white/60 uppercase">Experience (Years)</label>
                        <input 
                          type="text" 
                          value={formData.profile.experience} 
                          onChange={(e) => handleNestedChange('profile', 'experience', e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:border-blue-500 outline-none mt-1.5 transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-bold text-white/60 uppercase">Nationality</label>
                        <input 
                          type="text" 
                          value={formData.profile.nationality} 
                          onChange={(e) => handleNestedChange('profile', 'nationality', e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:border-blue-500 outline-none mt-1.5 transition-all"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-white/60 uppercase">Languages</label>
                        <input 
                          type="text" 
                          value={formData.profile.languages} 
                          onChange={(e) => handleNestedChange('profile', 'languages', e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:border-blue-500 outline-none mt-1.5 transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-white/60 uppercase">Biography</label>
                      <textarea 
                        value={formData.profile.biography} 
                        onChange={(e) => handleNestedChange('profile', 'biography', e.target.value)}
                        className="w-full h-24 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:border-blue-500 outline-none resize-none mt-1.5 transition-all"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-bold text-white/60 uppercase">Mission</label>
                        <textarea 
                          value={formData.profile.mission} 
                          onChange={(e) => handleNestedChange('profile', 'mission', e.target.value)}
                          className="w-full h-20 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:border-blue-500 outline-none resize-none mt-1.5 transition-all"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-white/60 uppercase">Vision</label>
                        <textarea 
                          value={formData.profile.vision} 
                          onChange={(e) => handleNestedChange('profile', 'vision', e.target.value)}
                          className="w-full h-20 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:border-blue-500 outline-none resize-none mt-1.5 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Sidebar Contact details & Memory */}
                  <div className="space-y-6">
                    <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 backdrop-blur-md space-y-4">
                      <h3 className="text-xs font-bold text-white/40 tracking-wider uppercase border-b border-white/5 pb-2">15. Contact Details</h3>
                      
                      <div>
                        <label className="text-[10px] font-bold text-white/60 uppercase">Email</label>
                        <input 
                          type="text" 
                          value={formData.contactInformation.email} 
                          onChange={(e) => handleNestedChange('contactInformation', 'email', e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:border-blue-500 outline-none mt-1.5"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-white/60 uppercase">Website</label>
                        <input 
                          type="text" 
                          value={formData.contactInformation.website} 
                          onChange={(e) => handleNestedChange('contactInformation', 'website', e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:border-blue-500 outline-none mt-1.5"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-white/60 uppercase">Instagram</label>
                        <input 
                          type="text" 
                          value={formData.contactInformation.instagram} 
                          onChange={(e) => handleNestedChange('contactInformation', 'instagram', e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:border-blue-500 outline-none mt-1.5"
                        />
                      </div>
                    </div>

                    <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 backdrop-blur-md space-y-4">
                      <h3 className="text-xs font-bold text-white/40 tracking-wider uppercase border-b border-white/5 pb-2">19. Memory Preferences</h3>
                      
                      <div>
                        <label className="text-[10px] font-bold text-white/60 uppercase">Favorite Brush</label>
                        <input 
                          type="text" 
                          value={formData.memoryPreferences.favoriteBrush} 
                          onChange={(e) => handleNestedChange('memoryPreferences', 'favoriteBrush', e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:border-blue-500 outline-none mt-1.5"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-white/60 uppercase">Favorite Colors</label>
                        <input 
                          type="text" 
                          value={formData.memoryPreferences.favoriteColors} 
                          onChange={(e) => handleNestedChange('memoryPreferences', 'favoriteColors', e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:border-blue-500 outline-none mt-1.5"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-white/60 uppercase">Favorite Artist</label>
                        <input 
                          type="text" 
                          value={formData.memoryPreferences.favoriteArtists} 
                          onChange={(e) => handleNestedChange('memoryPreferences', 'favoriteArtists', e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:border-blue-500 outline-none mt-1.5"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: Personality & Voice Style */}
              {activeTab === 'personality' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Traits & parameters */}
                  <div className="md:col-span-2 space-y-5 bg-slate-900/40 border border-white/5 rounded-2xl p-5 backdrop-blur-md">
                    <h3 className="text-xs font-bold text-white/40 tracking-wider uppercase border-b border-white/5 pb-2">2. Personality Traits</h3>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {['friendly', 'humble', 'polite', 'respectful', 'patient', 'funny', 'professional', 'emotional', 'motivational', 'confident'].map(trait => (
                        <label key={trait} className="flex items-center gap-3.5 cursor-pointer bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl px-4 py-2.5 select-none transition-all">
                          <input 
                            type="checkbox" 
                            checked={formData.personality[trait]} 
                            onChange={(e) => handleNestedChange('personality', trait, e.target.checked)}
                            className="w-4 h-4 accent-blue-500 rounded cursor-pointer"
                          />
                          <span className="text-xs text-white/80 capitalize font-medium">{trait}</span>
                        </label>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-3 border-t border-white/5">
                      <div>
                        <label className="text-[10px] font-bold text-white/60 uppercase">Humor Level (1-10)</label>
                        <div className="flex items-center gap-3">
                          <input 
                            type="range" min="1" max="10" 
                            value={formData.personality.humorLevel} 
                            onChange={(e) => handleNestedChange('personality', 'humorLevel', parseInt(e.target.value))}
                            className="flex-1 accent-blue-500 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer mt-2"
                          />
                          <span className="text-xs font-bold text-blue-500 shrink-0">{formData.personality.humorLevel}/10</span>
                        </div>
                      </div>
                      
                      <div>
                        <label className="text-[10px] font-bold text-white/60 uppercase">Energy Level (1-10)</label>
                        <div className="flex items-center gap-3">
                          <input 
                            type="range" min="1" max="10" 
                            value={formData.personality.energyLevel} 
                            onChange={(e) => handleNestedChange('personality', 'energyLevel', parseInt(e.target.value))}
                            className="flex-1 accent-blue-500 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer mt-2"
                          />
                          <span className="text-xs font-bold text-blue-500 shrink-0">{formData.personality.energyLevel}/10</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-bold text-white/60 uppercase">Emoji Usage</label>
                        <select 
                          value={formData.personality.emojiUsage} 
                          onChange={(e) => handleNestedChange('personality', 'emojiUsage', e.target.value)}
                          className="w-full bg-slate-800 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:border-blue-500 outline-none mt-1.5 transition-all"
                        >
                          <option>None</option>
                          <option>Low</option>
                          <option>Medium</option>
                          <option>High</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-white/60 uppercase">Response Length</label>
                        <select 
                          value={formData.personality.responseLength} 
                          onChange={(e) => handleNestedChange('personality', 'responseLength', e.target.value)}
                          className="w-full bg-slate-800 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:border-blue-500 outline-none mt-1.5 transition-all"
                        >
                          <option>Short</option>
                          <option>Medium</option>
                          <option>Long</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* System Prompt Instructions & style */}
                  <div className="space-y-6">
                    <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 backdrop-blur-md space-y-4">
                      <h3 className="text-xs font-bold text-white/40 tracking-wider uppercase border-b border-white/5 pb-2">3. Voice & Speaking Style</h3>
                      
                      <div>
                        <label className="text-[10px] font-bold text-white/60 uppercase">Greeting Style</label>
                        <input 
                          type="text" 
                          placeholder="Hey buddy!"
                          value={formData.speakingStyle.greetingStyle} 
                          onChange={(e) => handleNestedChange('speakingStyle', 'greetingStyle', e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:border-blue-500 outline-none mt-1.5"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-white/60 uppercase">Closing Style</label>
                        <input 
                          type="text" 
                          placeholder="Happy Creating"
                          value={formData.speakingStyle.closingStyle} 
                          onChange={(e) => handleNestedChange('speakingStyle', 'closingStyle', e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:border-blue-500 outline-none mt-1.5"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Full Master System Prompt override */}
                  <div className="md:col-span-3 bg-slate-900/40 border border-white/5 rounded-2xl p-5 backdrop-blur-md space-y-3.5">
                    <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                      <h3 className="text-xs font-bold text-white/40 tracking-wider uppercase">20. Master System Prompt Override (Most Important)</h3>
                      <div className="group relative">
                        <Info className="w-3.5 h-3.5 text-white/40 cursor-help" />
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-slate-950 border border-white/10 p-3 rounded-lg text-[10px] text-white/70 hidden group-hover:block z-20 shadow-2xl">
                          This overrides and appends custom instructions directly to the LLM system parameters on every voice response call.
                        </div>
                      </div>
                    </div>
                    <textarea 
                      value={formData.systemPrompt} 
                      onChange={(e) => handleNestedChange('', 'systemPrompt', e.target.value)}
                      placeholder="You are the official AI assistant of..."
                      className="w-full h-44 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-blue-500 outline-none font-mono transition-all"
                    />
                  </div>

                </div>
              )}

              {/* TAB 3: Knowledge Base & FAQs */}
              {activeTab === 'knowledge' && (
                <div className="space-y-6">
                  
                  {/* Knowledge context */}
                  <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 backdrop-blur-md space-y-3.5">
                    <h3 className="text-xs font-bold text-white/40 tracking-wider uppercase border-b border-white/5 pb-2">7. Knowledge Base Material</h3>
                    <textarea 
                      value={formData.knowledgeBase} 
                      onChange={(e) => handleNestedChange('', 'knowledgeBase', e.target.value)}
                      placeholder="Upload text details of workshop material, certificates, books, and interviews here to teach the bot context..."
                      className="w-full h-44 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-blue-500 outline-none resize-none transition-all"
                    />
                  </div>

                  {/* FAQS manager */}
                  <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 backdrop-blur-md space-y-4">
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                      <h3 className="text-xs font-bold text-white/40 tracking-wider uppercase">6. Frequently Asked Questions</h3>
                      <button 
                        onClick={() => handlePushItem('faqs', { question: '', answer: '' })}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white rounded-lg transition-all"
                      >
                        + Add FAQ
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {formData.faqs.map((faq, index) => (
                        <div key={index} className="p-4 border border-white/5 rounded-2xl bg-white/5 relative group transition-all">
                          <button 
                            onClick={() => handleRemoveItem('faqs', index)}
                            className="absolute top-4 right-4 text-red-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <div className="space-y-3 pr-6">
                            <div>
                              <label className="text-[9px] font-bold text-white/40 uppercase">Question</label>
                              <input 
                                type="text" 
                                placeholder="e.g. Which brush do you use?"
                                value={faq.question}
                                onChange={(e) => handleArrayChange('faqs', index, 'question', e.target.value)}
                                className="w-full bg-white/5 border border-white/5 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-blue-500 mt-1"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] font-bold text-white/40 uppercase">Ideal Answer</label>
                              <textarea 
                                placeholder="Answer details..."
                                value={faq.answer}
                                onChange={(e) => handleArrayChange('faqs', index, 'answer', e.target.value)}
                                className="w-full h-16 bg-white/5 border border-white/5 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-blue-500 mt-1 resize-none"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: Artwork Database & Shop Products */}
              {activeTab === 'artworks' && (
                <div className="space-y-6">
                  
                  {/* Artwork database manager */}
                  <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 backdrop-blur-md space-y-4">
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                      <h3 className="text-xs font-bold text-white/40 tracking-wider uppercase">8. Artwork Database</h3>
                      <button 
                        onClick={() => handlePushItem('artworkDatabase', { title: '', description: '', year: '', medium: '', story: '', category: '' })}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white rounded-lg transition-all"
                      >
                        + Add Artwork
                      </button>
                    </div>

                    <div className="space-y-3">
                      {formData.artworkDatabase.map((art, index) => (
                        <div key={index} className="p-4 border border-white/5 rounded-2xl bg-white/5 relative group transition-all">
                          <button 
                            onClick={() => handleRemoveItem('artworkDatabase', index)}
                            className="absolute top-4 right-4 text-red-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pr-6 mb-3">
                            <div className="sm:col-span-2">
                              <label className="text-[9px] font-bold text-white/40 uppercase">Title</label>
                              <input 
                                type="text" placeholder="Artwork title" value={art.title}
                                onChange={(e) => handleArrayChange('artworkDatabase', index, 'title', e.target.value)}
                                className="w-full bg-white/5 border border-white/5 rounded-lg px-2.5 py-1 text-xs text-white mt-1 outline-none focus:border-blue-500"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] font-bold text-white/40 uppercase">Year</label>
                              <input 
                                type="text" placeholder="2026" value={art.year}
                                onChange={(e) => handleArrayChange('artworkDatabase', index, 'year', e.target.value)}
                                className="w-full bg-white/5 border border-white/5 rounded-lg px-2.5 py-1 text-xs text-white mt-1 outline-none focus:border-blue-500"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] font-bold text-white/40 uppercase">Category</label>
                              <input 
                                type="text" placeholder="Painting / Canvas" value={art.category}
                                onChange={(e) => handleArrayChange('artworkDatabase', index, 'category', e.target.value)}
                                className="w-full bg-white/5 border border-white/5 rounded-lg px-2.5 py-1 text-xs text-white mt-1 outline-none focus:border-blue-500"
                              />
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-6 mb-3">
                            <div>
                              <label className="text-[9px] font-bold text-white/40 uppercase">Medium</label>
                              <input 
                                type="text" placeholder="Oil on canvas / acrylic" value={art.medium}
                                onChange={(e) => handleArrayChange('artworkDatabase', index, 'medium', e.target.value)}
                                className="w-full bg-white/5 border border-white/5 rounded-lg px-2.5 py-1 text-xs text-white mt-1 outline-none"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] font-bold text-white/40 uppercase">Technique</label>
                              <input 
                                type="text" placeholder="Palette knife / impasto" value={art.technique}
                                onChange={(e) => handleArrayChange('artworkDatabase', index, 'technique', e.target.value)}
                                className="w-full bg-white/5 border border-white/5 rounded-lg px-2.5 py-1 text-xs text-white mt-1 outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="text-[9px] font-bold text-white/40 uppercase font-medium">Artwork Meaning & Story</label>
                            <textarea 
                              placeholder="Describe the story and composition of this painting..."
                              value={art.description}
                              onChange={(e) => handleArrayChange('artworkDatabase', index, 'description', e.target.value)}
                              className="w-full h-16 bg-white/5 border border-white/5 rounded-lg px-2.5 py-1 text-xs text-white mt-1 outline-none focus:border-blue-500 resize-none"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Products manager */}
                  <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 backdrop-blur-md space-y-4">
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                      <h3 className="text-xs font-bold text-white/40 tracking-wider uppercase">14. Products & Painting Shop Catalog</h3>
                      <button 
                        onClick={() => handlePushItem('products', { name: '', price: '', availability: '', printAvailable: false, originalAvailable: false })}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white rounded-lg transition-all"
                      >
                        + Add Product
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {formData.products.map((prod, index) => (
                        <div key={index} className="p-4 border border-white/5 rounded-2xl bg-white/5 relative group space-y-2.5 transition-all">
                          <button 
                            onClick={() => handleRemoveItem('products', index)}
                            className="absolute top-4 right-4 text-red-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          
                          <div className="grid grid-cols-2 gap-2 pr-6">
                            <div>
                              <label className="text-[9px] font-bold text-white/40 uppercase">Product Name</label>
                              <input 
                                type="text" placeholder="Painting title" value={prod.name}
                                onChange={(e) => handleArrayChange('products', index, 'name', e.target.value)}
                                className="w-full bg-white/5 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-white mt-1 outline-none"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] font-bold text-white/40 uppercase">Price</label>
                              <input 
                                type="text" placeholder="$500 / Free" value={prod.price}
                                onChange={(e) => handleArrayChange('products', index, 'price', e.target.value)}
                                className="w-full bg-white/5 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-white mt-1 outline-none"
                              />
                            </div>
                          </div>

                          <div className="flex items-center gap-6 text-xs text-white/70 pt-1">
                            <label className="flex items-center gap-2 cursor-pointer select-none">
                              <input 
                                type="checkbox" checked={prod.originalAvailable}
                                onChange={(e) => handleArrayChange('products', index, 'originalAvailable', e.target.checked)}
                                className="w-3.5 h-3.5 accent-blue-500"
                              />
                              Original Painting Available
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer select-none">
                              <input 
                                type="checkbox" checked={prod.printAvailable}
                                onChange={(e) => handleArrayChange('products', index, 'printAvailable', e.target.checked)}
                                className="w-3.5 h-3.5 accent-blue-500"
                              />
                              Prints Available
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: Upcoming Event Details */}
              {activeTab === 'events' && (
                <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 backdrop-blur-md space-y-4">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <h3 className="text-xs font-bold text-white/40 tracking-wider uppercase">13. Event Schedules & Announcements</h3>
                    <button 
                      onClick={() => handlePushItem('eventDetails', { title: '', date: '', type: 'Workshop', description: '', link: '' })}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white rounded-lg transition-all"
                    >
                      + Add Event
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {formData.eventDetails.map((ev, index) => (
                      <div key={index} className="p-4 border border-white/5 rounded-2xl bg-white/5 relative group space-y-3 transition-all">
                        <button 
                          onClick={() => handleRemoveItem('eventDetails', index)}
                          className="absolute top-4 right-4 text-red-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        
                        <div className="grid grid-cols-2 gap-2 pr-6">
                          <div>
                            <label className="text-[9px] font-bold text-white/40 uppercase">Event Title</label>
                            <input 
                              type="text" placeholder="Sketching workshop" value={ev.title}
                              onChange={(e) => handleArrayChange('eventDetails', index, 'title', e.target.value)}
                              className="w-full bg-white/5 border border-white/5 rounded-lg px-2.5 py-1 text-xs text-white mt-1 outline-none focus:border-blue-500"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] font-bold text-white/40 uppercase">Schedule Time</label>
                            <input 
                              type="text" placeholder="2026-07-15 10:00 AM" value={ev.date}
                              onChange={(e) => handleArrayChange('eventDetails', index, 'date', e.target.value)}
                              className="w-full bg-white/5 border border-white/5 rounded-lg px-2.5 py-1 text-xs text-white mt-1 outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pr-6">
                          <div>
                            <label className="text-[9px] font-bold text-white/40 uppercase">Event Type</label>
                            <select
                              value={ev.type}
                              onChange={(e) => handleArrayChange('eventDetails', index, 'type', e.target.value)}
                              className="w-full bg-slate-800 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-white mt-1 outline-none focus:border-blue-500"
                            >
                              <option>Workshop</option>
                              <option>Live Session</option>
                              <option>Hackathon</option>
                              <option>Competition</option>
                              <option>Exhibition</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-[9px] font-bold text-white/40 uppercase">Registration Link</label>
                            <input 
                              type="text" placeholder="Registration url" value={ev.link}
                              onChange={(e) => handleArrayChange('eventDetails', index, 'link', e.target.value)}
                              className="w-full bg-white/5 border border-white/5 rounded-lg px-2.5 py-1 text-xs text-white mt-1 outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[9px] font-bold text-white/40 uppercase">Announcements Description</label>
                          <textarea 
                            placeholder="Description of the event..."
                            value={ev.description}
                            onChange={(e) => handleArrayChange('eventDetails', index, 'description', e.target.value)}
                            className="w-full h-16 bg-white/5 border border-white/5 rounded-lg px-2.5 py-1 text-xs text-white mt-1 outline-none focus:border-blue-500 resize-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 6: Response Rules & Tone Examples */}
              {activeTab === 'toneRules' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Response Limits */}
                  <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 backdrop-blur-md space-y-4">
                    <h3 className="text-xs font-bold text-white/40 tracking-wider uppercase border-b border-white/5 pb-2">16. Response Rules</h3>
                    
                    <div>
                      <label className="text-[10px] font-bold text-white/60 uppercase">Max Word Limit</label>
                      <input 
                        type="number" 
                        value={formData.responseRules.maxWords} 
                        onChange={(e) => handleNestedChange('responseRules', 'maxWords', parseInt(e.target.value))}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:border-blue-500 outline-none mt-1.5"
                      />
                    </div>
                    
                    <div className="space-y-2 pt-2 text-xs text-white/80">
                      <label className="flex items-center gap-2.5 cursor-pointer select-none">
                        <input 
                          type="checkbox" 
                          checked={formData.responseRules.sayIDontKnow} 
                          onChange={(e) => handleNestedChange('responseRules', 'sayIDontKnow', e.target.checked)}
                          className="w-3.5 h-3.5 accent-blue-500"
                        />
                        Can say "I don't know"
                      </label>
                      
                      <label className="flex items-center gap-2.5 cursor-pointer select-none">
                        <input 
                          type="checkbox" 
                          checked={formData.responseRules.recommendProducts} 
                          onChange={(e) => handleNestedChange('responseRules', 'recommendProducts', e.target.checked)}
                          className="w-3.5 h-3.5 accent-blue-500"
                        />
                        Can Recommend Products
                      </label>

                      <label className="flex items-center gap-2.5 cursor-pointer select-none">
                        <input 
                          type="checkbox" 
                          checked={formData.responseRules.discussPrices} 
                          onChange={(e) => handleNestedChange('responseRules', 'discussPrices', e.target.checked)}
                          className="w-3.5 h-3.5 accent-blue-500"
                        />
                        Can Discuss Prices
                      </label>
                    </div>
                  </div>

                  {/* Tone Q&A Examples */}
                  <div className="md:col-span-2 bg-slate-900/40 border border-white/5 rounded-2xl p-5 backdrop-blur-md space-y-4">
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                      <h3 className="text-xs font-bold text-white/40 tracking-wider uppercase">11. Tone & Q&A Examples</h3>
                      <button 
                        onClick={() => handlePushItem('toneExamples', { question: '', reply: '' })}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white rounded-lg transition-all"
                      >
                        + Add Example
                      </button>
                    </div>

                    <div className="space-y-3">
                      {formData.toneExamples.map((ex, index) => (
                        <div key={index} className="p-4 border border-white/5 rounded-2xl bg-white/5 relative group transition-all">
                          <button 
                            onClick={() => handleRemoveItem('toneExamples', index)}
                            className="absolute top-4 right-4 text-red-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          
                          <div className="space-y-3 pr-6">
                            <div>
                              <label className="text-[9px] font-bold text-white/40 uppercase">User Question Example</label>
                              <input 
                                type="text" placeholder="I'm a beginner..." value={ex.question}
                                onChange={(e) => handleArrayChange('toneExamples', index, 'question', e.target.value)}
                                className="w-full bg-white/5 border border-white/5 rounded-lg px-2.5 py-1 text-xs text-white mt-1 outline-none focus:border-blue-500"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] font-bold text-white/40 uppercase">Ideal AI Response</label>
                              <textarea 
                                placeholder="Everyone starts as a beginner..." value={ex.reply}
                                onChange={(e) => handleArrayChange('toneExamples', index, 'reply', e.target.value)}
                                className="w-full h-16 bg-white/5 border border-white/5 rounded-lg px-2.5 py-1 text-xs text-white mt-1 outline-none focus:border-blue-500 resize-none"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        </main>
      </div>

      {/* Floating Save Banner Notification */}
      <AnimatePresence>
        {saveStatus && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl bg-slate-900 border border-white/10 shadow-2xl text-xs font-bold text-white"
          >
            {saveStatus.includes('Error') ? (
              <AlertCircle className="w-5 h-5 text-red-500" />
            ) : (
              <Check className="w-5 h-5 text-emerald-500" />
            )}
            <span>{saveStatus}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer copyright */}
      <footer className="w-full border-t border-white/5 py-4 text-center text-[10px] text-white/20 select-none z-10 shrink-0">
        &copy; 2026 uday (ARTARTIST) Control Panel. Syncs dynamically with primary MongoDB cluster.
      </footer>
    </div>
  );
}

export default App;
