import React, { useState, useEffect } from "react";
import * as Lucide from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Website, CodeFile } from "./types";
import InteractivePreview from "./components/InteractivePreview";
import CodeViewer from "./components/CodeViewer";

// Predefined creative starter ideas to inspire the user
const STARTER_IDEAS = [
  {
    title: "Kyoto Matcha House",
    prompt: "An elegant, traditional Matcha Cafe in Kyoto with a beautiful tea ceremony page, menu grid, organic blog, and contact reservation form.",
    theme: "Emerald Forest",
    icon: "Leaf",
    color: "bg-emerald-50 text-emerald-700 border-emerald-100",
  },
  {
    title: "SaaS Analytics Hub",
    prompt: "A modern developer-focused SaaS analytics platform featuring an interactive features list, numerical statistics grid, testimonials, dynamic pricing toggle, and newsletter signup.",
    theme: "Nordic Slate",
    icon: "LineChart",
    color: "bg-blue-50 text-blue-700 border-blue-100",
  },
  {
    title: "Creations Brutalist",
    prompt: "A high-contrast, dark-mode portfolio for a graphic designer, with brutalist design, image portfolio grids, faq accordion, team list, and clean visual details.",
    theme: "Retro Velvet",
    icon: "Palette",
    color: "bg-purple-50 text-purple-700 border-purple-100",
  },
  {
    title: "Sol Yoga Sanctuary",
    prompt: "A warm and inviting modern Yoga and Pilates studio landing page with a classes scheduler, stats grid, pricing packages, FAQs, and a client intake form.",
    theme: "Sunset Amber",
    icon: "Flame",
    color: "bg-amber-50 text-amber-700 border-amber-100",
  },
];

// Predefined theme presets to customize the generation process
const THEME_PRESETS = [
  { name: "Default (Smart AI Select)", colors: null },
  { name: "Sunset Amber (Warm & Earthy)", colors: { primary: "#D97706", secondary: "#10B981", accent: "#F59E0B", bg: "#FFFBEB", text: "#1F2937" } },
  { name: "Nordic Slate (Cool & Professional)", colors: { primary: "#2563EB", secondary: "#475569", accent: "#06B6D4", bg: "#F8FAFC", text: "#0F172A" } },
  { name: "Emerald Forest (Organic & Serene)", colors: { primary: "#059669", secondary: "#0F766E", accent: "#10B981", bg: "#F0FDF4", text: "#14532D" } },
  { name: "Retro Velvet (Modern & Bold)", colors: { primary: "#7C3AED", secondary: "#DB2777", accent: "#F59E0B", bg: "#FAFAFA", text: "#1E1B4B" } },
];

