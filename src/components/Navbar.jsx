import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  Heart,
  LogIn,
  LogOut,
  Menu,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { FOUNDATION_INFO } from '../data/foundationData';

const ABOUT_LINKS = [
  { label: 'Our story', route: 'about', subTab: 'story' },
  { label: 'Vision & mission', route: 'about', subTab: 'vision' },
  { label: 'Identity & founders', route: 'about', subTab: 'identity' },
  { label: 'Transparency', route: 'about', subTab: 'transparency' },
  { label: 'Project locations', route: 'about', subTab: 'locations' },
];

const AI_LINKS = [
  { label: 'AI Social Assistance', route: 'ai-solutions', subTab: 'assistance', detail: 'AI triage & verified support paths' },
  { label: 'AI Document Verification', route: 'ai-solutions', subTab: 'documents', detail: 'OCR intake & integrity checks' },
  { label: 'Social Crisis Intelligence', route: 'ai-solutions', subTab: 'crisis', detail: 'Detect emerging demand & hotspots' },
  { label: 'Smart Volunteer Matching', route: 'ai-solutions', subTab: 'volunteering', detail: 'Match skills to community needs' },
  { label: 'Intelligent Food Distribution', route: 'ai-solutions', subTab: 'food', detail: 'Connect surplus food & demand' },
  { label: 'Social Impact Analytics', route: 'ai-solutions', subTab: 'analytics', detail: 'Live telemetry & 80G impact' },
];

