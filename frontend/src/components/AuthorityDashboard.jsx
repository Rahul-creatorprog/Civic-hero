import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck, CheckCircle2, Wrench, Sparkles,
  Search, Volume2, Upload, MapPin, UserCheck, Mic, MicOff, ExternalLink, HardHat
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { createSpeechRecognizer, isSpeechRecognitionSupported, containsTamil } from '../utils/speech';

const WORKERS_BY_DEPARTMENT = {
  'Public Works & Road Maintenance': [
    'Murugan R. (Asphalt & Road Crew #1)',
    'Senthil Kumar (Concrete & Curb Team)',
    'Velu M. (Street Repair Unit #3)'
  ],
  'City Electrical & Energy Board': [
    'Karthik S. (Electrical Lineman Unit 2)',
    'Aravind P. (Solar Streetlight Tech)',
    'Bala V. (Night Maintenance Crew)'
  ],
  'Water Supply & Sewerage Board': [
    'Ramesh K. (Pipeline Repair Unit A)',
    'Prakash V. (Water Leakage Crew)',
    'Manikandan D. (Drainage Clearance)'
  ],
  'Solid Waste & Sanitation Management': [
    'Suresh G. (Sanitation Crew #4)',
    'Mani K. (Compactor Truck #7)',
    'Selvi R. (Ward Cleanliness Squad)'
  ],
  'Parks & Recreation Department': [
    'Selvam T. (Park Maintenance Team)',
    'Deepak N. (Playground Equipment Tech)',
    'Anand B. (Gardening & Fencing Crew)'
  ],
  'Public Safety & Disaster Management': [
    'Vijayakumar S. (Emergency Hazard Squad)',
    'Harish R. (Tree & Debris Removal)',
    'Kumar P. (Safety Barricade Unit)'
  ]
};

