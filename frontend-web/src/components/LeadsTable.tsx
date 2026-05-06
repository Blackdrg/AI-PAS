'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { 
  Phone, 
  MessageSquare, 
  Calendar, 
  Star, 
  Search,
  Filter,
  Download,
  Upload,
  RefreshCw,
  Loader2
} from 'lucide-react';
import api from '@/lib/api';

interface Lead {
  _id: string;
  name: string;
  phone: string;
  email: string;
  propertyType: string;
  budget: { min: number; max: number };
  budgetDisplay: string;
  location: { city: string; locality: string };
  source: string;
  score: number;
  status: string;
  isHotLead: boolean;
  lastWhatsAppAt?: string;
  createdAt: string;
}

export default function LeadsTable() {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [scoreFilter, setScoreFilter] = useState('all');
  const [cityFilter, setCityFilter] = useState('all');

  useEffect(() => {
    fetchLeads();
    
    // Listen for real-time updates
    const handleNewLead = (event: any) => {
      setLeads(prev => [event.detail.lead, ...prev]);
    };
    
    window.addEventListener('new_lead', handleNewLead);
    return () => window.removeEventListener('new_lead', handleNewLead);
  }, []);

  const fetchLeads = async () => {
    try {
        const params: any = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      // Backend currently only supports explicit hot filtering server-side.
      // Warm/Cold is applied in-memory below.
      if (scoreFilter === 'hot') params.isHotLead = true;
      if (cityFilter !== 'all') params.city = cityFilter;
      if (searchTerm) params.search = searchTerm;


      const data = await api.getLeads(params);
      setLeads(data.leads || []);
    } catch (error) {
      console.error('Error fetching leads:', error);
      // Fall back to empty array
      setLeads([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    fetchLeads();
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      new: 'bg-gray-100 text-gray-800',
      contacted: 'bg-blue-100 text-blue-800',
      engaged: 'bg-indigo-100 text-indigo-800',
      qualified: 'bg-amber-100 text-amber-800',
      site_view_scheduled: 'bg-purple-100 text-purple-800',
      site_view_completed: 'bg-blue-100 text-blue-800',
      offer_made: 'bg-emerald-100 text-emerald-800',
      deal_closed: 'bg-green-100 text-green-800',
      deal_lost: 'bg-red-100 text-red-800',
      dead_lead: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getSourceBadge = (source: string) => {
    const badges: Record<string, { label: string; color: string }> = {
      magicbricks: { label: 'MagicBricks', color: 'bg-blue-500' },
      '99acres': { label: '99acres', color: 'bg-green-500' },
      housing_com: { label: 'Housing.com', color: 'bg-purple-500' },
      website: { label: 'Website', color: 'bg-gray-500' },
      referral: { label: 'Referral', color: 'bg-amber-500' },
      walk_in: { label: 'Walk-in', color: 'bg-indigo-500' },
      social_media: { label: 'Social', color: 'bg-pink-500' }
    };
    return badges[source] || { label: source, color: 'bg-gray-500' };
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-red-600 bg-red-100';
    if (score >= 60) return 'text-amber-600 bg-amber-100';
    return 'text-gray-600 bg-gray-100';
  };

  const formatTimeAgo = (dateString?: string) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  };

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = 
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.location.locality.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.propertyType.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    const matchesScore = 
      scoreFilter === 'all' ||
      (scoreFilter === 'hot' && lead.isHotLead) ||
      (scoreFilter === 'warm' && lead.score >= 60 && lead.score < 80) ||
      (scoreFilter === 'cold' && lead.score < 60);

    return matchesSearch && matchesStatus && matchesScore;
  });

  if (loading) {
    return (
      <div className="px-6 pb-6">
        <div className="flex justify-center items-center py-12">
          <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">Loading leads...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 pb-6">
      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, locality, property type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="all">All Status</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="qualified">Qualified</option>
            <option value="site_view_scheduled">Site Visit</option>
            <option value="deal_closed">Closed</option>
          </select>
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="all">All Cities</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Delhi">Delhi</option>
            <option value="Bangalore">Bangalore</option>
            <option value="Hyderabad">Hyderabad</option>
            <option value="Chennai">Chennai</option>
          </select>
          <select
            value={scoreFilter}
            onChange={(e) => setScoreFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="all">All Scores</option>
            <option value="hot">🔥 Hot (80+)</option>
            <option value="warm">Warm (60-79)</option>
            <option value="cold">Cold (&lt;60)</option>
          </select>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <div className="flex flex-wrap gap-6 text-sm">
          <div>
            <span className="text-gray-600">Total: </span>
            <span className="font-bold text-gray-900">{leads.length}</span>
          </div>
          <div>
            <span className="text-gray-600">Filtered: </span>
            <span className="font-bold text-blue-600">{filteredLeads.length}</span>
          </div>
          <div>
            <span className="text-gray-600">Hot Leads: </span>
            <span className="font-bold text-red-600">{leads.filter(l => l.isHotLead).length}</span>
          </div>
          <div className="text-gray-500 text-xs">
            Auto-updates via real-time socket
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-200">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No leads found matching your filters.
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Lead</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Property</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Location</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Source</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Score</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Last Activity</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredLeads.map((lead) => (
                <tr key={lead._id} className="hover:bg-gray-50 transition">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center font-semibold text-blue-600">
                        {lead.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900 flex items-center gap-2">
                          {lead.name}
                          {lead.isHotLead && (
                            <span className="text-amber-500" title="Hot Lead">
                              <Star className="w-4 h-4 fill-current" />
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-gray-500">{lead.phone}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="font-medium">{lead.propertyType}</div>
                    <div className="text-sm text-gray-500">{lead.budgetDisplay}</div>
                  </td>
                  <td className="py-4 px-4">
                    <div>{lead.location.locality || lead.location.city}</div>
                    <div className="text-sm text-gray-500">{lead.location.city}</div>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium text-white ${getSourceBadge(lead.source).color}`}>
                      {getSourceBadge(lead.source).label}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            lead.score >= 80 ? 'bg-red-500' : 
                            lead.score >= 60 ? 'bg-amber-500' : 'bg-gray-400'
                          }`}
                          style={{ width: `${lead.score}%` }}
                        />
                      </div>
                      <span className={`text-sm font-semibold px-2 py-1 rounded ${getScoreColor(lead.score)}`}>
                        {lead.score}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${getStatusColor(lead.status)}`}>
                      {lead.status.replace(/_/g, ' ').toUpperCase()}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-500">
                    {formatTimeAgo(lead.lastWhatsAppAt || lead.createdAt)}
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-1">
                      <button 
                        className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition"
                        title="Send WhatsApp"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                      <button 
                        className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="Call"
                      >
                        <Phone className="w-4 h-4" />
                      </button>
                      <button 
                        className="p-2 text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition"
                        title="Schedule Site Visit"
                      >
                        <Calendar className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