export default function Navbar({
  activeRoute,
  isHome,
  onNavigate,
  onOpenDonate,
  onOpenCounseling,
  onOpenAiChat,
  onOpenMemberModal,
  isAuthenticated,
  currentUser,
  onAuthRequired,
  onLogout,
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const headerRef = useRef(null);

  useEffect(() => {
    const measureHeader = () => {
      if (headerRef.current) {
        document.documentElement.style.setProperty(
          '--kw-header-height',
          `${headerRef.current.offsetHeight}px`
        );
      }
    };
    measureHeader();
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    const handlePointerDown = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setOpenDropdown(null);
        setIsMobileMenuOpen(false);
        setUserMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setIsMobileMenuOpen(false);
        setUserMenuOpen(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', measureHeader);
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', measureHeader);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const closeMenus = () => {
    setOpenDropdown(null);
    setIsMobileMenuOpen(false);
    setMobileSection(null);
    setUserMenuOpen(false);
  };

  const handleAiLinkClick = (link) => {
    closeMenus();
    if (!isAuthenticated) {
      if (onAuthRequired) {
        onAuthRequired(link.route, link.subTab);
      } else {
        onNavigate('login');
      }
      return;
    }
    onNavigate(link.route, link.subTab);
  };

  const navigate = (route, subTab = null, anchor = null) => {
    closeMenus();
    onNavigate(route, subTab);
    if (anchor) {
      window.setTimeout(() => {
        document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 180);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openAssistant = () => {
    closeMenus();
    onOpenAiChat?.();
  };

  const donate = () => {
    closeMenus();
    onOpenDonate?.();
  };

  const openMember = () => {
    closeMenus();
    onOpenMemberModal?.();
  };

  const toggleDropdown = (name) => {
    setOpenDropdown((current) => (current === name ? null : name));
    setUserMenuOpen(false);
  };

  const isActive = (route) => activeRoute === route;
  const navButtonClass = (active) =>
    `inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[12px] font-medium tracking-wide transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E87532] cursor-pointer ${
      active ? 'text-[#F2A15C]' : 'text-[#EAE5DC]/90 hover:text-[#F2A15C]'
    }`;

  const renderDropdownLinks = (links, mobile = false) =>
    links.map((link) => (
      <button
        key={link.label}
        type="button"
        onClick={() => {
          if (link.action === 'assistant') {
            openAssistant();
            return;
          }
          if (link.route === 'ai-solutions') {
            handleAiLinkClick(link);
            return;
          }
          navigate(link.route, link.subTab);
        }}
        className={`group flex w-full items-start justify-between gap-5 rounded-xl text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E87532] cursor-pointer ${
          mobile ? 'px-3 py-3 hover:bg-white/5' : 'px-3.5 py-3 hover:bg-white/[0.06]'
        }`}
      >
        <span>
          <span className="block text-[13px] font-semibold text-[#F5F0E8] group-hover:text-[#F2A15C]">
            {link.label}
          </span>
          {link.detail && <span className="mt-0.5 block text-[11px] text-[#8E8C86]">{link.detail}</span>}
        </span>
        <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#777771] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#E87532]" />
      </button>
    ));

  const transparentHomeTop = isHome && !isScrolled && !isMobileMenuOpen;

  return (
    <header
      ref={headerRef}
      className={`${isHome ? 'fixed top-0 inset-x-0' : 'sticky top-0'} z-50 w-full text-[#F5F0E8] transition-all duration-500 ${
        transparentHomeTop
          ? 'bg-gradient-to-b from-[#070808]/75 via-[#070808]/30 to-transparent border-b border-transparent'
          : 'bg-[#070808]/88 backdrop-blur-xl border-b border-white/[0.08] shadow-[0_14px_44px_rgba(0,0,0,0.45)]'
      }`}
    >
      {/* Announcement strip — seamlessly integrated into the header */}
      <div
        className={`transition-colors duration-500 ${
          transparentHomeTop ? 'border-b border-white/[0.08] bg-transparent' : 'border-b border-white/[0.06] bg-white/[0.02]'
        }`}
      >
        <div className="mx-auto flex min-h-8 max-w-[1600px] flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-1.5 sm:px-6 lg:px-10">
          <div className="flex items-center gap-2 text-[10px] tracking-wide text-[#D5CFC4]/90 sm:text-[11px]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#E87532]" />
            <span className="font-semibold text-[#F2A15C]">80G eligible</span>
            <span className="hidden sm:inline text-[#C9C3B8]/80">
              Eligible donations qualify for 50% tax deduction under Section 80G.
            </span>
          </div>
          <div className="flex items-center gap-3 text-[10px] tracking-wide text-[#D5CFC4]/90 sm:gap-5 sm:text-[11px]">
            <a
              href={`tel:${FOUNDATION_INFO.contact.phone}`}
              className="inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-[#F2A15C]"
            >
              <Phone className="h-3 w-3 text-[#E87532]" />
              <span className="hidden sm:inline">Youth support</span>
              <span className="font-medium text-[#F5F0E8]">{FOUNDATION_INFO.contact.displayPhone}</span>
            </a>
            {onOpenCounseling && (
              <button
                type="button"
                onClick={onOpenCounseling}
                className="hidden items-center gap-1.5 whitespace-nowrap transition-colors hover:text-[#F2A15C] sm:inline-flex cursor-pointer"
              >
                <Heart className="h-3 w-3 text-[#E87532]" />
                Free counselling
              </button>
            )}
            <span className="hidden text-[#9A958D] lg:inline">IIT BHU & MNNIT alumni initiative</span>
          </div>
        </div>
      </div>

      <nav aria-label="Main navigation" className="relative">
        <div className="mx-auto flex h-[66px] max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6 lg:h-[72px] lg:px-10">
          <button
            type="button"
            onClick={() => navigate('home')}
            aria-label="Karunam home"
            className="group flex shrink-0 items-center gap-2.5 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E87532] cursor-pointer"
          >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#E87532]/45 bg-[#E87532]/[0.12] backdrop-blur-sm transition-colors group-hover:border-[#F2A15C] group-hover:bg-[#E87532]/[0.2]">
              <Heart className="h-[17px] w-[17px] fill-[#E87532]/20 text-[#E87532]" strokeWidth={1.8} />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[20px] font-semibold tracking-[-0.04em] text-[#F5F0E8]">
                Karunam<span className="text-[#E87532]">.</span>
              </span>
              <span className="mt-1 hidden text-[9px] font-medium tracking-[0.18em] text-[#C4BEB4] sm:block">
                COMPASSION IN ACTION
              </span>
            </span>
          </button>

          <div className="hidden items-center gap-0.5 min-[1360px]:flex">
            <button type="button" onClick={() => navigate('home')} className={navButtonClass(isActive('home'))}>
              Home
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown('about')}
                aria-expanded={openDropdown === 'about'}
                aria-haspopup="true"
                className={navButtonClass(isActive('about'))}
              >
                About
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${openDropdown === 'about' ? 'rotate-180 text-[#E87532]' : 'text-[#9A958D]'}`}
                />
              </button>
              {openDropdown === 'about' && (
                <div className="absolute left-0 top-full z-50 mt-2 w-64 rounded-2xl border border-white/10 bg-[#101213]/95 backdrop-blur-xl p-2 shadow-2xl animate-fadeIn">
                  {ABOUT_LINKS.map((link) => (
                    <button
                      key={link.label}
                      type="button"
                      onClick={() => navigate(link.route, link.subTab)}
                      className="w-full rounded-xl px-3.5 py-2.5 text-left text-[12px] text-[#D2CEC6] transition-colors hover:bg-white/[0.06] hover:text-[#F2A15C] cursor-pointer"
                    >
                      {link.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button type="button" onClick={() => navigate('home', null, 'impact')} className={navButtonClass(false)}>
              Our Impact
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown('ai')}
                aria-expanded={openDropdown === 'ai'}
                aria-haspopup="true"
                className={`${navButtonClass(openDropdown === 'ai' || isActive('ai-solutions'))} relative`}
              >
                <span className="absolute left-1.5 top-2 h-1.5 w-1.5 rounded-full bg-[#E87532] shadow-[0_0_8px_#E87532]" />
                <span className="pl-2">AI Solutions</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${openDropdown === 'ai' ? 'rotate-180 text-[#E87532]' : 'text-[#9A958D]'}`}
                />
              </button>
              {openDropdown === 'ai' && (
                <div className="absolute left-0 top-full z-50 mt-2 w-[320px] rounded-2xl border border-white/10 bg-[#101213]/95 backdrop-blur-xl p-2 shadow-2xl animate-fadeIn">
                  <div className="flex items-center justify-between px-3.5 pb-2 pt-2">
                    <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#E87532]">
                      Karunam Intelligence
                    </span>
                    {!isAuthenticated && (
                      <span className="rounded-full border border-[#E87532]/30 bg-[#E87532]/10 px-2 py-0.5 text-[9px] font-semibold text-[#F2A15C]">
                        Sign in required
                      </span>
                    )}
                  </div>
                  {renderDropdownLinks(AI_LINKS)}
                </div>
              )}
            </div>

            <button type="button" onClick={() => navigate('get-involved')} className={navButtonClass(isActive('get-involved'))}>
              Get Involved
            </button>
            <button type="button" onClick={() => navigate('assistance')} className={navButtonClass(isActive('assistance'))}>
              Get Assistance
            </button>
            <button type="button" onClick={() => navigate('mentors')} className={navButtonClass(isActive('mentors'))}>
              Find a Mentor
            </button>
            <button type="button" onClick={() => navigate('contact')} className={navButtonClass(isActive('contact'))}>
              Contact
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen((open) => !open);
                    setOpenDropdown(null);
                  }}
                  title={`Signed in as ${currentUser?.full_name || 'Member'}`}
                  className="hidden h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] backdrop-blur-md px-3 text-[11px] font-medium text-[#F5F0E8] transition-colors hover:border-[#E87532]/60 hover:text-[#F2A15C] sm:inline-flex cursor-pointer"
                >
                  <UserCheck className="h-3.5 w-3.5 text-[#F2A15C]" />
                  <span className="max-w-[84px] truncate">{currentUser?.full_name?.split(' ')[0] || 'Account'}</span>
                  <ChevronDown className={`h-3 w-3 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-2xl border border-white/10 bg-[#101213]/95 backdrop-blur-xl p-2 shadow-2xl animate-fadeIn">
                    <div className="border-b border-white/10 px-3.5 py-2.5">
                      <p className="truncate text-xs font-bold text-[#F5F0E8]">{currentUser?.full_name}</p>
                      <p className="truncate text-[10px] text-[#8E8C86]">{currentUser?.email}</p>
                      <span className="mt-1.5 inline-block rounded-full border border-[#E87532]/30 bg-[#E87532]/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#F2A15C]">
                        {currentUser?.role || 'user'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('ai-solutions', 'assistance')}
                      className="mt-1 flex w-full items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-[12px] text-[#D2CEC6] transition-colors hover:bg-white/[0.06] hover:text-[#F2A15C] cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#E87532]" /> AI Solutions Hub
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onOpenMemberModal?.();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-[12px] text-[#D2CEC6] transition-colors hover:bg-white/[0.06] hover:text-[#F2A15C] cursor-pointer"
                    >
                      <User className="h-3.5 w-3.5" /> Community Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onLogout?.();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-[12px] text-rose-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300 cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate('login')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.04] backdrop-blur-md px-3.5 text-[11px] font-medium text-[#F5F0E8] transition-all hover:border-[#E87532]/60 hover:text-[#F2A15C] cursor-pointer"
                >
                  <LogIn className="h-3.5 w-3.5 text-[#E87532]" />
                  <span>Sign In</span>
                </button>
              </div>
            )}

            {onOpenAiChat && (
              <button
                type="button"
                onClick={openAssistant}
                title="Open Karunam AI assistant"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E87532]/55 bg-[#E87532]/[0.14] backdrop-blur-md px-3 text-[11px] font-semibold text-[#F2A15C] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E87532] hover:bg-[#E87532]/[0.24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E87532] cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Ask AI</span>
              </button>
            )}

            <button
              type="button"
              onClick={donate}
              aria-label="Support Our Mission"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#E87532] to-[#F2A15C] px-3.5 text-[10px] font-bold text-[#070808] shadow-[0_6px_24px_rgba(232,117,50,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F0E8] sm:px-4 sm:text-[11px] cursor-pointer"
            >
              <Heart className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Support Our Mission</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen((open) => !open);
                setOpenDropdown(null);
              }}
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMobileMenuOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/[0.04] backdrop-blur-md text-[#EAE5DC] transition-colors hover:border-[#E87532]/60 hover:text-[#F2A15C] min-[1360px]:hidden cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="absolute inset-x-0 top-full z-50 max-h-[calc(100vh-7rem)] overflow-y-auto border-b border-white/10 bg-[#0A0B0C]/98 backdrop-blur-2xl px-4 pb-6 pt-3 shadow-2xl animate-fadeIn min-[1360px]:hidden sm:px-6">
            <div className="mx-auto flex max-w-3xl flex-col">
              <button type="button" onClick={() => navigate('home')} className="mobile-nav-link">
                Home
              </button>

              <button
                type="button"
                onClick={() => setMobileSection((value) => (value === 'about' ? null : 'about'))}
                aria-expanded={mobileSection === 'about'}
                className="mobile-nav-link justify-between"
              >
                About
                <ChevronDown className={`h-4 w-4 transition-transform ${mobileSection === 'about' ? 'rotate-180 text-[#E87532]' : ''}`} />
              </button>
              {mobileSection === 'about' && (
                <div className="mb-2 ml-3 border-l border-[#E87532]/35 pl-2">
                  {ABOUT_LINKS.map((link) => (
                    <button
                      key={link.label}
                      type="button"
                      onClick={() => navigate(link.route, link.subTab)}
                      className="block w-full rounded-lg px-3 py-2.5 text-left text-[12px] text-[#B9B5AD] hover:text-[#F2A15C]"
                    >
                      {link.label}
                    </button>
                  ))}
                </div>
              )}

              <button type="button" onClick={() => navigate('home', null, 'impact')} className="mobile-nav-link">
                Our Impact
              </button>
              <button
                type="button"
                onClick={() => setMobileSection((value) => (value === 'ai' ? null : 'ai'))}
                aria-expanded={mobileSection === 'ai'}
                className="mobile-nav-link justify-between text-[#F2A15C]"
              >
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="h-4 w-4" /> AI Solutions
                </span>
                <ChevronDown className={`h-4 w-4 transition-transform ${mobileSection === 'ai' ? 'rotate-180' : ''}`} />
              </button>
              {mobileSection === 'ai' && (
                <div className="mb-2 ml-3 border-l border-[#E87532]/35 pl-2">{renderDropdownLinks(AI_LINKS, true)}</div>
              )}
              <button type="button" onClick={() => navigate('get-involved')} className="mobile-nav-link">
                Get Involved
              </button>
              <button type="button" onClick={() => navigate('assistance')} className="mobile-nav-link">
                Get Assistance
              </button>
              <button type="button" onClick={() => navigate('mentors')} className="mobile-nav-link">
                Find a Mentor
              </button>
              <button type="button" onClick={() => navigate('contact')} className="mobile-nav-link">
                Contact
              </button>

              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-4">
                {isAuthenticated ? (
                  <>
                    <button
                      type="button"
                      onClick={openMember}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 py-3 text-xs font-medium text-[#D2CEC6]"
                    >
                      <UserCheck className="h-4 w-4 text-[#F2A15C]" />
                      {currentUser?.full_name?.split(' ')[0] || 'Profile'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closeMenus();
                        onLogout?.();
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 py-3 text-xs font-semibold text-rose-300"
                    >
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => navigate('login')}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 py-3 text-xs font-medium text-[#D2CEC6]"
                    >
                      <LogIn className="h-4 w-4 text-[#F2A15C]" /> Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('register')}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E87532]/50 bg-[#E87532]/[0.12] py-3 text-xs font-semibold text-[#F2A15C]"
                    >
                      <User className="h-4 w-4" /> Register
                    </button>
                  </>
                )}
              </div>
              <a
                href={`tel:${FOUNDATION_INFO.contact.phone}`}
                className="mt-4 inline-flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-[#A5A5A0] hover:text-[#F2A15C]"
              >
                <Phone className="h-3.5 w-3.5 text-[#E87532]" />
                Youth support · {FOUNDATION_INFO.contact.displayPhone}
              </a>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
