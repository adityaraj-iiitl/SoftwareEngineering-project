import { useState } from 'react';
import SelectField from '../components/SelectField';
import { colleges, branches, careerGoals, years, techSkills, interests, industries, mentorshipNeeds } from '../constants/mentorOptions';
import { ArrowRight, Bookmark, BriefcaseBusiness, CheckCircle2, Heart, Sparkles, UserRound } from 'lucide-react';
import { apiService } from '../services/api';

const blankProfile = {
  name: '',
  college: '',
  branch: '',
  career_goal: '',
  year: 2,
  skills: [],
  interests: [],
  target_industries: [],
  mentorship_needs: [],
  challenges: [],
  projects: [],
  internships: [],
  target_companies: [],
};
  name: '',
  college: [],
  branch: [],
  career_goal: [],
  year: 2,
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
  const [profile, setProfile] = useState(blankProfile);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState([]);


    setProfile((current) => ({ ...current, [field]: value.split(',').map((item) => item.trim()).filter(Boolean) }));
  };

  const findMentors = async () => {
    setLoading(true);
    setError('');
    setRecommendations([]);
    try {
      await apiService.createStudentProfile(profile);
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
    setSaved((current) => isSaved ? current.filter((id) => id !== mentor.id) : [...current, mentor.id]);
    await apiService.submitMentorFeedback({
      mentor_id: mentor.id,
      saved: !isSaved,
      useful: true,
      status: 'saved',
    }).catch(() => {});
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="border-b border-slate-200 bg-gradient-to-br from-white via-indigo-50/40 to-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-3 py-1 text-xs font-bold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" /> AI mentor matching
            </span>
            <h1 className="mt-5 text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-950">
              Find the mentor for your next goal.
            </h1>
            <p className="mt-4 text-lg text-slate-600">
              Share your profile and receive ranked recommendations based on skills, career goals, experience, and mentorship needs.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid lg:grid-cols-[380px_minmax(0,1fr)] gap-8">
        <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm h-fit">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
              <UserRound className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-slate-900">Student profile</p>
              <p className="text-xs text-slate-500">Edit details and find matches</p>
            </div>
          </div>
          <div className="mt-5 space-y-4">
        {/* Name (optional) */}
        <label className="block">
          <span className="mb-1.5 block text-xs font-bold text-slate-600">Name (optional)</span>
          <input
            type="text"
            value={profile.name}
            onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          />
        </label>
        {/* College */}
        <SelectField
          label="College / Institution"
          options={colleges}
          isMulti={false}
          value={profile.college}
          onChange={val => setProfile(p => ({ ...p, college: val }))}
          placeholder="Select college"
          allowOther={true}
        />
        {/* Branch */}
        <SelectField
          label="Branch"
          options={branches}
          isMulti={false}
          value={profile.branch}
          onChange={val => setProfile(p => ({ ...p, branch: val }))}
          placeholder="Select branch"
          allowOther={true}
        />
        {/* Career Goal */}
        <SelectField
          label="Career Goal"
          options={careerGoals}
          isMulti={false}
          value={profile.career_goal}
          onChange={val => setProfile(p => ({ ...p, career_goal: val }))}
          placeholder="Select career goal"
          allowOther={true}
        />
        {/* Year */}
        <SelectField
          label="Year"
          options={years}
          isMulti={false}
          value={profile.year}
          onChange={val => setProfile(p => ({ ...p, year: Number(val) }))}
          placeholder="Select year"
        />
        {/* Technical Skills */}
        <SelectField
          label="Technical Skills"
          options={techSkills}
          isMulti={true}
          value={profile.skills}
          onChange={val => setProfile(p => ({ ...p, skills: val }))}
          placeholder="Select skills"
          allowOther={true}
        />
        {/* Interests */}
        <SelectField
          label="Interests"
          options={interests}
          isMulti={true}
          value={profile.interests}
          onChange={val => setProfile(p => ({ ...p, interests: val }))}
          placeholder="Select interests"
          allowOther={true}
        />
        {/* Target Industries */}
        <SelectField
          label="Target Industries"
          options={industries}
          isMulti={true}
          value={profile.target_industries}
          onChange={val => setProfile(p => ({ ...p, target_industries: val }))}
          placeholder="Select industries"
          allowOther={true}
        />
        {/* Mentorship Needs */}
        <SelectField
          label="Mentorship Needs"
          options={mentorshipNeeds}
          isMulti={true}
          value={profile.mentorship_needs}
          onChange={val => setProfile(p => ({ ...p, mentorship_needs: val }))}
          placeholder="Select mentorship needs"
          allowOther={true}
        />
      </div>
            {[
              ['Name (optional)', 'name', 'text'],
              ['College', 'college', 'text'],
              ['Branch', 'branch', 'text'],
              ['Career goal', 'career_goal', 'text'],
            ].map(([label, field, type]) => (
              <label key={field} className="block">
                <span className="mb-1.5 block text-xs font-bold text-slate-600">{label}</span>
                <input
                  type={type}
                  value={profile[field]}
                  onChange={(event) => setProfile((current) => ({ ...current, [field]: event.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
              </label>
            ))}
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-600">Year</span>
              <select value={profile.year} onChange={(event) => setProfile((current) => ({ ...current, year: Number(event.target.value) }))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm">
                {[1, 2, 3, 4, 5].map((year) => <option key={year} value={year}>Year {year}</option>)}
              </select>
            </label>
            {[
              ['Technical skills', 'skills'],
              ['Interests', 'interests'],
              ['Target industries', 'target_industries'],
              ['Mentorship needs', 'mentorship_needs'],
            ].map(([label, field]) => (
              <label key={field} className="block">
                <span className="mb-1.5 block text-xs font-bold text-slate-600">{label}</span>
                <input
                  value={profile[field].join(', ')}
                  onChange={(event) => setList(field, event.target.value)}
                  placeholder="Separate with commas"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
              </label>
            ))}
            <button onClick={findMentors} disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 disabled:opacity-60">
              {loading ? 'Finding matches...' : 'Find my mentors'} <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </aside>

        <div>
          {error && <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">{error}</div>}
          {!loading && !error && recommendations.length === 0 && (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-8 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                <BriefcaseBusiness className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-xl font-bold text-slate-900">Your recommendations will appear here</h2>
              <p className="mt-2 text-sm text-slate-500">Complete your profile and run the RAG-powered matching engine.</p>
            </div>
          )}
          <div className="space-y-5">
            {recommendations.map((item) => {
              const mentor = item.mentor;
              const isSaved = saved.includes(mentor.id);
              return (
                <article key={mentor.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-700 to-slate-900 text-lg font-bold text-white">
                        {mentor.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-xl font-bold text-slate-900">{mentor.name}</h2>
                          {mentor.is_demo && <span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">DEMO PROFILE</span>}
                        </div>
                        <p className="mt-1 text-sm text-slate-500">{mentor.current_company || 'Independent professional'} • {mentor.experience_years} years</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-extrabold text-indigo-700">{item.match_percentage}%</p>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">match</p>
                    </div>
                  </div>
                  <p className="mt-5 text-sm leading-6 text-slate-600">{item.explanation || 'This match is ranked from the mentor profile data and the profile match scores below.'}</p>
                  <div className="mt-5 grid sm:grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-emerald-50 p-4">
                      <p className="text-xs font-bold text-emerald-800">Why this mentor</p>
                      <ul className="mt-2 space-y-1.5">
                        {item.reasons.map((reason) => <li key={reason} className="flex gap-2 text-xs text-slate-700"><CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />{reason}</li>)}
                      </ul>
                    </div>
                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-xs font-bold text-slate-700">Potential gaps</p>
                      <p className="mt-2 text-xs text-slate-600">{item.limitations.length ? item.limitations.join('. ') : 'No major gaps identified from the stored profile.'}</p>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {mentor.technical_skills.slice(0, 7).map((skill) => <span key={skill} className="rounded-full border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600">{skill}</span>)}
                  </div>
                  <button onClick={() => toggleSaved(mentor)}
                    className={`mt-5 inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold ${isSaved ? 'border-indigo-200 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-700 hover:bg-slate-50'}`}>
                    {isSaved ? <Heart className="h-4 w-4 fill-current" /> : <Bookmark className="h-4 w-4" />}
                    {isSaved ? 'Saved' : 'Save mentor'}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
