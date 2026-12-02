import { useEffect, useState, useCallback } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import DonationModal from './components/DonationModal';
import CounselingModal from './components/CounselingModal';
import FloatingActions from './components/FloatingActions';
import KarunamAIAssistant from './components/KarunamAIAssistant';
import MemberProfileModal from './components/MemberProfileModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ActivitiesPage from './pages/ActivitiesPage';
import GetInvolvedPage from './pages/GetInvolvedPage';
import ContactPage from './pages/ContactPage';
import AdminPage from './pages/AdminPage';
import MentorPage from './pages/MentorPage';
import AssistancePage from './pages/AssistancePage';
import BeneficiaryPage from './pages/BeneficiaryPage';
import VolunteerPage from './pages/VolunteerPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import AiSolutionsPage from './pages/AiSolutionsPage';
import { apiService } from './services/api';

const TITLES = {
  home: 'Karunam Welfare Foundation — Compassion in Action',
  about: 'About Us | Karunam Welfare Foundation',
  activities: 'Our Activities & 4 Quotients | Karunam Welfare Foundation',
  'get-involved': 'Get Involved & Volunteer | Karunam Welfare Foundation',
  contact: 'Contact & 24/7 Helpline | Karunam Welfare Foundation',
  admin: 'Admin Intelligence Portal | Karunam Welfare Foundation',
  mentors: 'MentorMatch — Personalized Mentor Recommendations',
  assistance: 'Request Social Assistance | Karunam Welfare Foundation',
  beneficiary: 'My Assistance | Karunam Welfare Foundation',
  volunteer: 'Volunteer Workspace | Karunam Welfare Foundation',
  login: 'Sign In | Karunam Welfare Foundation',
  register: 'Create Account | Karunam Welfare Foundation',
  'ai-solutions': 'AI Solutions | Karunam Welfare Foundation',
  'reset-password': 'Reset Password | Karunam Welfare Foundation',
};

const VALID_ROUTES = [
  'home',
  'about',
  'activities',
  'get-involved',
  'contact',
  'admin',
  'mentors',
  'assistance',
  'beneficiary',
  'volunteer',
  'login',
  'register',
  'ai-solutions',
  'reset-password',
];

function getRouteState() {
  const cleanHash = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  const parts = cleanHash.split('/');
  const nextRoute = VALID_ROUTES.includes(parts[0]) ? parts[0] : 'home';
  return { route: nextRoute, subTab: parts[1] || null };
}

