import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import DonationModal from './components/DonationModal';
import CounselingModal from './components/CounselingModal';
import FloatingActions from './components/FloatingActions';
import KarunamAIAssistant from './components/KarunamAIAssistant';
import MemberProfileModal from './components/MemberProfileModal';
import { ToastProvider } from './components/Toast';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ActivitiesPage from './pages/ActivitiesPage';
import GetInvolvedPage from './pages/GetInvolvedPage';
import ContactPage from './pages/ContactPage';
import AdminPage from './pages/AdminPage';
import MentorPage from './pages/MentorPage';
import { apiService } from './services/api';

const TITLES = {
  home: 'Karunam Welfare Foundation — Compassion in Action',
  about: 'About Us | Karunam Welfare Foundation',
  activities: 'Our Activities & 4 Quotients | Karunam Welfare Foundation',
  'get-involved': 'Get Involved & Volunteer | Karunam Welfare Foundation',
  contact: 'Contact & 24/7 Helpline | Karunam Welfare Foundation',
  admin: 'Admin Intelligence Portal | Karunam Welfare Foundation',
  mentors: 'MentorMatch — Personalized Mentor Recommendations',
};

export default function App() {
  const getRouteState = () => {
    const parts = window.location.hash.replace(/^#\/?/, '').split('/');
    const nextRoute = ['home', 'about', 'activities', 'get-involved', 'contact', 'admin', 'mentors'].includes(parts[0])
      ? parts[0]
      : 'home';
    return { route: nextRoute, subTab: parts[1] || null };
  };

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

  useEffect(() => {
    const handleHashChange = () => {
      const next = getRouteState();
      setRoute(next.route);
      setSubTab(next.subTab);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Load existing member session on mount
  useEffect(() => {
    const savedEmail = localStorage.getItem('karunam_member_email');
    const savedToken = localStorage.getItem('karunam_member_token');
    if (savedEmail) {
      apiService.getMemberProfile(savedEmail, savedToken)
        .then((res) => {
          if (res && res.member) {
            setCurrentMember(res.member);
          }
        })
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    document.title = TITLES[route] || TITLES.home;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [route, subTab]);

  const navigate = (nextRoute, nextSubTab = null) => {
    setRoute(nextRoute);
    setSubTab(nextSubTab);
    window.location.hash = `/${nextRoute}${nextSubTab ? `/${nextSubTab}` : ''}`;
  };

  const openDonate = (cause = null, amount = null) => {
    setDonateCause(cause);
    setDonateAmount(amount);
    setDonateOpen(true);
  };

  const openCounseling = () => {
    setCounselingOpen(true);
  };

  return (
    <ToastProvider>
      <div className="min-h-screen bg-stone-50 text-slate-900 flex flex-col justify-between selection:bg-indigo-600 selection:text-white">
        
        {/* Navigation Bar (hidden in admin view) */}
        {route !== 'admin' && (
          <Navbar 
            activeRoute={route} 
            onNavigate={navigate} 
            onOpenDonate={() => openDonate()} 
            onOpenCounseling={openCounseling}
            onOpenAiChat={() => setAiChatOpen(true)}
            onOpenMemberModal={() => setMemberModalOpen(true)}
            currentMember={currentMember}
          />
        )}
        
        <div className="flex-1">
          {route === 'home' && (
            <HomePage 
              onNavigate={navigate} 
              onOpenDonate={openDonate} 
              onOpenCounseling={openCounseling} 
            />
          )}
          {route === 'about' && (
            <AboutPage 
              subTab={subTab} 
              onOpenDonate={openDonate} 
            />
          )}
          {route === 'activities' && (
            <ActivitiesPage 
              onOpenDonate={openDonate} 
            />
          )}
          {route === 'get-involved' && (
            <GetInvolvedPage 
              onOpenDonate={openDonate} 
            />
          )}
          {route === 'contact' && (
            <ContactPage 
              onOpenCounseling={openCounseling} 
            />
          )}
          {route === 'mentors' && <MentorPage />}
          {route === 'admin' && (
            <AdminPage 
              onExit={() => navigate('home')} 
            />
          )}
        </div>

        {/* Footer (hidden in admin view) */}
        {route !== 'admin' && (
          <Footer 
            onNavigate={navigate} 
            onOpenDonate={() => openDonate()} 
          />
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

        <CounselingModal 
          isOpen={counselingOpen} 
          onClose={() => setCounselingOpen(false)} 
        />

        {/* Community Member CRM Modal */}
        <MemberProfileModal
          isOpen={memberModalOpen}
          onClose={() => setMemberModalOpen(false)}
          currentMember={currentMember}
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
    </ToastProvider>
  );
}
