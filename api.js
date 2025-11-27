// API utilities
const API = {
    baseUrl: '/api',

    async request(method, endpoint, data = null) {
        const url = `${this.baseUrl}${endpoint}`;
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        const token = Auth.getToken();
        if (token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }

        if (data) {
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(url, options);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || `API Error: ${response.status}`);
            }

            return result;
        } catch (error) {
            console.error(`API Request Error: ${endpoint}`, error);
            throw error;
        }
    },

    // Auth endpoints
    login: (email, password) => API.request('POST', '/auth/login', { email, password }),
    register: (data) => API.request('POST', '/auth/register', data),
    getCurrentUser: () => API.request('GET', '/auth/me'),

    // Elections endpoints
    getActiveElections: () => API.request('GET', '/elections/active'),
    getElection: (id) => API.request('GET', `/elections/${id}`),
    createElection: (data) => API.request('POST', '/elections', data),
    updateElection: (id, data) => API.request('PUT', `/elections/${id}`, data),
    deleteElection: (id) => API.request('DELETE', `/elections/${id}`),

    // Candidates endpoints
    getCandidates: (electionId) => API.request('GET', `/candidates?electionId=${electionId}`),
    getCandidate: (id) => API.request('GET', `/candidates/${id}`),
    registerCandidate: (data) => API.request('POST', '/candidates', data),
    approveCandidates: (ids) => API.request('POST', '/admin/approve-candidates', { ids }),
    rejectCandidates: (ids) => API.request('POST', '/admin/reject-candidates', { ids }),

    // Campaigns endpoints
    getCampaigns: () => API.request('GET', '/campaigns'),
    getCampaign: (id) => API.request('GET', `/campaigns/${id}`),
    createCampaign: (data) => API.request('POST', '/campaigns', data),
    updateCampaign: (id, data) => API.request('PUT', `/campaigns/${id}`, data),

    // Votes endpoints
    castVote: (data) => API.request('POST', '/votes', data),
    getResults: (electionId) => API.request('GET', `/votes/results/${electionId}`),

    // Users endpoints
    getUser: (id) => API.request('GET', `/users/${id}`),
    updateUser: (id, data) => API.request('PUT', `/users/${id}`, data),

    // Admin endpoints
    getPendingApprovals: () => API.request('GET', '/admin/pending-approvals'),
    getDashboardStats: () => API.request('GET', '/admin/stats'),
    publishResults: (electionId) => API.request('POST', `/admin/publish-results/${electionId}`, {})
};
