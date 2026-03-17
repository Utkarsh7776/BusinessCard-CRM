import React, { useState, useEffect } from "react";
import { Megaphone, Search, CheckSquare, Square, Send, Mail } from "lucide-react";
import { API } from "../api";

export default function Broadcast() {
    const [leads, setLeads] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedLeads, setSelectedLeads] = useState(new Set());
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState({ type: "", text: "" });
    const [isComposeModalOpen, setIsComposeModalOpen] = useState(false);

    useEffect(() => {
        API.get("/leads")
            .then((res) => setLeads(res.data))
            .catch((err) => console.error("Failed to load leads", err));
    }, []);

    const filteredLeads = leads.filter((l) => {
        const query = searchQuery.toLowerCase();
        return (
            l.email && // Only show leads with email addresses
            (l.name?.toLowerCase().includes(query) ||
                l.company?.toLowerCase().includes(query) ||
                l.email?.toLowerCase().includes(query))
        );
    });

    const isAllSelected = filteredLeads.length > 0 && selectedLeads.size === filteredLeads.length;

    const toggleSelectAll = () => {
        if (isAllSelected) {
            setSelectedLeads(new Set());
        } else {
            const newSet = new Set(filteredLeads.map((l) => l.email));
            setSelectedLeads(newSet);
        }
    };

    const toggleSelectLead = (email) => {
        const newSet = new Set(selectedLeads);
        if (newSet.has(email)) {
            newSet.delete(email);
        } else {
            newSet.add(email);
        }
        setSelectedLeads(newSet);
    };

    const handleSendBroadcast = async () => {
        if (selectedLeads.size === 0) {
            setFeedback({ type: "error", text: "Please select at least one lead." });
            return;
        }
        if (!subject.trim() || !message.trim()) {
            setFeedback({ type: "error", text: "Subject and Message are required." });
            return;
        }

        setLoading(true);
        setFeedback({ type: "", text: "" });

        try {
            const recipients = Array.from(selectedLeads).map(email => {
                const lead = leads.find(l => l.email === email);
                return { email: email, name: lead?.name, company: lead?.company };
            });
            const res = await API.post("/broadcast", { recipients, subject, message });

            setFeedback({ type: "success", text: res.data.message });
            setSubject("");
            setMessage("");
            setSelectedLeads(new Set());
            // Close the modal after a short delay on success
            setTimeout(() => {
                setIsComposeModalOpen(false);
                setFeedback({ type: "", text: "" });
            }, 2000);
        } catch (err) {
            setFeedback({
                type: "error",
                text: err.response?.data?.error || "Failed to send broadcast emails.",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                    <Megaphone className="text-indigo-600" /> Bulk Email Broadcast
                </h1>
                <p className="text-slate-500 text-sm mt-1">
                    Send updates or marketing emails to multiple leads at once.
                </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col h-[600px] w-full max-w-5xl mx-auto">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                    <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                        Select Recipients
                        <span className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full">{selectedLeads.size} selected</span>
                    </h3>

                    <button
                        onClick={() => setIsComposeModalOpen(true)}
                        disabled={selectedLeads.size === 0}
                        className={`flex items-center gap-2 px-5 py-2 rounded-xl font-bold text-sm transition-all shadow-sm ${selectedLeads.size === 0
                            ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                            : "bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-md"
                            }`}
                    >
                        <Megaphone size={16} /> Compose Broadcast
                    </button>
                </div>

                <div className="relative mb-4">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                        type="text"
                        placeholder="Search leads..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm border border-slate-200"
                    />
                </div>

                <div className="flex-1 overflow-y-auto border border-slate-100 rounded-xl">
                    <div
                        className="flex items-center gap-3 p-4 border-b border-slate-100 bg-slate-50 cursor-pointer hover:bg-slate-100 sticky top-0 z-10"
                        onClick={toggleSelectAll}
                    >
                        {isAllSelected ? (
                            <CheckSquare size={18} className="text-indigo-600" />
                        ) : (
                            <Square size={18} className="text-slate-400" />
                        )}
                        <span className="text-sm font-semibold text-slate-700">Select All ({filteredLeads.length})</span>
                    </div>

                    <div className="divide-y divide-slate-50">
                        {filteredLeads.map((lead) => (
                            <div
                                key={lead._id}
                                className="flex items-center gap-4 p-4 hover:bg-slate-50 cursor-pointer transition-colors"
                                onClick={() => toggleSelectLead(lead.email)}
                            >
                                {selectedLeads.has(lead.email) ? (
                                    <CheckSquare size={18} className="text-indigo-600 shrink-0" />
                                ) : (
                                    <Square size={18} className="text-slate-300 shrink-0" />
                                )}
                                <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                    <div className="flex flex-col">
                                        <p className="text-sm font-semibold text-slate-800 truncate">{lead.name}</p>
                                        <p className="text-xs text-slate-500 truncate">{lead.email}</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        {lead.company && (
                                            <span className="text-xs text-slate-400 font-medium hidden md:inline-block max-w-[150px] truncate">
                                                {lead.company}
                                            </span>
                                        )}
                                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase w-fit ${lead.status === 'Not Contacted' ? 'bg-slate-100 text-slate-600' :
                                            lead.status === 'Contacted' ? 'bg-blue-100 text-blue-600' :
                                                lead.status === 'In Progress' ? 'bg-amber-100 text-amber-600' :
                                                    'bg-green-100 text-green-600'
                                            }`}>
                                            {lead.status === 'Not Contacted' ? 'New' : lead.status}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {filteredLeads.length === 0 && (
                            <div className="p-8 text-center text-slate-400">
                                No leads with emails found matching your search.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Compose Modal */}
            {isComposeModalOpen && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => !loading && setIsComposeModalOpen(false)}>
                    <div className="bg-white p-6 rounded-2xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-slate-900">Compose Broadcast</h3>
                            <button
                                onClick={() => setIsComposeModalOpen(false)}
                                disabled={loading}
                                className="text-slate-400 hover:text-slate-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>
                        </div>

                        {feedback.text && (
                            <div className={`mb-5 p-3 rounded-lg text-sm border flex items-center gap-2 ${feedback.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'
                                }`}>
                                <Mail size={16} /> {feedback.text}
                            </div>
                        )}

                        <div className="space-y-4 flex-1 flex flex-col overflow-y-auto pr-2">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Subject</label>
                                <input
                                    type="text"
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    placeholder="Email Subject"
                                    disabled={loading}
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-medium disabled:opacity-50"
                                />
                            </div>
                            <div className="flex-1 flex flex-col min-h-[250px]">
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Message</label>
                                <textarea
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Type your message here... Note: Using {name} or {company} placeholders is not currently supported in bulk mode."
                                    disabled={loading}
                                    className="w-full flex-1 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm resize-none disabled:opacity-50"
                                ></textarea>
                            </div>
                        </div>

                        <div className="mt-6 flex flex-col-reverse sm:flex-row items-center justify-between border-t border-slate-100 pt-5 gap-4">
                            <div className="text-sm text-slate-500 font-medium">
                                Sending to <strong>{selectedLeads.size}</strong> recipients
                            </div>
                            <div className="flex items-center gap-3 w-full sm:w-auto">
                                <button
                                    onClick={() => setIsComposeModalOpen(false)}
                                    disabled={loading}
                                    className="px-5 py-2.5 rounded-xl font-bold text-sm text-slate-600 hover:bg-slate-50 transition-all border border-transparent hover:border-slate-200 w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSendBroadcast}
                                    disabled={loading || selectedLeads.size === 0}
                                    className={`flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all w-full sm:w-auto ${loading || selectedLeads.size === 0
                                        ? "bg-indigo-100 text-indigo-400 cursor-not-allowed"
                                        : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:shadow-lg"
                                        }`}
                                >
                                    {loading ? (
                                        <>Sending...</>
                                    ) : (
                                        <><Send size={16} /> Send Broadcast</>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