function AppShell() {
  const { user: currentUser, isAuthenticated, loading: authLoading, logout } = useAuth();

  const initialRoute = getRouteState();
  const [route, setRoute] = useState(initialRoute.route);
  const [subTab, setSubTab] = useState(initialRoute.subTab);
  const [donateOpen, setDonateOpen] = useState(false);
  const [donateCause, setDonateCause] = useState(null);
  const [donateAmount, setDonateAmount] = useState(null);
  const [counselingOpen, setCounselingOpen] = useState(false);

  // Karunam AI & Community Member State
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [currentMember, setCurrentMember] = useState(null);

  // Return destination after login/register
  const [returnTo, setReturnTo] = useState(() => sessionStorage.getItem('karunam_return_to') || null);

  useEffect(() => {
    const handleHashChange = () => {
      const next = getRouteState();
      setRoute(next.route);
      setSubTab(next.subTab);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Load existing community member profile on mount or when user logs in
  useEffect(() => {
    const email = currentUser?.email || localStorage.getItem('karunam_member_email');
    const savedToken = localStorage.getItem('karunam_member_token');
    if (email) {
      apiService
        .getMemberProfile(email, savedToken)
        .then((res) => {
          if (res && res.member) {
            setCurrentMember(res.member);
          }
        })
        .catch(() => {});
    }
  }, [currentUser]);

  useEffect(() => {
    document.title = TITLES[route] || TITLES.home;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [route, subTab]);

  const navigate = useCallback((nextRoute, nextSubTab = null) => {
    setRoute(nextRoute);
    setSubTab(nextSubTab);
    window.location.hash = `/${nextRoute}${nextSubTab ? `/${nextSubTab}` : ''}`;
  }, []);

  const requireAuth = useCallback(
    (targetRoute, targetSubTab = null) => {
      if (authLoading) return false;
      if (!isAuthenticated) {
        const dest = `${targetRoute}${targetSubTab ? `/${targetSubTab}` : ''}`;
        setReturnTo(dest);
        sessionStorage.setItem('karunam_return_to', dest);
        navigate('login');
        return false;
      }
      return true;
    },
    [authLoading, isAuthenticated, navigate]
  );

  // Enforce route guard if user visits #/ai-solutions directly while signed out
  useEffect(() => {
    if (route === 'ai-solutions' && !authLoading && !isAuthenticated) {
      requireAuth('ai-solutions', subTab || 'assistance');
    }
  }, [route, subTab, authLoading, isAuthenticated, requireAuth]);

  const openDonate = (cause = null, amount = null) => {
    setDonateCause(cause);
    setDonateAmount(amount);
    setDonateOpen(true);
  };

  const openCounseling = () => {
    setCounselingOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#070808] text-[#F5F0E8] flex flex-col justify-between selection:bg-[#E87532] selection:text-[#070808]">
      {/* Navigation Bar (hidden in admin view) */}
      {route !== 'admin' && (
        <Navbar
          activeRoute={route}
          isHome={route === 'home'}
          isAuthenticated={isAuthenticated}
          currentUser={currentUser || null}
          currentMember={currentMember}
          onNavigate={navigate}
          onOpenDonate={() => openDonate()}
          onOpenCounseling={openCounseling}
          onOpenAiChat={() => setAiChatOpen(true)}
          onOpenMemberModal={() => setMemberModalOpen(true)}
          onAuthRequired={(targetRoute, targetSubTab) => requireAuth(targetRoute, targetSubTab)}
          onLogout={async () => {
            await logout();
            localStorage.removeItem('karunam_member_email');
            localStorage.removeItem('karunam_member_token');
            setCurrentMember(null);
            if (route === 'ai-solutions') {
              navigate('home');
            }
          }}
        />
      )}

      <div className="flex-1">
        {route === 'home' && (
          <HomePage
            onNavigate={navigate}
            onOpenDonate={openDonate}
            onOpenCounseling={openCounseling}
            onRequireAi={(sub) => {
              if (requireAuth('ai-solutions', sub)) {
                navigate('ai-solutions', sub);
              }
            }}
          />
        )}
        {route === 'about' && <AboutPage subTab={subTab} onOpenDonate={openDonate} />}
        {route === 'activities' && <ActivitiesPage onOpenDonate={openDonate} />}
        {route === 'get-involved' && <GetInvolvedPage onOpenDonate={openDonate} />}
        {route === 'contact' && <ContactPage onOpenCounseling={openCounseling} />}
        {route === 'mentors' && <MentorPage />}
        {route === 'assistance' && <AssistancePage />}
        {route === 'beneficiary' && <BeneficiaryPage />}
        {route === 'volunteer' && <VolunteerPage />}
        {route === 'login' && <LoginPage onNavigate={navigate} returnTo={returnTo} />}
        {route === 'register' && <RegisterPage onNavigate={navigate} returnTo={returnTo} />}
        {route === 'reset-password' && <ResetPasswordPage onNavigate={navigate} />}
        {route === 'ai-solutions' && (
          <AiSolutionsPage
            activeTab={subTab}
            onNavigate={navigate}
            requireAuth={requireAuth}
            onOpenAiChat={() => setAiChatOpen(true)}
          />
        )}
        {route === 'admin' && (
          <AdminPage initialTab={subTab} onExit={() => navigate('home')} />
        )}
      </div>

      {/* Footer (hidden in admin view) */}
      {route !== 'admin' && (
        <Footer onNavigate={navigate} onOpenDonate={() => openDonate()} />
      )}

      {/* Global Modals */}
      <DonationModal
        isOpen={donateOpen}
        targetCause={donateCause}
        initialAmount={donateAmount}
        onClose={() => {
          setDonateOpen(false);
          setDonateCause(null);
          setDonateAmount(null);
        }}
      />

      <CounselingModal isOpen={counselingOpen} onClose={() => setCounselingOpen(false)} />

      {/* Community Member CRM Modal */}
      <MemberProfileModal
        isOpen={memberModalOpen}
        onClose={() => setMemberModalOpen(false)}
        currentMember={currentMember}
        currentUser={currentUser}
        onNavigate={navigate}
        onMemberUpdated={(member) => setCurrentMember(member)}
      />

      {/* Karunam AI Assistant Modal / Drawer */}
      <KarunamAIAssistant
        isOpen={aiChatOpen}
        onClose={() => setAiChatOpen(false)}
        onNavigate={(targetPage, sub) => {
          navigate(targetPage, sub);
        }}
        onOpenDonate={(cause, amount) => openDonate(cause, amount)}
        onOpenCounseling={openCounseling}
        currentMember={currentMember}
        onOpenMemberModal={() => setMemberModalOpen(true)}
      />

      {/* Floating Helpline, WhatsApp & Karunam AI Launcher */}
      {route !== 'admin' && (
        <FloatingActions
          onOpenCounseling={openCounseling}
          onOpenDonate={() => openDonate()}
          onOpenAiChat={() => setAiChatOpen(true)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ToastProvider>
  );
}
