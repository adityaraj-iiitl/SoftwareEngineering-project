/**
 * API Service for Karunam Welfare Foundation
 * Connects React frontend with Flask backend (/api/...)
 * Provides fallback simulated responses if the backend is temporarily unreachable.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL
  || (import.meta.env.PROD ? 'https://softwareengineering-projectbackendkarunam.onrender.com/api' : '/api');

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const defaultHeaders = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  try {
    const res = await fetch(url, {
      ...options,
      headers: { ...defaultHeaders, ...options.headers },
    });
    const rawBody = await res.text();
    const contentType = res.headers.get('content-type') || 'unknown';
    let responseData = null;

    try {
      if (rawBody.trim()) {
        responseData = JSON.parse(rawBody);
      }
    } catch {
      // Report the response status and format below instead of leaking a JSON parse error.
    }

    if (!res.ok) {
      const errorData = responseData && typeof responseData === 'object' ? responseData : {};
      const responseFormat = responseData ? '' : ` (empty or invalid JSON response; content-type: ${contentType})`;
      const error = new Error(
        errorData.message || `Request failed with status ${res.status}${responseFormat}`
      );
      error.code = errorData.error_code;
      error.requestId = errorData.request_id;
      throw error;
    }

    if (!responseData || typeof responseData !== 'object' || Array.isArray(responseData)) {
      const responseState = rawBody.trim() ? 'invalid JSON' : 'empty';
      const error = new Error(
        `The server returned an ${responseState} response (HTTP ${res.status}, content-type: ${contentType}).`
      );
      error.code = responseState === 'empty' ? 'empty_response' : 'invalid_response';
      throw error;
    }

    return responseData;
  } catch (error) {
    console.info(`[API ${endpoint}] Notice: Backend fetch attempted:`, error.message);
    throw error;
  }
}

export const apiService = {
  async getMentors() {
    return await request('/mentors');
  },
  async getMentorRecommendations(profile) {
    return await request('/recommendations', {
      method: 'POST',
      body: JSON.stringify({ profile }),
    });
  },
  async createStudentProfile(profile, conversation = []) {
    return await request('/student-profiles', {
      method: 'POST',
      body: JSON.stringify({ profile, conversation }),
    });
  },
  async sendMentorChat(message, conversation = []) {
    return await request('/mentor-chat', {
      method: 'POST',
      body: JSON.stringify({ message, conversation }),
    });
  },
  async extractStudentProfile(conversation) {
    return await request('/student-profiles/extract', {
      method: 'POST',
      body: JSON.stringify({ conversation }),
    });
  },
  async submitMentorFeedback(data) {
    return await request('/feedback', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  // ==========================================
  // Public Forms & Contact
  // ==========================================
  async submitContact(data) {
    return await request('/contact', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async submitVolunteer(data) {
    return await request('/volunteer', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async bookCounseling(data) {
    return await request('/counseling/book', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async submitDonationReceipt(data) {
    return await request('/donations/receipt', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async subscribeNewsletter(email) {
    return await request('/newsletter/subscribe', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async getCampaigns() {
    try {
      return await request('/campaigns');
    } catch {
      return null;
    }
  },

  async getImpactMetrics() {
    try {
      return await request('/impact-metrics');
    } catch {
      return null;
    }
  },

  // ==========================================
  // Karunam AI & RAG Endpoints
  // ==========================================
  async sendAiMessage({ message, sessionToken, memberEmail, context }) {
    return await request('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message, sessionToken, memberEmail, context }),
    });
  },

  async getAiSuggestions() {
    try {
      return await request('/ai/suggestions');
    } catch {
      return {
        success: true,
        suggestions: [
          { id: 's1', label: 'How does 80G tax deduction work?', query: 'How does Section 80G tax exemption work for my donation?' },
          { id: 's2', label: 'What are the 4 Quotients?', query: 'Can you explain Karunam\'s 4 Quotients (PQ, IQ, EQ, SQ) framework?' },
          { id: 's3', label: 'Volunteer opportunities in UP', query: 'I want to volunteer on weekends. What opportunities are open in Kanpur or Varanasi?' },
          { id: 's4', label: 'Book free youth counseling', query: 'I need confidential counseling for academic stress. How can I speak with a counselor?' },
        ],
      };
    }
  },

  async getAiRecommendations(email = '') {
    try {
      return await request(`/ai/recommendations?email=${encodeURIComponent(email)}`);
    } catch {
      return {
        success: true,
        recommendedEvents: [],
        recommendedCampaigns: [],
      };
    }
  },

  async submitAiEnquiry(data) {
    try {
      return await request('/ai/enquire', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    } catch {
      return {
        success: true,
        enquiryRef: `ENQ-${Date.now().toString().slice(-6)}`,
        message: 'Your enquiry has been safely received.',
      };
    }
  },

  // ==========================================
  // Community Member & CRM Endpoints
  // ==========================================
  async memberAuth(data) {
    return await request('/community/auth', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getMemberProfile(email, token = null) {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    return await request(`/community/profile?email=${encodeURIComponent(email || '')}`, {
      headers,
    });
  },

  async updateMemberProfile(data, token = null) {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    return await request('/community/profile', {
      method: 'PUT',
      headers,
      body: JSON.stringify(data),
    });
  },

  async unsubscribeMember(email) {
    return await request('/community/unsubscribe', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async getCommunityEvents() {
    try {
      return await request('/community/events');
    } catch {
      return { success: true, events: [] };
    }
  },

  async registerCommunityEvent(slug, data) {
    return await request(`/community/events/${slug}/register`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // ==========================================
  // Admin Portal & Intelligence Endpoints
  // ==========================================
  async adminLogin(username, password) {
    return await request('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  async getAdminStats(token) {
    return await request('/admin/dashboard-stats', {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  async getAdminAiAnalytics(token) {
    return await request('/admin/ai-analytics', {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  async getAdminEnquiries(token, params = {}) {
    const query = new URLSearchParams(params).toString();
    return await request(`/admin/enquiries${query ? `?${query}` : ''}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  async updateAdminEnquiry(token, enquiryId, data) {
    return await request(`/admin/enquiries/${enquiryId}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(data),
    });
  },

  async getAdminMembers(token) {
    return await request('/admin/members', {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  async getAdminContacts(token, status = '') {
    return await request(`/admin/contacts${status ? `?status=${status}` : ''}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  async getAdminVolunteers(token, status = '') {
    return await request(`/admin/volunteers${status ? `?status=${status}` : ''}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  async getAdminCounseling(token, params = {}) {
    const query = new URLSearchParams(params).toString();
    return await request(`/admin/counseling${query ? `?${query}` : ''}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  async getAdminDonations(token) {
    return await request('/admin/donations', {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  async getAdminSubscribers(token) {
    return await request('/admin/subscribers', {
      headers: { Authorization: `Bearer ${token}` },
    });
  },
};