export default function App() {
  const [prompt, setPrompt] = useState("");
  const [selectedPreset, setSelectedPreset] = useState("Default (Smart AI Select)");
  const [activeTab, setActiveTab] = useState<"preview" | "code">("preview");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  // Website generation list and active website state
  const [websites, setWebsites] = useState<Website[]>([]);
  const [activeWebsiteIndex, setActiveWebsiteIndex] = useState<number | null>(null);
  
  // Assistant custom edits state
  const [editInstruction, setEditInstruction] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  // Loading indicator messages to add visual depth
  const loadingSteps = [
    "Brainstorming visual site layout...",
    "Harmonizing color palettes and styles...",
    "Constructing responsive multi-page sections...",
    "Writing modular React + Tailwind TSX components...",
    "Injecting Framer Motion transitions...",
    "Assembling live preview engine..."
  ];

  // Load generated websites from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem("lovable_ai_websites");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setWebsites(parsed);
        if (parsed.length > 0) {
          setActiveWebsiteIndex(0);
        }
      } catch (err) {
        console.error("Failed to parse websites from local storage", err);
      }
    }
  }, []);

  // Sync state back to local storage
  const saveWebsitesToStorage = (updatedWebsites: Website[]) => {
    setWebsites(updatedWebsites);
    localStorage.setItem("lovable_ai_websites", JSON.stringify(updatedWebsites));
  };

  // Loading steps animator
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % loadingSteps.length);
      }, 3500);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    setErrorMessage(null);
    setLoadingStep(0);

    const themePresetObj = THEME_PRESETS.find((t) => t.name === selectedPreset);
    const customColors = themePresetObj?.colors;

    try {
      const response = await fetch("/api/builder/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          customColorTheme: customColors ? JSON.stringify(customColors) : null,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Generation request failed.");
      }

      const generatedSite: Website = await response.json();
      
      // Prepend to current lists and select it
      const updatedList = [generatedSite, ...websites];
      saveWebsitesToStorage(updatedList);
      setActiveWebsiteIndex(0);
      setPrompt("");
      setActiveTab("preview");
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred while communicating with the server.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editInstruction.trim() || activeWebsiteIndex === null) return;

    const currentSite = websites[activeWebsiteIndex];
    setIsEditing(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/builder/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentWebsite: currentSite,
          instruction: editInstruction.trim(),
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Modification request failed.");
      }

      const modifiedSite: Website = await response.json();
      
      // Update in place
      const updatedList = [...websites];
      updatedList[activeWebsiteIndex] = modifiedSite;
      saveWebsitesToStorage(updatedList);
      setEditInstruction("");
    } catch (err: any) {
      setErrorMessage(err.message || "An error occurred while modifying the website.");
    } finally {
      setIsEditing(false);
    }
  };

  const handleDeleteWebsite = (idxToDelete: number) => {
    if (confirm("Are you sure you want to delete this generated website? This action cannot be undone.")) {
      const updatedList = websites.filter((_, idx) => idx !== idxToDelete);
      saveWebsitesToStorage(updatedList);
      if (updatedList.length === 0) {
        setActiveWebsiteIndex(null);
      } else {
        setActiveWebsiteIndex(0);
      }
    }
  };

  const activeWebsite = activeWebsiteIndex !== null ? websites[activeWebsiteIndex] : null;

  return (
    <div className="w-full min-h-screen bg-[#050505] text-slate-100 flex flex-col font-sans select-none relative overflow-hidden">
      {/* Top radial purple glow from Sleek Interface Theme */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,_#3b0764_0%,_transparent_60%)] opacity-35 pointer-events-none"></div>
      
      {/* Visual Header with Sleek Glassmorphic Styling */}
      <header className="relative z-50 bg-[#050505]/60 border-b border-white/5 px-6 sm:px-12 py-5 flex items-center justify-between sticky top-0 backdrop-blur-xl">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center text-white shadow-[0_0_20px_rgba(99,102,241,0.5)]">
            <Lucide.Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center space-x-2">
              <span>lovable<span className="text-indigo-400">.</span>ai website builder</span>
              <span className="bg-indigo-500/10 text-indigo-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-indigo-500/20">
                v2.4.0-stable
              </span>
            </h1>
            <p className="text-xs text-slate-400 font-medium">Create beautiful multi-page React apps from a simple prompt</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="hidden sm:flex items-center space-x-1.5 text-xs font-bold text-slate-300 hover:text-white transition-colors bg-white/5 border border-white/10 hover:bg-white/10 px-4 py-2.5 rounded-full"
          >
            <Lucide.Github className="w-4 h-4 text-indigo-400" />
            <span>Star on GitHub</span>
          </a>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 select-text relative z-10">
        {/* Left Control Panel / Sidebar with Glassmorphic styling */}
        <aside className="w-full lg:w-[420px] bg-[#080808]/40 border-b lg:border-b-0 lg:border-r border-white/5 p-6 sm:p-8 overflow-y-auto space-y-8 flex-shrink-0 backdrop-blur-md">
          
          {/* Creative AI Generation Form */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold tracking-wider uppercase text-indigo-400 font-mono">
                Prompt Studio
              </h2>
              <span className="text-xs font-medium text-emerald-400 flex items-center space-x-1.5 bg-emerald-500/5 px-2.5 py-1 rounded-full border border-emerald-500/10">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>SYSTEM_ONLINE</span>
              </span>
            </div>

            <form onSubmit={handleGenerate} className="space-y-4.5">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300">What website do you want to build?</label>
                <textarea
                  required
                  rows={4}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. A gorgeous Kyoto Matcha Tea cafe with an elegant visual menu grid, ceremonial reservation form, team bio profiles, and a serene organic blog..."
                  className="w-full px-4 py-3 text-sm rounded-2xl border border-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/50 bg-white/5 text-white placeholder-slate-500 backdrop-blur-sm transition-all"
                />
              </div>

              {/* Theme Settings Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300">Custom Aesthetic / Preset</label>
                <select
                  value={selectedPreset}
                  onChange={(e) => setSelectedPreset(e.target.value)}
                  className="w-full px-4 py-3 text-sm rounded-2xl border border-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/50 bg-white/5 text-slate-300 transition-all [&>option]:bg-[#121212] [&>option]:text-slate-100"
                >
                  {THEME_PRESETS.map((t) => (
                    <option key={t.name} value={t.name}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 px-4 rounded-2xl text-sm font-bold text-white bg-indigo-500 hover:bg-indigo-400 disabled:bg-indigo-600/40 flex items-center justify-center space-x-2 shadow-[0_0_20px_rgba(99,102,241,0.4)] transition-all active:scale-98 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Lucide.Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Creating website...</span>
                  </>
                ) : (
                  <>
                    <Lucide.Zap className="w-4 h-4 text-white" />
                    <span>Launch AI Website</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Quick Ideas Grid */}
          <div className="space-y-4 pt-6 border-t border-white/5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Select an idea starter</h3>
            <div className="grid grid-cols-1 gap-3">
              {STARTER_IDEAS.map((idea) => {
                const IconComp = (Lucide as any)[idea.icon] || Lucide.Sparkles;
                return (
                  <button
                    key={idea.title}
                    onClick={() => {
                      setPrompt(idea.prompt);
                      setSelectedPreset(THEME_PRESETS.find(t => t.name.startsWith(idea.theme))?.name || "Default (Smart AI Select)");
                    }}
                    className="p-4 rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 text-left text-xs transition-all hover:scale-[1.01] hover:border-indigo-500/30 flex space-x-3 items-start cursor-pointer group"
                  >
                    <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-300 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                      <IconComp className="w-4 h-4 flex-shrink-0" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-200 group-hover:text-white transition-colors">{idea.title}</h4>
                      <p className="text-[10px] text-slate-400 group-hover:text-slate-300 mt-1 line-clamp-2 leading-relaxed font-normal">
                        {idea.prompt}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Persistent Memories Hub */}
          {websites.length > 0 && (
            <div className="space-y-4 pt-6 border-t border-white/5 select-none">
              <h3 className="text-xs font-bold tracking-wider uppercase text-indigo-400 font-mono">
                Saved Generations
              </h3>
              <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                {websites.map((site, idx) => (
                  <div
                    key={idx}
                    className={`group flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                      activeWebsiteIndex === idx
                        ? "bg-white/10 border-indigo-500/40 shadow-md"
                        : "bg-white/5 hover:bg-white/8 border-white/5"
                    }`}
                  >
                    <button
                      onClick={() => {
                        setActiveWebsiteIndex(idx);
                        setActiveTab("preview");
                      }}
                      className="flex-1 text-left min-w-0"
                    >
                      <h4 className="text-xs font-extrabold text-slate-200 truncate flex items-center space-x-1.5">
                        <Lucide.LayoutTemplate className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                        <span>{site.siteName}</span>
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-1 truncate">
                        {site.pages.length} Pages • {site.codeFiles.length} Code Files
                      </p>
                    </button>
                    <button
                      onClick={() => handleDeleteWebsite(idx)}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors opacity-0 group-hover:opacity-100"
                      title="Delete website memory"
                    >
                      <Lucide.Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* Right Dashboard / Playground Area */}
        <main className="flex-1 bg-gradient-to-b from-[#090909] to-[#040404] p-6 sm:p-8 flex flex-col space-y-6 min-w-0 overflow-y-auto relative">
          
          {/* Server Error notification if any */}
          <AnimatePresence>
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-rose-950/40 border border-rose-500/20 rounded-2xl p-4 text-xs text-rose-300 flex items-start space-x-3 shadow-lg flex-shrink-0 backdrop-blur-md"
              >
                <Lucide.AlertCircle className="w-4.5 h-4.5 text-rose-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1 space-y-1">
                  <h4 className="font-bold text-white">Generation Error</h4>
                  <p className="leading-relaxed font-normal">{errorMessage}</p>
                </div>
                <button onClick={() => setErrorMessage(null)} className="p-1 hover:bg-rose-500/10 rounded-lg">
                  <Lucide.X className="w-4 h-4 text-rose-400" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* AI Generation Loading Panel with Cosmic Purple styling */}
          {isLoading ? (
            <div className="flex-grow flex flex-col items-center justify-center bg-white/5 border border-white/10 rounded-3xl p-12 text-center space-y-8 shadow-2xl backdrop-blur-xl relative overflow-hidden min-h-[500px]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,_#4c1d95_0%,_transparent_50%)] opacity-20"></div>
              
              <div className="relative z-10">
                <div className="w-24 h-24 rounded-full border-4 border-indigo-500/10 flex items-center justify-center animate-spin border-t-indigo-500"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Lucide.Sparkles className="w-8 h-8 text-indigo-400 animate-pulse" />
                </div>
              </div>

              <div className="space-y-3.5 relative z-10">
                <h3 className="text-2xl font-extrabold text-white tracking-tight">
                  lovable<span className="text-indigo-400">.</span>ai compiler is active
                </h3>
                <p className="text-slate-400 text-sm max-w-md mx-auto leading-relaxed font-normal">
                  Our professional AI system is mapping your request into elegant components and high-fidelity code.
                </p>
              </div>

              {/* Steps Progress Indicator */}
              <div className="w-full max-w-sm bg-black/40 rounded-2xl p-5 border border-white/5 text-left space-y-3.5 relative z-10 backdrop-blur-md">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 font-mono">
                  <span>SYSTEM_COMPILE_PROGRESS</span>
                  <span>{loadingStep + 1} / {loadingSteps.length}</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 transition-all duration-1000 ease-out shadow-[0_0_10px_#6366f1]"
                    style={{ width: `${((loadingStep + 1) / loadingSteps.length) * 100}%` }}
                  ></div>
                </div>
                <p className="text-xs font-mono text-indigo-400 animate-pulse flex items-center space-x-2">
                  <Lucide.ArrowRightCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{loadingSteps[loadingStep]}</span>
                </p>
              </div>
            </div>
          ) : activeWebsite ? (
            /* Active Website Interactive Canvas Workspace */
            <div className="flex-1 flex flex-col space-y-6 min-h-0">
              {/* Site Workspace Header Nav Controls - Glassmorphic */}
              <div className="bg-white/5 border border-white/10 p-5 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xl backdrop-blur-xl flex-shrink-0">
                <div className="text-left">
                  <h2 className="text-base font-extrabold text-white flex items-center space-x-2">
                    <Lucide.Globe className="w-4.5 h-4.5 text-indigo-400" />
                    <span>Workspace: {activeWebsite.siteName}</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Manage real-time visual previews, edit with plain instruction, or download code.
                  </p>
                </div>

                {/* Tab Switcher and Controls */}
                <div className="flex items-center space-x-3.5">
                  <div className="bg-black/40 p-1.5 rounded-2xl border border-white/5 flex">
                    <button
                      onClick={() => setActiveTab("preview")}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
                        activeTab === "preview" 
                          ? "bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.4)]" 
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      <Lucide.MonitorPlay className="w-4 h-4" />
                      <span>Interactive Preview</span>
                    </button>
                    <button
                      onClick={() => setActiveTab("code")}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
                        activeTab === "code" 
                          ? "bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.4)]" 
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      <Lucide.Code2 className="w-4 h-4" />
                      <span>React Code</span>
                    </button>
                  </div>

                  {/* Schema download */}
                  <button
                    onClick={() => {
                      const blob = new Blob([JSON.stringify(activeWebsite, null, 2)], { type: "application/json" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `${activeWebsite.siteName.toLowerCase().replace(/\s+/g, "-")}-schema.json`;
                      document.body.appendChild(a);
                      a.click();
                      document.body.removeChild(a);
                      URL.revokeObjectURL(url);
                    }}
                    className="p-3 rounded-xl border border-white/10 hover:bg-white/10 text-slate-300 hover:text-white transition-colors bg-white/5 shadow-md flex items-center justify-center cursor-pointer"
                    title="Export site schema JSON"
                  >
                    <Lucide.DownloadCloud className="w-4.5 h-4.5" />
                  </button>
                </div>
              </div>

              {/* Rendering Active Tab content */}
              <div className="flex-1 flex flex-col min-h-0">
                {activeTab === "preview" ? (
                  <InteractivePreview website={activeWebsite} />
                ) : (
                  <CodeViewer files={activeWebsite.codeFiles} />
                )}
              </div>

              {/* Chat Edit Assistant Portal */}
              <div className="bg-white/5 rounded-3xl border border-white/10 p-6 shadow-2xl backdrop-blur-xl flex flex-col space-y-4 flex-shrink-0">
                <div className="flex items-center space-x-2.5">
                  <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                    <Lucide.MessageSquareQuote className="w-4.5 h-4.5" />
                  </div>
                  <div className="text-left">
                    <h4 className="text-sm font-bold text-white">AI Website Assistant</h4>
                    <p className="text-[11px] text-slate-400">Tell Lovable AI what changes or pages to inject into your website.</p>
                  </div>
                </div>

                <form onSubmit={handleApplyEdit} className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    required
                    disabled={isEditing}
                    placeholder="e.g. Change primary color preset to Sunset Amber and add an FAQ item about international shipping..."
                    value={editInstruction}
                    onChange={(e) => setEditInstruction(e.target.value)}
                    className="flex-1 px-4 py-3.5 text-sm rounded-2xl border border-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/50 bg-white/5 text-white placeholder-slate-500"
                  />
                  <button
                    type="submit"
                    disabled={isEditing || !editInstruction.trim()}
                    className="px-6 py-3.5 rounded-2xl text-sm font-bold text-white bg-indigo-500 hover:bg-indigo-400 disabled:bg-indigo-600/40 shadow-[0_0_20px_rgba(99,102,241,0.4)] flex items-center justify-center space-x-2 cursor-pointer transition-all"
                  >
                    {isEditing ? (
                      <>
                        <Lucide.Loader2 className="w-4 h-4 animate-spin" />
                        <span>Applying...</span>
                      </>
                    ) : (
                      <>
                        <Lucide.Wand2 className="w-4 h-4" />
                        <span>Apply Changes</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          ) : (
            /* Welcome / Onboarding Empty State Screen with Sleek Purple Glow Design */
            <div className="flex-1 flex flex-col items-center justify-center text-center p-12 bg-white/5 border border-white/10 rounded-3xl space-y-10 shadow-2xl backdrop-blur-xl relative overflow-hidden min-h-[500px]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,_#3b0764_0%,_transparent_60%)] opacity-30 pointer-events-none"></div>
              
              <div className="relative z-10 max-w-2xl mx-auto space-y-6">
                <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shadow-inner relative mx-auto">
                  <Lucide.Globe className="w-8 h-8 text-indigo-300" />
                  <div className="absolute top-0 right-0 -translate-y-1 translate-x-1 w-4 h-4 rounded-full bg-emerald-500 animate-ping opacity-60"></div>
                  <div className="absolute top-0 right-0 -translate-y-1 translate-x-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#090909]"></div>
                </div>

                <div className="space-y-4">
                  <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
                    The AI site builder <br /> you'll actually <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">love.</span>
                  </h1>
                  <p className="text-slate-400 text-sm max-w-lg mx-auto leading-relaxed font-normal">
                    Describe your business, SaaS, portfolio, or cafe. Lovable AI will design gorgeous responsive layout blocks, structure clean React code, and mount a live sandboxed preview instantly.
                  </p>
                </div>
              </div>

              {/* Action Guides */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl w-full border-t border-white/5 pt-10 text-left text-xs relative z-10">
                <div className="space-y-2.5">
                  <div className="flex items-center space-x-2.5 font-bold text-white">
                    <span className="w-6 h-6 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 flex items-center justify-center text-[10px] font-mono">1</span>
                    <span className="tracking-wide">Submit Prompt</span>
                  </div>
                  <p className="text-slate-400 leading-relaxed font-normal">Write your custom idea or select one of the predefined bento-inspired quick starters.</p>
                </div>
                <div className="space-y-2.5">
                  <div className="flex items-center space-x-2.5 font-bold text-white">
                    <span className="w-6 h-6 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 flex items-center justify-center text-[10px] font-mono">2</span>
                    <span className="tracking-wide">Interactive Canvas</span>
                  </div>
                  <p className="text-slate-400 leading-relaxed font-normal">Test the live high-fidelity website in the mock browser view with fully active client-side triggers.</p>
                </div>
                <div className="space-y-2.5">
                  <div className="flex items-center space-x-2.5 font-bold text-white">
                    <span className="w-6 h-6 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 flex items-center justify-center text-[10px] font-mono">3</span>
                    <span className="tracking-wide">React Source Code</span>
                  </div>
                  <p className="text-slate-400 leading-relaxed font-normal">Browse, copy, or download clean modular TSX code files styled entirely with utility Tailwind CSS.</p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Global Sleek Theme Footer */}
      <footer className="relative z-50 bg-[#020202] border-t border-white/5 px-10 py-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
        <div className="flex gap-6 items-center">
          <span className="font-mono text-slate-500">v2.4.0-stable</span>
          <span className="inline-flex items-center gap-1.5 font-mono text-emerald-400 bg-emerald-500/5 px-2.5 py-1 rounded-full border border-emerald-500/15">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>SYSTEM_ONLINE</span>
          </span>
        </div>
        <div className="flex gap-6 items-center">
          <span className="text-slate-500">© 2026 Lovable AI. All rights reserved. Created with Antigravity.</span>
          <div className="flex gap-1.5 select-none">
            <div className="w-2.5 h-2.5 rounded-full bg-white/5 border border-white/10"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-white/5 border border-white/10"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-white/5 border border-white/10"></div>
          </div>
        </div>
      </footer>
    </div>
  );
}