export default function AuthorityDashboard() {
  const { issues, stats, updateIssueStatus, setSelectedIssue, navigatePortal } = useApp();
  const { t, language, voiceLang, setVoiceLang, readAloud } = useAccessibility();

  const [selectedIssueId, setSelectedIssueId] = useState('');
  const [queueFilter, setQueueFilter] = useState('All');
  const [queueSearch, setQueueSearch] = useState('');

  const [newStatus, setNewStatus] = useState('In Progress');
  const [department, setDepartment] = useState('Public Works & Road Maintenance');
  const [assignedOfficer, setAssignedOfficer] = useState('Eng. Rajesh Kumar');
  const [assignedWorker, setAssignedWorker] = useState('Murugan R. (Asphalt & Road Crew #1)');
  const [estimatedCompletion, setEstimatedCompletion] = useState('');
  const [officerNotes, setOfficerNotes] = useState('');
  const [resolutionPhoto, setResolutionPhoto] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [isRecordingNote, setIsRecordingNote] = useState(false);
  const recognizerRef = useRef(null);

  const departments = Object.keys(WORKERS_BY_DEPARTMENT);

  const sampleResolutionPhotos = [
    'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1541888946425-d0fbb186f5f7?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80'
  ];

  const hasWorker = (item) =>
    item.assignedWorker && item.assignedWorker !== 'Unassigned';

  const filteredQueue = issues.filter((item) => {
    const matchesStatus =
      queueFilter === 'All'
        ? true
        : queueFilter === 'NeedsWorker'
        ? !hasWorker(item) && item.status !== 'Resolved'
        : item.status === queueFilter;
    const q = queueSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.id.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      (item.location?.address || '').toLowerCase().includes(q) ||
      (item.assignedWorker || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  useEffect(() => {
    if (filteredQueue.length > 0 && !filteredQueue.some(i => i.id === selectedIssueId)) {
      setSelectedIssueId(filteredQueue[0].id);
    }
  }, [filteredQueue, selectedIssueId]);

  const activeIssue = issues.find(i => i.id === selectedIssueId) || filteredQueue[0] || issues[0];

  useEffect(() => {
    if (activeIssue) {
      setNewStatus(activeIssue.status === 'Reported' ? 'In Progress' : (activeIssue.status || 'In Progress'));
      const dept =
        activeIssue.department && activeIssue.department !== 'Pending Department Assignment'
          ? activeIssue.department
          : 'Public Works & Road Maintenance';
      setDepartment(dept);
      if (activeIssue.assignedOfficer && activeIssue.assignedOfficer !== 'Unassigned') {
        setAssignedOfficer(activeIssue.assignedOfficer);
      }
      if (hasWorker(activeIssue)) {
        setAssignedWorker(activeIssue.assignedWorker);
      } else {
        setAssignedWorker(WORKERS_BY_DEPARTMENT[dept]?.[0] || 'Field Crew #1');
      }
      setEstimatedCompletion(activeIssue.estimatedCompletion || '');
    }
  }, [activeIssue?.id]);

  const handleDepartmentChange = (nextDept) => {
    setDepartment(nextDept);
    const workers = WORKERS_BY_DEPARTMENT[nextDept];
    if (workers && workers.length > 0) {
      setAssignedWorker(workers[0]);
    }
  };

  const handleToggleNoteVoice = () => {
    if (isRecordingNote) {
      if (recognizerRef.current) {
        try { recognizerRef.current.stop(); } catch (e) {}
      }
      setIsRecordingNote(false);
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      alert('Voice dictation works in Chrome, Edge, or Safari.');
      return;
    }

    const baseNote = officerNotes.trim();
    setIsRecordingNote(true);
    const recognizer = createSpeechRecognizer({
      lang: voiceLang,
      continuous: true,
      onInterim: (liveText) => {
        setOfficerNotes(baseNote ? `${baseNote} ${liveText}` : liveText);
      },
      onError: () => setIsRecordingNote(false),
      onEnd: () => setIsRecordingNote(false)
    });

    if (recognizer) {
      recognizerRef.current = recognizer;
      recognizer.start();
    }
  };

  const handleProofUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setResolutionPhoto(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!activeIssue) return;

    setIsUpdating(true);
    setFeedbackMsg('');

    const workerTrimmed = assignedWorker.trim() || 'Unassigned';
    const payload = {
      status: newStatus,
      department,
      assignedOfficer: assignedOfficer.trim() || 'Duty Officer',
      assignedWorker: workerTrimmed,
      estimatedCompletion: estimatedCompletion || null,
      note:
        officerNotes.trim() ||
        `Assigned worker ${workerTrimmed} (${department}). Status: ${newStatus}.`,
      resolutionPhoto: newStatus === 'Resolved' ? (resolutionPhoto || sampleResolutionPhotos[0]) : null,
      resolutionNotes:
        newStatus === 'Resolved'
          ? (officerNotes.trim() || `Completed on-site by ${workerTrimmed} and verified by ${assignedOfficer}.`)
          : null,
      actorName: `${assignedOfficer.trim() || 'Authority'} (${department})`
    };

    const success = await updateIssueStatus(activeIssue.id, payload);
    setIsUpdating(false);

    if (success) {
      setFeedbackMsg(`Saved! Worker "${workerTrimmed}" assigned to ${activeIssue.id} (${newStatus}).`);
      setOfficerNotes('');
      setTimeout(() => setFeedbackMsg(''), 5000);
    }
  };

  const needsWorkerCount = issues.filter(i => !hasWorker(i) && i.status !== 'Resolved').length;
  const highUrgencyCount = issues.filter(i => i.urgency === 'High' && i.status !== 'Resolved').length;
  const deptWorkers = WORKERS_BY_DEPARTMENT[department] || [];

  return (
    <div className="space-y-6">
      {/* Standalone Authority Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-5 sm:p-7 shadow-xl border border-slate-800">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="p-2 rounded-xl bg-indigo-600 text-white">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Live Dispatch Active</span>
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700 text-xs font-medium">
                தமிழ் & English Reports
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              {t.authTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-3xl">
              {t.authSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigatePortal('citizen')}
            className="px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-sky-50 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-md transition shrink-0"
          >
            <UserCheck className="w-4 h-4 text-sky-600" />
            <span>{t.backToCitizen}</span>
          </button>
        </div>

        {/* Authority KPI Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4">
            <p className="text-xs text-slate-400 font-semibold uppercase">{t.pendingTriage}</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-purple-300 mt-1">{needsWorkerCount}</p>
          </div>
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4">
            <p className="text-xs text-slate-400 font-semibold uppercase">{t.inProgressCount}</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-amber-300 mt-1">{stats?.inProgress ?? 0}</p>
          </div>
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4">
            <p className="text-xs text-slate-400 font-semibold uppercase">{t.resolvedCount}</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-emerald-300 mt-1">{stats?.resolved ?? 0}</p>
          </div>
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4">
            <p className="text-xs text-slate-400 font-semibold uppercase">{t.highUrgencyCount}</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-rose-400 mt-1">{highUrgencyCount}</p>
          </div>
        </div>
      </div>

      {/* Main Split Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Citizen Uploaded Issues Queue (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900 text-white rounded-3xl p-5 border border-slate-800 shadow-lg flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-200">
                {t.incomingQueue} ({filteredQueue.length})
              </h2>
              <p className="text-[11px] text-slate-400">{t.clickToInspect}</p>
            </div>
          </div>

          {/* Search & Status Filter */}
          <div className="space-y-2 mb-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={queueSearch}
                onChange={(e) => setQueueSearch(e.target.value)}
                placeholder="Search ID, Tamil/English issue, worker..."
                className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex gap-1.5 flex-wrap">
              {[
                { value: 'All', label: language === 'ta' ? 'அனைத்தும்' : 'All' },
                { value: 'NeedsWorker', label: language === 'ta' ? 'பணியாளர் தேவை' : 'Needs Worker' },
                { value: 'Reported', label: t.statuses['Reported'] },
                { value: 'Under Review', label: t.statuses['Under Review'] },
                { value: 'In Progress', label: t.statuses['In Progress'] },
                { value: 'Resolved', label: t.statuses['Resolved'] }
              ].map((st) => (
                <button
                  key={st.value}
                  type="button"
                  onClick={() => setQueueFilter(st.value)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                    queueFilter === st.value
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1 flex-1">
            {filteredQueue.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-8">No matching reports in this filter.</p>
            ) : (
              filteredQueue.map((item) => {
                const isSelected = item.id === activeIssue?.id;
                const workerAssigned = hasWorker(item);
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => setSelectedIssueId(item.id)}
                    className={`w-full p-3.5 rounded-2xl border transition text-left ${
                      isSelected
                        ? 'bg-slate-800 border-indigo-500 ring-2 ring-indigo-400/50'
                        : 'bg-slate-950/60 border-slate-800 hover:bg-slate-800/70'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-mono font-bold text-indigo-400">{item.id}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.status === 'Resolved'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : item.status === 'In Progress'
                          ? 'bg-amber-500/20 text-amber-300'
                          : item.status === 'Under Review'
                          ? 'bg-blue-500/20 text-blue-300'
                          : 'bg-purple-500/20 text-purple-300'
                      }`}>
                        {t.statuses[item.status] || item.status}
                      </span>
                    </div>
                    <h4 className="font-bold text-sm text-slate-100 line-clamp-2">{item.title}</h4>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1.5 gap-2">
                      <span className="truncate">{item.categoryIcon} {t.categories[item.category] || item.category}</span>
                      <span className={item.urgency === 'High' ? 'text-rose-400 font-bold shrink-0' : 'text-slate-400 shrink-0'}>
                        {item.urgency}
                      </span>
                    </div>
                    <div className="mt-2 pt-1.5 border-t border-slate-800/80 flex items-center gap-1.5 text-[11px]">
                      <HardHat className={`w-3.5 h-3.5 shrink-0 ${workerAssigned ? 'text-emerald-400' : 'text-amber-400'}`} />
                      <span className={workerAssigned ? 'text-emerald-300 font-semibold truncate' : 'text-amber-300 font-semibold'}>
                        {workerAssigned ? `${t.workerAssignedBadge} ${item.assignedWorker}` : t.unassignedWorker}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: View Issue & Assign Worker Form (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900 text-white border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-lg">
          {activeIssue ? (
            <form onSubmit={handleUpdate} className="space-y-5">
              {/* Citizen Issue Preview */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono text-indigo-400 font-bold block">
                      ISSUE: {activeIssue.id} • Reported by {activeIssue.reporter?.name || 'Citizen'}
                    </span>
                    <h3 className="font-extrabold text-base sm:text-lg text-white mt-0.5">
                      {activeIssue.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        readAloud(
                          `${activeIssue.title}. ${activeIssue.description}. ${activeIssue.location?.address || ''}`,
                          containsTamil(activeIssue.title + activeIssue.description) ? 'ta' : 'en'
                        )
                      }
                      className="px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{t.listenCard}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedIssue(activeIssue)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1"
                    >
                      <span>Timeline</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <img
                    src={activeIssue.photo}
                    alt={activeIssue.title}
                    className="w-full sm:w-32 h-24 object-cover rounded-xl border border-slate-700 shrink-0"
                  />
                  <div className="text-xs text-slate-300 space-y-1.5">
                    <p className="leading-relaxed">{activeIssue.description}</p>
                    <p className="text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>{activeIssue.location?.address}</span>
                    </p>
                    {hasWorker(activeIssue) && (
                      <p className="text-emerald-300 font-bold flex items-center gap-1.5">
                        <HardHat className="w-3.5 h-3.5" />
                        <span>{t.workerAssignedBadge} {activeIssue.assignedWorker}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Dedicated Assign Worker Section */}
              <div className="bg-indigo-950/40 border border-indigo-500/40 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-indigo-300">
                  <HardHat className="w-4 h-4" />
                  <span className="font-extrabold text-xs uppercase tracking-wider">
                    {t.assignWorkerLabel}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      {t.assignDepartmentLabel}
                    </label>
                    <select
                      value={department}
                      onChange={(e) => handleDepartmentChange(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {departments.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      {t.officerNameLabel}
                    </label>
                    <input
                      type="text"
                      value={assignedOfficer}
                      onChange={(e) => setAssignedOfficer(e.target.value)}
                      placeholder="e.g. Officer Anita Desai"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                {/* Quick-pick Department Workers */}
                <div>
                  <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Quick Pick Field Worker / Crew:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {deptWorkers.map((worker) => (
                      <button
                        key={worker}
                        type="button"
                        onClick={() => setAssignedWorker(worker)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition ${
                          assignedWorker === worker
                            ? 'bg-emerald-600 border-emerald-400 text-white shadow'
                            : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-indigo-400'
                        }`}
                      >
                        👷 {worker}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Assigned Worker Name / Crew
                    </label>
                    <input
                      type="text"
                      value={assignedWorker}
                      onChange={(e) => setAssignedWorker(e.target.value)}
                      placeholder="Enter worker name & crew ID..."
                      className="w-full px-3 py-2 bg-slate-950 border border-indigo-500/60 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      {t.targetDateLabel}
                    </label>
                    <input
                      type="date"
                      value={estimatedCompletion}
                      onChange={(e) => setEstimatedCompletion(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Status Workflow Buttons */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  {t.updateStatusLabel}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['Reported', 'Under Review', 'In Progress', 'Resolved'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setNewStatus(st)}
                      className={`p-2.5 rounded-xl text-xs font-bold border transition ${
                        newStatus === st
                          ? st === 'Resolved'
                            ? 'bg-emerald-600 border-emerald-400 text-white shadow-lg'
                            : 'bg-indigo-600 border-indigo-400 text-white shadow-lg'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {t.statuses[st] || st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Officer Action Note */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    {t.officialNoteLabel}
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setVoiceLang('ta')}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold ${voiceLang === 'ta' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                    >
                      தமிழ்
                    </button>
                    <button
                      type="button"
                      onClick={() => setVoiceLang('en')}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold ${voiceLang === 'en' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                    >
                      EN
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleNoteVoice}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1 ${
                        isRecordingNote ? 'bg-red-600 text-white animate-pulse' : 'bg-slate-800 text-emerald-300 hover:bg-slate-700'
                      }`}
                    >
                      {isRecordingNote ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
                      <span>{isRecordingNote ? 'Stop' : 'Speak Note'}</span>
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={officerNotes}
                  onChange={(e) => setOfficerNotes(e.target.value)}
                  placeholder="e.g. பணியாளர் முருகன் அனுப்பப்பட்டுள்ளார் / Dispatched worker Murugan for repair..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Resolution Proof Photo */}
              {newStatus === 'Resolved' && (
                <div className="bg-emerald-950/40 border border-emerald-600/40 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2 text-emerald-400">
                      <Sparkles className="w-4 h-4" />
                      <span className="font-bold text-xs uppercase tracking-wider">
                        {t.proofPhotoLabel}
                      </span>
                    </div>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold cursor-pointer transition">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Repair Photo</span>
                      <input type="file" accept="image/*" onChange={handleProofUpload} className="hidden" />
                    </label>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    {resolutionPhoto && !sampleResolutionPhotos.includes(resolutionPhoto) && (
                      <img src={resolutionPhoto} alt="Uploaded proof" className="w-16 h-16 rounded-xl object-cover border-2 border-emerald-400" />
                    )}
                    {sampleResolutionPhotos.map((url, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setResolutionPhoto(url)}
                        className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition ${
                          (resolutionPhoto === url || (!resolutionPhoto && i === 0))
                            ? 'border-emerald-400 ring-2 ring-emerald-300 scale-105'
                            : 'border-slate-700 opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img src={url} alt="Proof sample" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {feedbackMsg && (
                <div className="bg-emerald-500/20 border border-emerald-500 text-emerald-300 text-xs font-bold p-3 rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{feedbackMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isUpdating}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs sm:text-sm font-bold shadow-lg shadow-indigo-900/50 flex items-center justify-center gap-2 transition"
              >
                <Wrench className="w-4 h-4" />
                <span>{isUpdating ? t.updatingBtn : t.publishActionBtn}</span>
              </button>
            </form>
          ) : (
            <p className="text-slate-400 text-sm italic">Select an issue from the queue to view and assign a worker.</p>
          )}
        </div>
      </div>
    </div>
  );
}
