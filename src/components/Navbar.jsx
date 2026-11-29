import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Menu, 
  X, 
  ChevronDown, 
  Phone, 
  ShieldCheck, 
  ArrowRight,
  Sparkles,
  UserCheck,
  User
} from 'lucide-react';
import { FOUNDATION_INFO } from '../data/foundationData';

export default function Navbar({ 
  activeRoute, 
  onNavigate, 
  onOpenDonate, 
  onOpenCounseling,
  onOpenAiChat,
  onOpenMemberModal,
  currentMember
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAboutDropdownOpen, setIsAboutDropdownOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: 'Home', route: 'home' },
    { 
      label: 'About Us', 
      route: 'about',
      hasDropdown: true,
      subItems: [
        { label: 'Overview & Story', route: 'about', subTab: 'story' },
        { label: 'Vision & Mission', route: 'about', subTab: 'vision' },
        { label: 'Our Identity & Founders', route: 'about', subTab: 'identity' },
        { label: '80G & Financial Transparency', route: 'about', subTab: 'transparency' },
        { label: 'Project Locations', route: 'about', subTab: 'locations' }
      ]
    },
    { label: 'Our Activities', route: 'activities' },
    { label: 'Get Involved', route: 'get-involved' },
    { label: 'Find a Mentor', route: 'mentors' },
    { label: 'Contact', route: 'contact' }
  ];

  const handleNavClick = (route, subTab = null) => {
    onNavigate(route, subTab);
    setIsMobileMenuOpen(false);
    setIsAboutDropdownOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-50 w-full transition-all duration-300">
      {/* Top Notification / Crisis & 80G Bar */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 text-white text-xs py-2 px-4 shadow-sm border-b border-indigo-800/40">
        <div className="max-w-[1440px] mx-auto flex flex-col xl:flex-row justify-between items-center gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              <ShieldCheck className="w-3 h-3 mr-1 text-emerald-400" />
              80G Tax Deductible
            </span>
            <span className="text-indigo-200/90 text-xs hidden sm:inline">
              All donations are eligible for 50% tax deduction under Indian IT Act.
            </span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-indigo-200">
            <div className="flex items-center gap-2 font-medium">
              <Phone className="w-3 h-3 text-amber-400" />
              <span>Youth Support:</span>
              <a href={`tel:${FOUNDATION_INFO.contact.phone}`} className="text-white hover:text-amber-300 font-semibold underline decoration-dotted">
                {FOUNDATION_INFO.contact.displayPhone}
              </a>
              {onOpenCounseling && (
                <button
                  type="button"
                  onClick={onOpenCounseling}
                  className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/30 hover:bg-rose-500/50 text-rose-200 border border-rose-400/30 text-[10px] font-bold cursor-pointer transition-colors"
                >
                  <Heart className="w-2.5 h-2.5 fill-rose-300 text-rose-300" />
                  Free Counseling
                </button>
              )}
            </div>
            <span className="hidden md:inline text-indigo-400/60">|</span>
            <span className="hidden md:inline text-indigo-300">
              IIT BHU & MNNIT Alumni Initiative
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <nav 
        className={`w-full transition-all duration-300 ${
          isScrolled 
            ? 'bg-white/95 backdrop-blur-md shadow-md py-3 border-b border-slate-200/80' 
            : 'bg-white/90 backdrop-blur-sm py-4 border-b border-slate-200/50'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Logo Brand */}
          <div 
            onClick={() => handleNavClick('home')} 
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-700 via-indigo-600 to-amber-500 flex items-center justify-center shadow-md shadow-indigo-600/20 group-hover:scale-105 transition-transform duration-200">
              <Heart className="w-6 h-6 text-white fill-white/20 transition-transform group-hover:scale-110" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-extrabold tracking-tight text-slate-900 group-hover:text-indigo-700 transition-colors">
                  Karunam
                </span>
                <span className="hidden sm:inline-flex text-xs uppercase tracking-wider font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                  Foundation
                </span>
              </div>
              <span className="text-[11px] font-medium text-slate-500 -mt-0.5 tracking-tight hidden sm:block">
                Compassion in Action • IIT BHU & MNNIT Alumni
              </span>
            </div>
          </div>

          {/* Desktop Nav Items */}
          <div className="hidden xl:flex items-center gap-1">
            {navItems.map((item) => (
              <div 
                key={item.label}
                className="relative"
                onMouseEnter={() => item.hasDropdown && setIsAboutDropdownOpen(true)}
                onMouseLeave={() => item.hasDropdown && setIsAboutDropdownOpen(false)}
              >
                <button
                  onClick={() => handleNavClick(item.route)}
                  className={`px-3 py-2 rounded-xl text-base font-semibold transition-all duration-150 flex items-center gap-1.5 ${
                    activeRoute === item.route
                      ? 'bg-indigo-50 text-indigo-700 font-bold'
                      : 'text-slate-700 hover:text-indigo-600 hover:bg-slate-100/70'
                  }`}
                >
                  {item.label}
                  {item.hasDropdown && (
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isAboutDropdownOpen ? 'rotate-180 text-indigo-600' : 'text-slate-400'}`} />
                  )}
                </button>

                {/* About Us Dropdown */}
                {item.hasDropdown && isAboutDropdownOpen && (
                  <div className="absolute top-full left-0 w-64 pt-2 z-50 animate-fadeIn">
                    <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 p-2 overflow-hidden ring-1 ring-black/5">
                      {item.subItems.map((sub) => (
                        <button
                          key={sub.label}
                          onClick={() => handleNavClick(sub.route, sub.subTab)}
                          className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors flex items-center justify-between group"
                        >
                          <span>{sub.label}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Action CTAs: AI Assistant, Member & Donate Button */}
          <div className="flex items-center gap-2">
            {onOpenMemberModal && (
              <button
                type="button"
                onClick={onOpenMemberModal}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-100 border border-slate-200 transition-all cursor-pointer"
                title={currentMember ? `Signed in as ${currentMember.name}` : "Member Sign In / Registration"}
              >
                {currentMember ? (
                  <>
                    <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="max-w-[70px] truncate">{currentMember.name.split(' ')[0]}</span>
                  </>
                ) : (
                  <>
                    <User className="w-3.5 h-3.5 text-slate-500" />
                    <span>Member</span>
                  </>
                )}
              </button>
            )}

            {onOpenAiChat && (
              <button
                type="button"
                onClick={onOpenAiChat}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm xl:text-base font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100/90 border border-indigo-200 transition-all cursor-pointer shadow-2xs group"
                title="Open Karunam AI Assistant"
              >
                <Sparkles className="w-4 h-4 text-amber-500 fill-amber-400 group-hover:rotate-12 transition-transform" />
                <span className="hidden sm:inline">Ask AI</span>
              </button>
            )}

            <button
              onClick={onOpenDonate}
              aria-label="Donate Now (80G Eligible)"
              className="relative inline-flex items-center justify-center gap-2 px-3 sm:px-5 py-2.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 hover:from-indigo-500 hover:to-purple-600 shadow-md shadow-indigo-500/25 hover:shadow-lg hover:shadow-indigo-500/35 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
            >
              <Heart className="w-4 h-4 text-rose-300 fill-rose-300 animate-pulse" />
              <span className="hidden sm:inline">Donate Now</span>
              <span className="hidden sm:inline-block text-[10px] bg-white/20 px-1.5 py-0.5 rounded font-mono uppercase tracking-wider">
                80G
              </span>
            </button>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="xl:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Slide-down Menu */}
        {isMobileMenuOpen && (
          <div className="xl:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 shadow-xl animate-fadeIn">
            <div className="flex flex-col space-y-1">
              <button
                onClick={() => handleNavClick('home')}
                className={`w-full text-left px-4 py-3 rounded-xl text-base font-semibold ${
                  activeRoute === 'home' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-800'
                }`}
              >
                Home
              </button>

              <div className="px-4 py-2">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  About Us
                </div>
                <div className="pl-2 space-y-1 border-l-2 border-indigo-100">
                  <button
                    onClick={() => handleNavClick('about', 'story')}
                    className="w-full text-left py-2 text-sm font-medium text-slate-700 hover:text-indigo-600 block"
                  >
                    Our Story & Founders
                  </button>
                  <button
                    onClick={() => handleNavClick('about', 'vision')}
                    className="w-full text-left py-2 text-sm font-medium text-slate-700 hover:text-indigo-600 block"
                  >
                    Vision & Mission
                  </button>
                  <button
                    onClick={() => handleNavClick('about', 'identity')}
                    className="w-full text-left py-2 text-sm font-medium text-slate-700 hover:text-indigo-600 block"
                  >
                    Our Identity
                  </button>
                  <button
                    onClick={() => handleNavClick('about', 'transparency')}
                    className="w-full text-left py-2 text-sm font-medium text-slate-700 hover:text-indigo-600 block"
                  >
                    80G & Financial Transparency
                  </button>
                  <button
                    onClick={() => handleNavClick('about', 'locations')}
                    className="w-full text-left py-2 text-sm font-medium text-slate-700 hover:text-indigo-600 block"
                  >
                    Project Locations
                  </button>
                </div>
              </div>

              <button
                onClick={() => handleNavClick('activities')}
                className={`w-full text-left px-4 py-3 rounded-xl text-base font-semibold ${
                  activeRoute === 'activities' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-800'
                }`}
              >
                Our Activities (4 Quotients)
              </button>

              <button
                onClick={() => handleNavClick('get-involved')}
                className={`w-full text-left px-4 py-3 rounded-xl text-base font-semibold ${
                  activeRoute === 'get-involved' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-800'
                }`}
              >
                Get Involved (Volunteer & CSR)
              </button>

              <button
                onClick={() => handleNavClick('contact')}
                className={`w-full text-left px-4 py-3 rounded-xl text-base font-semibold ${
                  activeRoute === 'contact' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-800'
                }`}
              >
                Contact Us
              </button>

              <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenDonate();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 text-white font-bold text-center shadow-md shadow-indigo-600/20"
                >
                  <Heart className="w-5 h-5 text-rose-300 fill-rose-300" />
                  <span>Donate Online (80G Tax Exemption)</span>
                </button>
                <a
                  href={`tel:${FOUNDATION_INFO.contact.phone}`}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-semibold text-center text-sm"
                >
                  <Phone className="w-4 h-4 text-indigo-600" />
                  <span>Helpline: {FOUNDATION_INFO.contact.displayPhone}</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
