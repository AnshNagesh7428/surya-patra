import React, { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import {
  Activity,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Edit3,
  FileText,
  Grid,
  Heart,
  History,
  Layers,
  Moon,
  Orbit,
  Plus,
  Radio,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import {
  AppPreferences,
  BirthProfile,
  ChartStyle,
  CosmosNode,
  CosmosNodeCategory,
  NavSection,
  ReportConfig,
} from './types/vedic';
import { calculateVedicChart } from './engine/vedicEngine';
import { buildCosmosGraph } from './engine/cosmosGraph';
import { getPlanetClassicalReading } from './engine/interpretations';
import {
  loadActiveProfileId,
  loadPreferences,
  loadProfiles,
  saveActiveProfileId,
  savePreferences,
  saveProfiles,
} from './services/storage';
import {
  auth,
  deleteCloudKundali,
  saveCloudPreferences,
  signInWithGoogle,
  signOutUser,
  subscribeUserKundalis,
  testConnection,
  upsertCloudKundali,
} from './services/firebase';
import { CosmosCanvas } from './components/CosmosCanvas';
import { BirthDetailsDrawer } from './components/BirthDetailsDrawer';
import { A4ReportDocument, ReportsSection } from './components/PrintableA4Report';
import { WebsiteLanding } from './components/WebsiteLanding';
import {
  AshtakavargaSection,
  MatchingSection,
  TransitsSection,
} from './components/AdvancedSections';
import {
  BhavaSection,
  DashaSection,
  OverviewSection,
  PanchangSection,
  PlanetsSection,
  SettingsSection,
  VargasSection,
  YogasSection,
} from './components/SectionViews';

const NAV_ITEMS: Array<{ key: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { key: 'overview', label: 'Overview', icon: Compass },
  { key: 'planets', label: 'Planets', icon: Orbit },
  { key: 'bhava', label: 'Bhava', icon: Layers },
  { key: 'panchang', label: 'Panchang', icon: Sun },
  { key: 'vargas', label: 'Vargas', icon: Grid },
  { key: 'dasha', label: 'Dasha', icon: History },
  { key: 'yogas', label: 'Yogas', icon: Sparkles },
  { key: 'ashtakavarga', label: 'Ashtakavarga', icon: Activity },
  { key: 'transits', label: 'Transits', icon: Radio },
  { key: 'matching', label: 'Matching', icon: Heart },
  { key: 'reports', label: 'Reports', icon: FileText },
  { key: 'settings', label: 'Settings', icon: Settings },
];

const CATEGORY_FILTERS: Array<{
  key: CosmosNodeCategory;
  label: string;
  colorVar: string;
}> = [
  { key: 'bhava', label: 'Bhāvas', colorVar: 'var(--node-bhava)' },
  { key: 'graha', label: 'Grahas', colorVar: 'var(--node-graha)' },
  { key: 'yoga', label: 'Yogas', colorVar: 'var(--node-yoga)' },
  { key: 'dosha', label: 'Doshas', colorVar: 'var(--node-dosha)' },
  { key: 'domain', label: 'Domains', colorVar: 'var(--node-domain)' },
  { key: 'event', label: 'Events', colorVar: 'var(--node-event)' },
];

const SECTION_TITLES: Record<NavSection, { title: string; subtitle: string }> = {
  overview: { title: 'Kundali Overview', subtitle: 'D1 Rashi chart, Lagna reading, Janma Rashi & active Dasha' },
  planets: { title: 'Planetary Positions', subtitle: 'Sidereal longitudes, Nakshatra, dignity & classical readings' },
  bhava: { title: 'Bhava Chalit & Aspects', subtitle: 'Sripati house cusps, Whole Sign occupancy & Graha Drishti' },
  panchang: { title: 'Birth Panchang', subtitle: 'Vara, Tithi, Nakshatra, Yoga, Karana & solar windows' },
  vargas: { title: 'Divisional Charts', subtitle: 'All 16 Parashari Shodashavarga charts (D1–D60)' },
  dasha: { title: 'Vimshottari Dasha', subtitle: 'Hierarchical Mahadasha, Antardasha & Pratyantardasha' },
  yogas: { title: 'Yogas & Strengths', subtitle: 'Classical Yogas, Dosha indicators & composite Graha strength' },
  ashtakavarga: { title: 'Ashtakavarga & Sade Sati', subtitle: 'Bhinna & Sarvashtakavarga (337 bindus) + Saturn transit status' },
  transits: { title: 'Live Gochar Transits', subtitle: 'Real-time planetary transits overlaid on your natal chart' },
  matching: { title: 'Kundali Matching (Gun Milan)', subtitle: '36-point Ashtakoota compatibility & Manglik cross-check' },
  reports: { title: 'Export & A4 Reports', subtitle: 'North or South Indian light-mode printable PDF report' },
  settings: { title: 'Settings & Cloud Sync', subtitle: 'Theme, chart style, Google sync, saved Kundalis & JSON backup' },
};

export default function App() {
  const [profiles, setProfiles] = useState<BirthProfile[]>(() => loadProfiles());
  const [activeProfileId, setActiveProfileId] = useState<string>(() => {
    const list = loadProfiles();
    const saved = loadActiveProfileId();
    return list.some((p) => p.id === saved) ? saved : list[0].id;
  });
  const [preferences, setPreferences] = useState<AppPreferences>(() => loadPreferences());

  // Website landing view by default; switch to 3D Studio via CTA or #studio hash
  const [viewMode, setViewMode] = useState<'website' | 'studio'>(() =>
    typeof window !== 'undefined' && window.location.hash.startsWith('#studio') ? 'studio' : 'website',
  );
  const [activeSection, setActiveSection] = useState<NavSection | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [birthDrawerOpen, setBirthDrawerOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<BirthProfile | null>(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [profileSearch, setProfileSearch] = useState('');
  const profileMenuRef = useRef<HTMLDivElement | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [resetTrigger, setResetTrigger] = useState(0);

  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  const [reportConfig, setReportConfig] = useState<ReportConfig>(() => ({
    includeOverview: true,
    includePlanets: true,
    includeBhavaChalit: true,
    includePanchang: true,
    includeVargas: true,
    selectedVargas: ['D1', 'D9', 'D10', 'D12'],
    includeDasha: true,
    includeYogas: true,
    includeAshtakavarga: true,
    chartStyle: loadPreferences().chartStyle,
    reportSubtitle: 'Personal Vedic Birth Chart & Cosmic Constellation Record',
  }));

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) || profiles[0],
    [profiles, activeProfileId],
  );

  // Offline calculation engine (memoized)
  const chart = useMemo(() => calculateVedicChart(activeProfile), [activeProfile]);
  const cosmosGraph = useMemo(() => buildCosmosGraph(chart), [chart]);

  const selectedNode = useMemo(
    () => (selectedNodeId ? cosmosGraph.nodes.find((n) => n.id === selectedNodeId) || null : null),
    [cosmosGraph, selectedNodeId],
  );

  // Sync theme attribute and browser theme-color on <html>
  useEffect(() => {
    const html = document.documentElement;
    html.dataset.theme = preferences.theme;
    if (preferences.theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', preferences.theme === 'dark' ? '#0d0c0b' : '#f5f4f1');
    }
    savePreferences(preferences);
  }, [preferences]);

  // Sync URL hash back/forward navigation between Website and Studio
  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash.startsWith('#studio')) {
        setViewMode('studio');
      } else {
        setViewMode('website');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Verify Firestore connection on mount & subscribe to Google Auth state
  useEffect(() => {
    void testConnection();
    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setSyncStatus(null);
      }
    });
    return () => unsubAuth();
  }, []);

  // Real-time cloud sync when signed in with a verified email
  useEffect(() => {
    if (!user || !user.emailVerified) return;
    const unsub = subscribeUserKundalis(
      user.uid,
      (cloudProfiles) => {
        if (cloudProfiles.length === 0) return;
        setProfiles((local) => {
          const map = new Map<string, BirthProfile>();
          cloudProfiles.forEach((cp) => map.set(cp.id, cp));
          // Keep any local-only charts created before signing in
          local.forEach((lp) => {
            if (!map.has(lp.id)) map.set(lp.id, lp);
          });
          return Array.from(map.values()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        });
        setSyncStatus(`Synced ${cloudProfiles.length} cloud chart${cloudProfiles.length === 1 ? '' : 's'}.`);
      },
      () => {
        setSyncStatus('Cloud sync paused — local offline storage active.');
      },
    );
    return () => unsub();
  }, [user]);

  const handleSignIn = async () => {
    try {
      setSyncStatus('Opening Google sign-in...');
      const signedIn = await signInWithGoogle();
      setSyncStatus(
        signedIn.emailVerified
          ? 'Signed in — cloud sync enabled.'
          : 'Please verify your Google email to enable cloud sync.',
      );
    } catch {
      setSyncStatus('Sign-in cancelled or unavailable. Local storage remains active.');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
      setSyncStatus(null);
    } catch {
      setSyncStatus('Unable to sign out right now.');
    }
  };

  const handlePushLocalToCloud = async () => {
    if (!user || !user.emailVerified) return;
    try {
      setSyncStatus('Syncing local charts to your account...');
      await Promise.all(profiles.map((p) => upsertCloudKundali(user.uid, p, false)));
      await saveCloudPreferences(user.uid, preferences);
      setSyncStatus(`Synced ${profiles.length} chart${profiles.length === 1 ? '' : 's'} to your Google account.`);
    } catch {
      setSyncStatus('Some items could not sync. Please try again.');
    }
  };

  const openStudio = (section: NavSection | null = null, focusNodeId?: string) => {
    // Mobile-first UX: default phones to the crisp 2D Overview chart (3D Cosmos remains 1 tap away)
    const isPhone = typeof window !== 'undefined' && window.innerWidth < 768;
    const resolvedSection = section === null && !focusNodeId && isPhone ? 'overview' : section;
    setActiveSection(resolvedSection);
    if (focusNodeId) setSelectedNodeId(focusNodeId);
    setViewMode('studio');
    if (window.location.hash !== '#studio') {
      window.history.pushState(null, '', '#studio');
    }
    window.scrollTo({ top: 0 });
  };

  const openWebsite = () => {
    setViewMode('website');
    setActiveSection(null);
    setSelectedNodeId(null);
    if (window.location.hash.startsWith('#studio')) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    saveProfiles(profiles);
  }, [profiles]);

  useEffect(() => {
    saveActiveProfileId(activeProfileId);
  }, [activeProfileId]);

  // Close profile switcher popover on outside click & clear search
  useEffect(() => {
    if (!profileMenuOpen) {
      setProfileSearch('');
      return;
    }
    const onPointerDown = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [profileMenuOpen]);

  // Keyboard shortcuts: Esc closes overlays, H collapses dock
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key === 'Escape') {
        if (profileMenuOpen) setProfileMenuOpen(false);
        else if (birthDrawerOpen) setBirthDrawerOpen(false);
        else if (activeSection) setActiveSection(null);
        else setSelectedNodeId(null);
      } else if (e.key.toLowerCase() === 'h' && !activeSection && !birthDrawerOpen && !profileMenuOpen) {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeSection, birthDrawerOpen, profileMenuOpen]);

  const handleUpdatePreferences = (next: AppPreferences) => {
    setPreferences(next);
    setReportConfig((rc) => ({ ...rc, chartStyle: next.chartStyle }));
    if (user?.emailVerified) {
      void saveCloudPreferences(user.uid, next).catch(() => {});
    }
  };

  const handleChangeChartStyle = (chartStyle: ChartStyle) => {
    handleUpdatePreferences({ ...preferences, chartStyle });
  };

  const handleApplyProfile = (next: BirthProfile, saveAsNew: boolean) => {
    if (saveAsNew) {
      setProfiles((prev) => [next, ...prev]);
    } else {
      setProfiles((prev) => {
        const exists = prev.some((p) => p.id === next.id);
        return exists ? prev.map((p) => (p.id === next.id ? next : p)) : [next, ...prev];
      });
    }
    setActiveProfileId(next.id);
    setSelectedNodeId(null);
    setResetTrigger((t) => t + 1);
    if (user?.emailVerified) {
      void upsertCloudKundali(user.uid, next, saveAsNew).catch(() => {});
    }
  };

  const handleToggleCategory = (cat: CosmosNodeCategory) => {
    setPreferences((prev) => ({
      ...prev,
      visibleCategories: {
        ...prev.visibleCategories,
        [cat]: !prev.visibleCategories[cat],
      },
    }));
  };

  const handleFocusCosmosNode = (nodeId: string) => {
    setActiveSection(null);
    setSelectedNodeId(nodeId);
  };

  const handleSelectNode = (node: CosmosNode | null) => {
    setSelectedNodeId(node ? node.id : null);
  };

  const toggleTheme = () => {
    handleUpdatePreferences({
      ...preferences,
      theme: preferences.theme === 'dark' ? 'light' : 'dark',
    });
  };

  const selectedGrahaReading = useMemo(() => {
    if (!selectedNode || selectedNode.category !== 'graha') return null;
    const key = selectedNode.id.replace('graha-', '');
    const planet = chart.planets.find((p) => p.key === key);
    return planet ? getPlanetClassicalReading(planet) : null;
  }, [selectedNode, chart.planets]);

  return (
    <>
      {viewMode === 'website' ? (
        <WebsiteLanding
          chart={chart}
          theme={preferences.theme}
          chartStyle={preferences.chartStyle}
          onChangeChartStyle={handleChangeChartStyle}
          onToggleTheme={toggleTheme}
          onOpenStudio={openStudio}
          onOpenBirthDetails={() => {
            setEditingProfile(activeProfile);
            setBirthDrawerOpen(true);
          }}
          onQuickGenerate={(profile) => {
            handleApplyProfile(profile, true);
            openStudio('overview');
          }}
          isSignedIn={Boolean(user)}
          onSignIn={() => {
            void handleSignIn();
          }}
        />
      ) : (
        /* Main Interactive 3D Studio Application (Hidden during Print/PDF) */
        <div className="no-print relative w-screen h-screen overflow-hidden select-none">
          {/* 100vw × 100vh Full-Bleed 3D Cosmic Constellation */}
          <CosmosCanvas
            graph={cosmosGraph}
            theme={preferences.theme}
            visibleCategories={preferences.visibleCategories}
            selectedNodeId={selectedNodeId}
            showLabels={preferences.show3DLabels && !activeSection}
            showOrbitRings={preferences.showOrbitRings}
            autoRotate={preferences.autoRotate}
            resetTrigger={resetTrigger}
            onSelectNode={handleSelectNode}
          />

          {/* Minimal Floating Top Bar */}
          <header className="fixed top-4 left-4 right-4 z-40 flex items-center justify-between gap-4 pointer-events-none">
            {/* Brand Title (returns to Website Home) */}
            <div className="glass-panel pointer-events-auto rounded-full px-4 py-2 flex items-center gap-3">
              <button
                type="button"
                onClick={openWebsite}
                className="font-serif-classical text-base sm:text-lg font-medium tracking-tight text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title="Back to Surya-Patra Website"
              >
                Surya-Patra
              </button>
              <span className="hidden md:inline text-[var(--border-strong)]">|</span>
              <span className="hidden md:inline text-[11px] text-[var(--text-secondary)] whitespace-nowrap tabular-nums">
                {chart.ascendant.rashiName} Lagna · {chart.panchang.nakshatraName}
              </span>
            </div>

          {/* Right Action Pills */}
          <div className="flex items-center gap-2 pointer-events-auto">
            <div ref={profileMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((open) => !open)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                className="glass-panel rounded-full px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap max-w-[225px]"
                title="Switch Kundali or edit birth details"
              >
                <User className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                <span className="truncate">{activeProfile.name}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[var(--text-muted)] shrink-0 transition-transform ${
                    profileMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {profileMenuOpen && (() => {
                const q = profileSearch.trim().toLowerCase();
                const visibleProfiles = q
                  ? profiles.filter(
                      (p) =>
                        p.name.toLowerCase().includes(q) ||
                        p.placeName.toLowerCase().includes(q) ||
                        p.birthDate.includes(q),
                    )
                  : profiles;
                const otherCount = profiles.filter((p) => p.id !== activeProfile.id).length;
                return (
                  <div
                    role="menu"
                    aria-label="Switch saved Kundali charts"
                    className="glass-panel-strong absolute top-full right-0 mt-2 w-[min(310px,calc(100vw-2rem))] rounded-2xl p-2 z-50 shadow-xl select-text"
                  >
                    <div className="px-2.5 pt-1 pb-1.5 flex items-center justify-between text-[11px] font-medium text-[var(--text-muted)]">
                      <span>Switch User Chart</span>
                      <span className="tabular-nums">
                        {profiles.length} saved
                      </span>
                    </div>

                    {profiles.length > 3 && (
                      <div className="px-1 pb-1.5">
                        <div className="relative">
                          <Search className="w-3 h-3 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                          <input
                            type="text"
                            value={profileSearch}
                            onChange={(e) => setProfileSearch(e.target.value)}
                            placeholder="Find saved chart..."
                            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] pl-7 pr-2.5 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
                          />
                        </div>
                      </div>
                    )}

                    <div className="max-h-[260px] overflow-y-auto subtle-scroll space-y-1">
                      {visibleProfiles.length === 0 ? (
                        <p className="px-2.5 py-3 text-xs text-[var(--text-muted)] text-center">
                          No matching charts found.
                        </p>
                      ) : (
                        visibleProfiles.map((prof) => {
                          const isActive = prof.id === activeProfile.id;
                          const shortPlace = prof.placeName ? prof.placeName.split(',')[0].trim() : '';
                          return (
                            <button
                              key={prof.id}
                              type="button"
                              role="menuitemradio"
                              aria-checked={isActive}
                              onClick={() => {
                                setActiveProfileId(prof.id);
                                setSelectedNodeId(null);
                                setResetTrigger((t) => t + 1);
                                setProfileMenuOpen(false);
                              }}
                              className={`w-full text-left rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                isActive
                                  ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                                  : 'text-[var(--text-primary)] hover:bg-[var(--surface-hover)]'
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-medium truncate">{prof.name}</p>
                                <p className="text-[11px] text-[var(--text-muted)] truncate tabular-nums">
                                  {prof.birthDate} · {prof.isTimeUnknown ? 'Time Unknown' : prof.birthTime}
                                  {shortPlace ? ` · ${shortPlace}` : ''}
                                </p>
                              </div>
                              {isActive && <Check className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />}
                            </button>
                          );
                        })
                      )}
                    </div>

                    {otherCount === 0 && (
                      <p className="mx-1 mt-1 rounded-lg bg-[var(--surface-elevated)] px-2.5 py-2 text-[11px] text-[var(--text-muted)] leading-snug">
                        Only one chart is saved right now. Add another person&apos;s chart below to switch between them anytime.
                      </p>
                    )}

                    <div className="mt-1.5 pt-1.5 border-t border-[var(--border-hairline)] flex flex-col gap-0.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          setEditingProfile(activeProfile);
                          setBirthDrawerOpen(true);
                        }}
                        className="w-full rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span>Edit Current Details</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          const now = new Date().toISOString();
                          setProfileMenuOpen(false);
                          setEditingProfile({
                            ...activeProfile,
                            id: `kundali-${Date.now()}`,
                            name: '',
                            notes: '',
                            createdAt: now,
                            updatedAt: now,
                          });
                          setBirthDrawerOpen(true);
                        }}
                        className="w-full rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span>New Kundali Chart</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          setActiveSection('settings');
                        }}
                        className="w-full rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Settings className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span>Manage All Charts</span>
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedNodeId(null);
                setResetTrigger((t) => t + 1);
              }}
              className="glass-panel rounded-full p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors cursor-pointer"
              title="Reset 3D camera"
              aria-label="Reset 3D camera"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="glass-panel rounded-full p-2 text-[var(--text-secondary)] hover:text-[var(--accent)] hover:border-[var(--accent)] transition-colors cursor-pointer"
              title={preferences.theme === 'dark' ? 'Switch to Light Parchment' : 'Switch to Dark Obsidian'}
              aria-label="Toggle color theme"
            >
              {preferences.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Contextual Node Inspector Card (Appears only when a 3D node is selected and no full sheet is open) */}
        {selectedNode && !activeSection && (
          <aside
            className="glass-panel-strong fixed top-20 right-4 z-30 w-[min(340px,calc(100vw-2rem))] rounded-2xl p-5 select-text transition-transform duration-200"
            aria-label="Selected Cosmos Node Details"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p
                  className="text-[11px] font-semibold uppercase tracking-wide"
                  style={{ color: `var(--node-${selectedNode.category})` }}
                >
                  {selectedNode.category}
                </p>
                <h2 className="font-serif-classical text-xl font-medium text-[var(--text-primary)] mt-0.5">
                  {selectedNode.label}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">{selectedNode.sublabel}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNodeId(null)}
                className="rounded-full p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
                aria-label="Close inspector"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed mt-3 font-serif-classical">
              {selectedGrahaReading || selectedNode.summary}
            </p>

            <dl className="mt-3 pt-3 border-t border-[var(--border-hairline)] space-y-1.5 text-xs tabular-nums">
              {selectedNode.details.map((row) => (
                <div key={row.label} className="flex justify-between gap-3">
                  <dt className="text-[var(--text-muted)] shrink-0">{row.label}</dt>
                  <dd className="text-[var(--text-primary)] text-right">{row.value}</dd>
                </div>
              ))}
            </dl>

            {selectedNode.jumpSection && (
              <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveSection(selectedNode.jumpSection!)}
                  className="rounded-full bg-[var(--accent)] text-[var(--accent-ink)] px-4 py-1.5 text-xs font-semibold hover:opacity-92 cursor-pointer"
                >
                  Open {SECTION_TITLES[selectedNode.jumpSection].title}
                </button>
              </div>
            )}
          </aside>
        )}

        {/* Collapsible Glass Sheet for the 9 Vedic Sections */}
        {activeSection && (
          <main
            className="fixed inset-x-4 top-20 bottom-28 z-25 flex justify-center pointer-events-none"
            aria-label={SECTION_TITLES[activeSection].title}
          >
            <div className="glass-panel-strong pointer-events-auto w-full max-w-6xl h-full rounded-2xl flex flex-col overflow-hidden select-text">
              <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[var(--border-hairline)] shrink-0">
                <div>
                  <h1 className="font-serif-classical text-2xl font-medium text-[var(--text-primary)]">
                    {SECTION_TITLES[activeSection].title}
                  </h1>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    {SECTION_TITLES[activeSection].subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSection(null)}
                  className="rounded-full border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <X className="w-3.5 h-3.5" />
                  3D Cosmos
                </button>
              </div>

              <div className="flex-1 overflow-y-auto subtle-scroll p-4 sm:p-6">
                {activeSection === 'overview' && (
                  <OverviewSection
                    chart={chart}
                    chartStyle={preferences.chartStyle}
                    onChangeChartStyle={handleChangeChartStyle}
                    onFocusCosmosNode={handleFocusCosmosNode}
                    onNavigate={setActiveSection}
                  />
                )}
                {activeSection === 'planets' && (
                  <PlanetsSection chart={chart} onFocusCosmosNode={handleFocusCosmosNode} />
                )}
                {activeSection === 'bhava' && (
                  <BhavaSection chart={chart} onFocusCosmosNode={handleFocusCosmosNode} />
                )}
                {activeSection === 'panchang' && <PanchangSection chart={chart} />}
                {activeSection === 'vargas' && (
                  <VargasSection
                    chart={chart}
                    chartStyle={preferences.chartStyle}
                    onChangeChartStyle={handleChangeChartStyle}
                  />
                )}
                {activeSection === 'dasha' && (
                  <DashaSection chart={chart} onFocusCosmosNode={handleFocusCosmosNode} />
                )}
                {activeSection === 'yogas' && (
                  <YogasSection chart={chart} onFocusCosmosNode={handleFocusCosmosNode} />
                )}
                {activeSection === 'ashtakavarga' && (
                  <AshtakavargaSection chart={chart} onFocusCosmosNode={handleFocusCosmosNode} />
                )}
                {activeSection === 'transits' && (
                  <TransitsSection
                    chart={chart}
                    chartStyle={preferences.chartStyle}
                    onChangeChartStyle={handleChangeChartStyle}
                  />
                )}
                {activeSection === 'matching' && (
                  <MatchingSection
                    primaryChart={chart}
                    profiles={profiles}
                    chartStyle={preferences.chartStyle}
                  />
                )}
                {activeSection === 'reports' && (
                  <ReportsSection
                    chart={chart}
                    config={reportConfig}
                    onChangeConfig={setReportConfig}
                  />
                )}
                {activeSection === 'settings' && (
                  <SettingsSection
                    preferences={preferences}
                    profiles={profiles}
                    activeProfileId={activeProfileId}
                    user={user}
                    syncStatus={syncStatus}
                    onSignIn={() => {
                      void handleSignIn();
                    }}
                    onSignOut={() => {
                      void handleSignOut();
                    }}
                    onPushLocalToCloud={() => {
                      void handlePushLocalToCloud();
                    }}
                    onUpdatePreferences={handleUpdatePreferences}
                    onSelectProfile={(id) => {
                      setActiveProfileId(id);
                      setSelectedNodeId(null);
                    }}
                    onEditProfile={(prof) => {
                      setEditingProfile(prof);
                      setBirthDrawerOpen(true);
                    }}
                    onDuplicateProfile={(prof) => {
                      const now = new Date().toISOString();
                      const copy: BirthProfile = {
                        ...prof,
                        id: `kundali-${Date.now()}`,
                        name: `${prof.name} (Copy)`,
                        createdAt: now,
                        updatedAt: now,
                      };
                      setProfiles((prev) => [copy, ...prev]);
                      setActiveProfileId(copy.id);
                      if (user?.emailVerified) {
                        void upsertCloudKundali(user.uid, copy, true).catch(() => {});
                      }
                    }}
                    onRenameProfile={(id, nextName) => {
                      const updatedAt = new Date().toISOString();
                      const existing = profiles.find((p) => p.id === id);
                      const updatedProf: BirthProfile | null = existing
                        ? { ...existing, name: nextName, updatedAt }
                        : null;
                      setProfiles((prev) =>
                        prev.map((p) => (p.id === id ? { ...p, name: nextName, updatedAt } : p)),
                      );
                      if (user?.emailVerified && updatedProf) {
                        void upsertCloudKundali(user.uid, updatedProf, false).catch(() => {});
                      }
                    }}
                    onDeleteProfile={(id) => {
                      setProfiles((prev) => {
                        const filtered = prev.filter((p) => p.id !== id);
                        if (id === activeProfileId && filtered.length > 0) {
                          setActiveProfileId(filtered[0].id);
                        }
                        return filtered.length > 0 ? filtered : prev;
                      });
                      if (user?.emailVerified) {
                        void deleteCloudKundali(user.uid, id).catch(() => {});
                      }
                    }}
                    onImportBackup={(importedProfiles, importedPrefs) => {
                      setProfiles(importedProfiles);
                      setActiveProfileId(importedProfiles[0].id);
                      if (user?.emailVerified) {
                        importedProfiles.forEach((p) => {
                          void upsertCloudKundali(user.uid, p, false).catch(() => {});
                        });
                      }
                      if (importedPrefs) {
                        const merged: AppPreferences = {
                          ...preferences,
                          ...importedPrefs,
                          visibleCategories: {
                            ...preferences.visibleCategories,
                            ...(importedPrefs.visibleCategories || {}),
                          },
                        };
                        handleUpdatePreferences(merged);
                      }
                    }}
                  />
                )}
              </div>
            </div>
          </main>
        )}

        {/* Unified Collapsible Bottom Control Dock (Keeps Center 3D Scene Unobstructed) */}
        <div
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-1.5 w-[min(940px,95vw)] pointer-events-none"
        >
          <button
            type="button"
            onClick={() => setDockCollapsed((prev) => !prev)}
            className="glass-panel pointer-events-auto rounded-full px-3 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 cursor-pointer transition-colors"
            title="Toggle navigation dock (shortcut: H)"
          >
            {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span>{dockCollapsed ? 'Show Controls' : 'Hide Controls'}</span>
          </button>

          {!dockCollapsed && (
            <nav
              className="glass-panel pointer-events-auto rounded-2xl px-2.5 py-2 w-full flex flex-col gap-1.5"
              aria-label="Surya-Patra Navigation"
            >
              {/* Semantic 3D Layer Filter Pills (shown when viewing cosmos) */}
              {!activeSection && (
                <div className="flex items-center justify-center gap-1.5 overflow-x-auto subtle-scroll pb-1 border-b border-[var(--border-hairline)]">
                  {CATEGORY_FILTERS.map((cat) => {
                    const enabled = preferences.visibleCategories[cat.key];
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => handleToggleCategory(cat.key)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                          enabled
                            ? 'border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-primary)]'
                            : 'border-transparent text-[var(--text-muted)] opacity-55 hover:opacity-85'
                        }`}
                      >
                        <span
                          className="inline-block w-2 h-2 rounded-full"
                          style={{ backgroundColor: cat.colorVar }}
                        />
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Primary Section Navigation Row (Horizontally scrollable on phones) */}
              <div className="flex items-center justify-start xl:justify-center gap-1 overflow-x-auto subtle-scroll">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setActiveSection(active ? null : item.key)}
                      className={`rounded-full px-3 py-2 sm:py-1.5 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>
          )}
        </div>

      </div>
      )}

      {/* Birth Details Modal Drawer (Shared across Website & Studio) */}
      <BirthDetailsDrawer
        open={birthDrawerOpen}
        initialProfile={editingProfile || activeProfile}
        onClose={() => setBirthDrawerOpen(false)}
        onApplyProfile={(next, saveAsNew) => {
          handleApplyProfile(next, saveAsNew);
          if (viewMode === 'website') {
            openStudio('overview');
          }
        }}
      />

      {/* Dedicated Forced-Light-Mode A4 Printable PDF Document */}
      <div className="hidden print-only-root">
        <A4ReportDocument chart={chart} config={reportConfig} />
      </div>
    </>
  );
}
