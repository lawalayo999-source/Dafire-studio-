/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Users, Calendar, Mail, FileText, Sparkles, 
  Trash2, RefreshCw, AlertCircle, Edit, Check, PhoneCall, MessageSquare
} from "lucide-react";
import { ClientLead } from "../types";

export default function LeadDashboard() {
  const [leads, setLeads] = useState<ClientLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedLead, setSelectedLead] = useState<ClientLead | null>(null);
  
  // Note editing state
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [noteText, setNoteText] = useState("");

  const fetchLeads = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch("/api/leads");
      if (!resp.ok) {
        throw new Error("Failed to fetch client inquiries from the studio database.");
      }
      const data = await resp.json();
      setLeads(data);
      
      // Auto-select first lead if none selected, or keep selection if still exists
      if (data.length > 0) {
        if (selectedLead) {
          const current = data.find((l: ClientLead) => l.id === selectedLead.id);
          setSelectedLead(current || data[0]);
        } else {
          setSelectedLead(data[0]);
        }
      } else {
        setSelectedLead(null);
      }
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  useEffect(() => {
    if (selectedLead) {
      setNoteText(selectedLead.notes || "");
    }
  }, [selectedLead]);

  const handleUpdateStatus = async (id: string, status: 'new' | 'contacted' | 'scheduled') => {
    try {
      const resp = await fetch(`/api/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (!resp.ok) throw new Error("Could not update lead status.");
      
      // Update local state
      setLeads(prev => prev.map(l => l.id === id ? { ...l, status } : l));
      if (selectedLead?.id === id) {
        setSelectedLead(prev => prev ? { ...prev, status } : null);
      }
    } catch (err: any) {
      alert(err.message || "Error updating lead status.");
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedLead) return;
    try {
      const resp = await fetch(`/api/leads/${selectedLead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: noteText })
      });
      if (!resp.ok) throw new Error("Could not save lead notes.");
      
      // Update local state
      setLeads(prev => prev.map(l => l.id === selectedLead.id ? { ...l, notes: noteText } : l));
      setSelectedLead(prev => prev ? { ...prev, notes: noteText } : null);
      setIsEditingNotes(false);
    } catch (err: any) {
      alert(err.message || "Error saving notes.");
    }
  };

  const handleDeleteLead = async (id: string) => {
    if (!confirm("Are you sure you want to permanently remove this inquiry?")) return;
    try {
      const resp = await fetch(`/api/leads/${id}`, {
        method: "DELETE"
      });
      if (!resp.ok) throw new Error("Could not delete lead.");
      
      const updated = leads.filter(l => l.id !== id);
      setLeads(updated);
      if (selectedLead?.id === id) {
        setSelectedLead(updated.length > 0 ? updated[0] : null);
      }
    } catch (err: any) {
      alert(err.message || "Error erasing lead.");
    }
  };

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch (e) {
      return isoString;
    }
  };

  return (
    <div className="w-full text-stone-300 font-sans">
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Left Side: Leads List */}
        <div className="w-full lg:w-2/5 flex flex-col bg-[#0A0A0A] rounded-xl border border-white/5 overflow-hidden">
          
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-white/10 bg-[#0E0E0E]">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-200" />
              <h3 className="font-semibold font-serif text-white text-sm tracking-wide">Lawal's Consult Inbox</h3>
              <span className="px-2 py-0.5 rounded-sm bg-stone-900 border border-stone-800 text-[10px] font-mono font-bold text-amber-200">
                {leads.length}
              </span>
            </div>
            <button 
              onClick={fetchLeads} 
              disabled={loading} 
              className="p-1.5 rounded-md bg-stone-900 border border-stone-800 text-stone-400 hover:text-amber-200 hover:bg-stone-800 transition-all disabled:opacity-50"
              title="Refresh inbox leads"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>

          {/* List Container */}
          <div className="flex-1 max-h-[500px] overflow-y-auto divide-y divide-white/5 p-2 space-y-1">
            {loading && leads.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-stone-500 text-xs italic gap-2">
                <RefreshCw className="w-5 h-5 animate-spin text-amber-200/50" />
                <span>Syncing studio briefs...</span>
              </div>
            ) : error ? (
              <div className="p-4 flex gap-2 items-start text-xs text-red-400 bg-red-950/20 rounded m-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Fetch Error</p>
                  <p className="opacity-80">{error}</p>
                </div>
              </div>
            ) : leads.length === 0 ? (
              <div className="py-12 px-4 text-center text-stone-500 text-xs">
                <MessageSquare className="w-6 h-6 mx-auto text-stone-700 mb-2" />
                <p className="font-semibold text-stone-400">No inquiries yet</p>
                <p className="text-[11px] text-stone-600 mt-1 max-w-[255px] mx-auto leading-relaxed">
                  Lead sheets appear here as soon as clients chat with Lina and schedule a review.
                </p>
              </div>
            ) : (
              leads.map((lead) => {
                const isSelected = selectedLead?.id === lead.id;
                return (
                  <div
                    key={lead.id}
                    onClick={() => setSelectedLead(lead)}
                    className={`group w-full text-left p-3.5 rounded-lg transition-all duration-150 cursor-pointer border ${
                      isSelected 
                        ? "bg-stone-900 border-white/10" 
                        : "bg-transparent border-transparent hover:bg-stone-900/40 hover:border-white/5"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="font-medium text-white text-sm tracking-tight truncate max-w-[150px] sm:max-w-none">
                        {lead.name}
                      </div>
                      <span className={`text-[9px] uppercase tracking-widest font-mono px-2 py-0.5 rounded-sm border ${
                        lead.status === 'scheduled' 
                          ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-400" 
                          : lead.status === 'contacted' 
                          ? "bg-indigo-500/5 border-indigo-500/20 text-indigo-400"
                          : "bg-amber-200/5 border-amber-200/20 text-amber-200"
                      }`}>
                        {lead.status === 'scheduled' ? "Scheduled" : lead.status === 'contacted' ? "Contacted" : "New Brief"}
                      </span>
                    </div>

                    <div className="text-[11px] text-stone-500 font-mono truncate mb-2">
                      {lead.email}
                    </div>

                    <div className="text-xs text-stone-400 line-clamp-2 italic bg-black/30 p-2.5 rounded border border-white/5 mb-2 font-serif">
                      "{lead.idea}"
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-stone-500 font-mono">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatTime(lead.createdAt)}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteLead(lead.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-rose-500/20 hover:text-rose-400 text-stone-600 transition-all"
                        title="Delete Inquiry"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Side: Lead Detail View */}
        <div className="flex-1 bg-[#0A0A0A] rounded-xl border border-white/5 p-6 flex flex-col justify-between">
          {selectedLead ? (
            <div className="space-y-6">
              
              {/* Client Profile Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-5">
                <div>
                  <h4 className="text-lg font-semibold font-serif text-white flex items-center gap-2">
                    {selectedLead.name}
                    <span className="text-stone-500 font-normal font-mono text-xs">({selectedLead.id})</span>
                  </h4>
                  <p className="text-sm text-stone-400 flex items-center gap-1.5 mt-1">
                    <Mail className="w-3.5 h-3.5 text-amber-200" />
                    <a href={`mailto:${selectedLead.email}`} className="hover:text-white underline font-mono">
                      {selectedLead.email}
                    </a>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono text-stone-500 mr-2">Status:</span>
                  <div className="inline-flex rounded bg-[#070707] border border-white/5 p-0.5 font-mono text-[9px]">
                    <button
                      onClick={() => handleUpdateStatus(selectedLead.id, "new")}
                      className={`px-2 py-1 rounded-sm transition-all ${
                        selectedLead.status === 'new' 
                          ? "bg-amber-200/10 text-amber-200 border border-amber-200/20" 
                          : "text-stone-500 hover:text-stone-300"
                      }`}
                    >
                      NEW
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(selectedLead.id, "contacted")}
                      className={`px-2 py-1 rounded-sm transition-all ${
                        selectedLead.status === 'contacted' 
                          ? "bg-indigo-300/10 text-indigo-300 border border-indigo-300/20" 
                          : "text-stone-500 hover:text-stone-300"
                      }`}
                    >
                      CONTACTED
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(selectedLead.id, "scheduled")}
                      className={`px-2 py-1 rounded-sm transition-all ${
                        selectedLead.status === 'scheduled' 
                          ? "bg-emerald-300/10 text-emerald-300 border border-emerald-300/20" 
                          : "text-stone-500 hover:text-stone-300"
                      }`}
                    >
                      SCHEDULED
                    </button>
                  </div>
                </div>
              </div>

              {/* Original Vision */}
              <div className="space-y-2">
                <span className="text-xs uppercase tracking-widest font-mono font-medium text-stone-500 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" />
                  Original Request Brief
                </span>
                <p className="text-sm text-stone-350 leading-relaxed bg-[#070707] p-4 rounded-lg border border-white/5 italic font-serif">
                  "{selectedLead.idea}"
                </p>
              </div>

              {/* Scoped MVP Plan */}
              {selectedLead.mvpPlan ? (
                <div className="space-y-3">
                  <span className="text-xs uppercase tracking-widest font-mono font-medium text-amber-200 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Studio Auto-Generated MVP Specification
                  </span>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#070707] p-4 rounded-lg border border-white/5">
                    <div>
                      <h5 className="text-xs font-mono text-amber-200 font-semibold mb-2 uppercase">Blueprint: {selectedLead.mvpPlan.title}</h5>
                      <span className="block text-[10px] text-stone-500 font-mono mb-1">Core Modules:</span>
                      <ul className="text-xs space-y-1 text-stone-350 list-disc list-inside pl-1 font-sans">
                        {selectedLead.mvpPlan.coreFeatures.map((f: string, idx: number) => (
                          <li key={idx} className="truncate">{f}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <span className="block text-[10px] text-stone-500 font-mono mb-2 uppercase font-semibold">AI Capabilities:</span>
                      <ul className="text-xs space-y-1 text-stone-350 list-disc list-inside pl-1 font-sans">
                        {selectedLead.mvpPlan.aiCapabilities.map((ai: string, idx: number) => (
                          <li key={idx} className="truncate">{ai}</li>
                        ))}
                      </ul>
                      <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-[11px]">
                        <span className="text-stone-500 font-mono">Timeline:</span>
                        <span className="font-mono text-amber-200 font-semibold">{selectedLead.mvpPlan.timelineWeeks}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-4 text-center border border-dashed border-white/10 rounded-lg text-xs text-stone-500 font-mono">
                  No automated MVP blueprint was generated during this chat session. (Visitor may have skipped right to briefing).
                </div>
              )}

              {/* Follow-up Notes (Editable) */}
              <div className="space-y-2 border-t border-white/5 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-widest font-mono font-medium text-stone-500 flex items-center gap-1.5">
                    <PhoneCall className="w-3.5 h-3.5 text-stone-400" />
                    Internal Consultant Details
                  </span>
                  {!isEditingNotes ? (
                    <button
                      onClick={() => setIsEditingNotes(true)}
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-200 hover:text-white hover:underline animate-pulse"
                    >
                      <Edit className="w-3 h-3" />
                      <span>Edit Notes</span>
                    </button>
                  ) : (
                    <div className="flex gap-2 font-mono text-xs">
                      <button
                        onClick={handleSaveNotes}
                        className="inline-flex items-center gap-1 text-emerald-450 hover:text-emerald-350"
                      >
                        <Check className="w-3 h-3" />
                        <span>Save</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsEditingNotes(false);
                          setNoteText(selectedLead.notes || "");
                        }}
                        className="text-stone-500 hover:text-stone-400"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>

                {isEditingNotes ? (
                  <textarea
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    className="w-full h-24 p-2.5 bg-[#050505] border border-white/10 rounded text-xs font-sans text-stone-150 focus:outline-none focus:border-amber-200"
                    placeholder="Write meeting outcomes, target budget, Shopify credential check etc."
                  />
                ) : (
                  <p className="text-xs text-stone-400 font-sans leading-relaxed bg-[#070707] p-3 rounded border border-white/5 italic">
                    {selectedLead.notes || "No interaction notes drafted yet. Click 'Edit Notes' to begin record-keeping."}
                  </p>
                )}
              </div>

            </div>
          ) : (
            <div className="py-24 text-center text-stone-500 text-xs font-mono flex flex-col items-center justify-center gap-3">
              <Users className="w-8 h-8 text-stone-700" />
              <p>Select a client brief from the inbox to review their blueprint plan.</p>
            </div>
          )}

          {selectedLead && (
            <div className="mt-8 pt-4 border-t border-white/5 flex items-center justify-between text-[11px] text-stone-500 font-mono">
              <span>Lawal AI System Pipeline CRM</span>
              <span>Updated automatically</span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
