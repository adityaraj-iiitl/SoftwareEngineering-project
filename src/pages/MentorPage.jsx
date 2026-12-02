import { useState } from 'react';
import SelectField from '../components/SelectField';
import PageHero from '../components/PageHero';
import { colleges, branches, careerGoals, years, techSkills, interests, industries, mentorshipNeeds } from '../constants/mentorOptions';
import { ArrowRight, Bookmark, BriefcaseBusiness, CheckCircle2, Heart, Loader2, UserRound } from 'lucide-react';
import { apiService } from '../services/api';
import { useToast } from '../components/Toast';

const blankProfile = {
  name: '',
  college: '',
  branch: '',
  career_goal: '',
  year: '',
  skills: [],
  interests: [],
  target_industries: [],
  mentorship_needs: [],
  challenges: [],
  projects: [],
  internships: [],
  target_companies: [],
};

export default function MentorPage() {
  const { addToast } = useToast();
  const [profile, setProfile] = useState(blankProfile);
  const [studentProfileId, setStudentProfileId] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState([]);
  const [requested, setRequested] = useState([]);

  const hasProfileSignal = () => (
    Boolean(profile.college) ||
    Boolean(profile.branch) ||
    Boolean(profile.career_goal) ||
    Boolean(profile.year) ||
    profile.skills.length > 0 ||
    profile.interests.length > 0 ||
    profile.target_industries.length > 0 ||
    profile.mentorship_needs.length > 0
  );

  const findMentors = async () => {
    if (!hasProfileSignal()) {
      setError('Please choose at least one field (such as Career Goal, Skills, Interests, or Mentorship Needs) to generate tailored mentor matches.');
      return;
    }

    setLoading(true);
    setHasSearched(true);
    setError('');
    setRecommendations([]);
    try {
      const savedProfile = await apiService.createStudentProfile(profile);
      if (savedProfile?.id) {
        setStudentProfileId(savedProfile.id);
      }
      const response = await apiService.getMentorRecommendations(profile);
      setRecommendations(response.recommendations || []);
    } catch (requestError) {
      setError(requestError.message || 'Unable to load mentor recommendations.');
    } finally {
      setLoading(false);
    }
  };

  const toggleSaved = async (mentor) => {
    const isSaved = saved.includes(mentor.id);
    setSaved((current) => (isSaved ? current.filter((id) => id !== mentor.id) : [...current, mentor.id]));
    try {
      await apiService.submitMentorFeedback({
        student_profile_id: studentProfileId,
        mentor_id: mentor.id,
        saved: !isSaved,
        useful: true,
        status: !isSaved ? 'saved' : 'viewed',
      });
      setError('');
      addToast(!isSaved ? `Saved ${mentor.name} to your mentor list.` : `Removed ${mentor.name} from saved mentors.`, 'info');
    } catch (requestError) {
      setSaved((current) => (isSaved ? [...current, mentor.id] : current.filter((id) => id !== mentor.id)));
      setError(requestError.message || 'Unable to save this mentor.');
    }
  };

  const requestMentorship = async (mentor) => {
    try {
      await apiService.submitMentorFeedback({
        student_profile_id: studentProfileId,
        mentor_id: mentor.id,
        useful: true,
        status: 'requested',
      });
      setRequested((current) => (current.includes(mentor.id) ? current : [...current, mentor.id]));
      setError('');
      addToast(`Mentorship request recorded for ${mentor.name}.`, 'success');
    } catch (requestError) {
      setError(requestError.message || 'Unable to submit your mentorship request.');
    }
  };

  return (
    <main className="min-h-screen bg-[#070808] text-[#F5F0E8]">
      <PageHero
        variant="mentors"
        eyebrow="AI mentor matching"
        title="Find the mentor for your next goal."
        subtitle="Share your profile and receive ranked recommendations based on skills, career goals, experience, and mentorship needs."
      />

      <section className="mx-auto grid max-w-[1440px] gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[380px_minmax(0,1fr)] lg:px-8">
        <aside className="h-fit rounded-3xl border border-white/10 bg-[#111314] p-6 shadow-sm">
          <div className="flex items-center gap-3 border-b border-white/10 pb-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E87532]/30 bg-[#E87532]/15 text-[#F2A15C]">
              <UserRound className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-[#F5F0E8]">Student profile</p>
              <p className="text-xs text-[#A5A39C]">Edit details and find matches</p>
            </div>
          </div>
          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-[#C7C2B8]">Name (optional)</span>
              <input
                type="text"
                placeholder="e.g. Aarav Verma"
                value={profile.name}
                onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-xl border border-white/14 bg-[#0b0c0d] px-3.5 py-2.5 text-sm text-[#F5F0E8] outline-none"
              />
            </label>

            <SelectField
              label="College / Institution"
              options={colleges}
              isMulti={false}
              value={profile.college}
              onChange={(val) => setProfile((p) => ({ ...p, college: val }))}
              placeholder="Select college"
              allowOther={true}
            />

            <SelectField
              label="Branch"
              options={branches}
              isMulti={false}
              value={profile.branch}
              onChange={(val) => setProfile((p) => ({ ...p, branch: val }))}
              placeholder="Select branch"
              allowOther={true}
            />

            <SelectField
              label="Career Goal"
              options={careerGoals}
              isMulti={false}
              value={profile.career_goal}
              onChange={(val) => setProfile((p) => ({ ...p, career_goal: val }))}
              placeholder="Select career goal"
              allowOther={true}
            />

            <SelectField
              label="Year / Stage"
              options={years}
              isMulti={false}
              value={profile.year}
              onChange={(val) => setProfile((p) => ({ ...p, year: val }))}
              placeholder="Select year"
            />

            <SelectField
              label="Technical Skills"
              options={techSkills}
              isMulti={true}
              value={profile.skills}
              onChange={(val) => setProfile((p) => ({ ...p, skills: val }))}
              placeholder="Select skills"
              allowOther={true}
            />

            <SelectField
              label="Interests"
              options={interests}
              isMulti={true}
              value={profile.interests}
              onChange={(val) => setProfile((p) => ({ ...p, interests: val }))}
              placeholder="Select interests"
              allowOther={true}
            />

            <SelectField
              label="Target Industries"
              options={industries}
              isMulti={true}
              value={profile.target_industries}
              onChange={(val) => setProfile((p) => ({ ...p, target_industries: val }))}
              placeholder="Select industries"
              allowOther={true}
            />

            <SelectField
              label="Mentorship Needs"
              options={mentorshipNeeds}
              isMulti={true}
              value={profile.mentorship_needs}
              onChange={(val) => setProfile((p) => ({ ...p, mentorship_needs: val }))}
              placeholder="Select mentorship needs"
              allowOther={true}
            />
          </div>

          <button
            type="button"
            onClick={findMentors}
            disabled={loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E87532] to-[#F2A15C] px-4 py-3 text-sm font-bold text-[#070808] shadow-lg shadow-[#E87532]/20 transition-all hover:brightness-110 disabled:cursor-wait disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Finding matches...</span>
              </>
            ) : (
              <>
                <span>Find my mentors</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </aside>

        <div className="min-w-0">
          {error && (
            <div role="alert" className="mb-5 rounded-2xl border border-rose-500/35 bg-rose-950/30 px-5 py-4 text-sm text-rose-200">
              {error}
            </div>
          )}

          {loading && (
            <div className="rounded-3xl border border-white/10 bg-[#111314] px-8 py-16 text-center">
              <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#E87532]" />
              <h2 className="mt-5 text-xl font-bold text-[#F5F0E8]">Analyzing mentor compatibility...</h2>
              <p className="mt-2 text-sm text-[#A5A39C]">
                Comparing your skills, goals, and mentorship needs against active alumni and industry mentors.
              </p>
            </div>
          )}

          {!loading && !error && recommendations.length === 0 && (
            <div className="rounded-3xl border border-dashed border-white/15 bg-[#111314] px-8 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#181B1E] text-[#F2A15C]">
                <BriefcaseBusiness className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-xl font-bold text-[#F5F0E8]">
                {hasSearched ? 'No matching mentors found' : 'Your recommendations will appear here'}
              </h2>
              <p className="mt-2 text-sm text-[#A5A39C]">
                {hasSearched
                  ? 'Try broadening your selected skills, interests, or career goals and search again.'
                  : 'Complete your profile and run the RAG-powered matching engine.'}
              </p>
            </div>
          )}

          <div className="space-y-5">
            {recommendations.map((item) => {
              const mentor = item.mentor;
              const isSaved = saved.includes(mentor.id);
              const isRequested = requested.includes(mentor.id);
              return (
                <article key={mentor.id} className="rounded-3xl border border-white/10 bg-[#111314] p-6 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#E87532] text-lg font-bold text-[#080909]">
                        {mentor.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-xl font-bold text-[#F5F0E8]">{mentor.name}</h2>
                          {mentor.is_demo && (
                            <span className="rounded-full border border-[#E87532]/30 bg-[#E87532]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#F2A15C]">
                              DEMO PROFILE
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-[#A5A39C]">
                          {mentor.current_company || 'Independent professional'} • {mentor.experience_years} years
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-extrabold text-[#F2A15C]">{item.match_percentage}%</p>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#8F8D87]">match</p>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-6 text-[#D3CEC5]">
                    {item.explanation || 'This match is ranked from the mentor profile data and the profile match scores below.'}
                  </p>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4">
                      <p className="text-xs font-bold text-emerald-300">Why this mentor</p>
                      <ul className="mt-2 space-y-1.5">
                        {item.reasons.map((reason) => (
                          <li key={reason} className="flex gap-2 text-xs text-[#D3CEC5]">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                            {reason}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-[#0B0C0D] p-4">
                      <p className="text-xs font-bold text-[#C7C2B8]">Potential gaps</p>
                      <p className="mt-2 text-xs text-[#A5A39C]">
                        {item.limitations.length ? item.limitations.join('. ') : 'No major gaps identified from the stored profile.'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {mentor.technical_skills.slice(0, 7).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-white/12 bg-[#0B0C0D] px-2.5 py-1 text-xs font-semibold text-[#C7C2B8]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => toggleSaved(mentor)}
                      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                        isSaved
                          ? 'border-[#E87532]/50 bg-[#E87532]/15 text-[#F2A15C]'
                          : 'border-white/15 bg-[#0B0C0D] text-[#D3CEC5] hover:border-[#E87532]/40 hover:text-[#F2A15C]'
                      }`}
                    >
                      {isSaved ? <Heart className="h-4 w-4 fill-current" /> : <Bookmark className="h-4 w-4" />}
                      {isSaved ? 'Saved' : 'Save mentor'}
                    </button>
                    <button
                      type="button"
                      onClick={() => requestMentorship(mentor)}
                      disabled={isRequested}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                        isRequested
                          ? 'cursor-default border border-emerald-500/40 bg-emerald-600/20 text-emerald-300'
                          : 'bg-[#E87532] text-[#070808] hover:bg-[#F2A15C] cursor-pointer'
                      }`}
                    >
                      {isRequested ? 'Request recorded' : 'Request mentorship'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
