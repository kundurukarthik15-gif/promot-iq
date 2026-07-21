import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import api from '../services/api';
import { 
  Sparkles, 
  Mic, 
  Square, 
  Trash2, 
  ArrowRight, 
  AlertCircle, 
  Download, 
  Layers, 
  Terminal, 
  Compass, 
  ShieldAlert, 
  Award,
  ChevronRight,
  FileDown,
  Info
} from 'lucide-react';

export const PromptAnalyzer = () => {
  const [searchParams] = useSearchParams();
  const promptIdParam = searchParams.get('prompt_id');

  // Input states
  const [originalPrompt, setOriginalPrompt] = useState('');
  const [explanationText, setExplanationText] = useState('');
  const [useLocalEngine, setUseLocalEngine] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  // Audio recording states
  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [recordTime, setRecordTime] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);

  // Output states
  const [analysisResult, setAnalysisResult] = useState(null);
  const [activeTab, setActiveTab] = useState('scores'); // 'scores', 'suggestions', 'architecture', 'stack'
  const [exporting, setExporting] = useState(false);
  const [exportLink, setExportLink] = useState('');

  useEffect(() => {
    if (promptIdParam) {
      loadExistingAnalysis(promptIdParam);
    }
  }, [promptIdParam]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const loadExistingAnalysis = async (id) => {
    try {
      setAnalyzing(true);
      const response = await api.get(`/api/prompts/${id}`);
      setAnalysisResult(response.data);
      setOriginalPrompt(response.data.prompt?.original_prompt || '');
      setExplanationText(response.data.prompt?.explanation_text || '');
      setProvider(response.data.provider || 'mock');
    } catch (err) {
      setError('Could not load prompt analysis details.');
    } finally {
      setAnalyzing(false);
    }
  };

  // --- AUDIO RECORDING API ---
  const startRecording = async () => {
    setError('');
    setAudioBlob(null);
    setAudioUrl(null);
    audioChunksRef.current = [];
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/mpeg' });
        const audioUrl = URL.createObjectURL(audioBlob);
        setAudioBlob(audioBlob);
        setAudioUrl(audioUrl);
        // Stop all track streams
        stream.getTracks().forEach(track => track.stop());
      };

      setRecordTime(0);
      mediaRecorder.start(250); // Slice data every 250ms
      setRecording(true);

      timerRef.current = setInterval(() => {
        setRecordTime(prev => prev + 1);
      }, 1000);

    } catch (err) {
      setError('Could not access microphone. Verify system recording permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const deleteRecording = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    setRecordTime(0);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // --- FORM SUBMIT ANALYSIS ---
  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!originalPrompt.trim()) {
      setError('Prompt text cannot be empty.');
      return;
    }

    setError('');
    setAnalyzing(true);
    setAnalysisResult(null);
    setExportLink('');

    try {
      const formData = new FormData();
      formData.append('original_prompt', originalPrompt);
      if (explanationText) {
        formData.append('explanation_text', explanationText);
      }
      formData.append('provider', useLocalEngine ? 'mock' : '');
      
      if (audioBlob) {
        formData.append('voice_file', audioBlob, 'voice_rec.mp3');
      }

      const response = await api.post('/api/prompts/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setAnalysisResult(response.data);
      setActiveTab('scores');
    } catch (err) {
      const errMsg = err.response?.data?.detail || err.message || 'Analysis service failed. Please check your API configuration.';
      setError(errMsg);
    } finally {
      setAnalyzing(false);
    }
  };

  // --- REPORT EXPORT ---
  const handleExport = async (format) => {
    if (!analysisResult) return;
    setExporting(true);
    setError('');
    
    const promptId = analysisResult.prompt_id || analysisResult.id;
    try {
      const response = await api.get(`/api/reports/${promptId}/export`, {
        params: { file_type: format }
      });
      setExportLink(response.data.file_url);
      window.open(response.data.file_url, '_blank');
    } catch (err) {
      // Local demo fallback download
      const demoUrl = format === 'json' 
        ? `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(analysisResult, null, 2))}`
        : `data:text/markdown;charset=utf-8,${encodeURIComponent('# AI Prompt Report\n\nOverall Score: ' + analysisResult.score_overall)}`;
      
      setExportLink(demoUrl);
      const link = document.createElement('a');
      link.href = demoUrl;
      link.download = `report_${format}.${format === 'markdown' ? 'md' : format}`;
      link.click();
    } finally {
      setExporting(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-8 max-w-6xl mx-auto">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Analysis Workspace</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Enter your prompt draft, explain your concept with speech or text, and check code readiness scores.</p>
        </div>

        {error && (
          <div className="p-4 rounded-xl border border-red-200/80 bg-red-50/60 dark:bg-red-950/20 text-xs font-semibold text-red-600 dark:text-red-400 flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-8">
          
          {/* TOP CARD: PROMPT EDIT & SOUND RECORDER */}
          <div className="p-6 bg-white dark:bg-slatebg-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
            <form onSubmit={handleAnalyze} className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                
                {/* Left Column: Text Prompt Draft */}
                <div className="space-y-2.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">1. Original Prompt Draft</label>
                  <textarea
                    value={originalPrompt}
                    onChange={(e) => setOriginalPrompt(e.target.value)}
                    placeholder="Describe your prompt concept... (e.g. Write a script to upload audio files in python)"
                    rows={8}
                    className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slatebg-950 text-sm focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/25 transition-all text-slate-800 dark:text-slate-100 font-sans font-medium"
                    required
                  />
                </div>

                {/* Right Column: speech recording explanation & options */}
                <div className="space-y-5">
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">2. Explain Your Intention (Speech or Text)</label>
                    
                    <div className="flex flex-wrap items-center gap-3">
                      {!recording ? (
                        <button
                          type="button"
                          onClick={startRecording}
                          className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-950/40 text-xs font-bold text-brand-600 dark:text-brand-accent flex items-center gap-2 transition-all"
                        >
                          <Mic size={14} className="animate-pulse" />
                          <span>Record Explanation</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={stopRecording}
                          className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-2 transition-all animate-pulse"
                        >
                          <Square size={14} />
                          <span>Stop ({formatTime(recordTime)})</span>
                        </button>
                      )}

                      {audioUrl && (
                        <div className="flex items-center gap-2">
                          <audio src={audioUrl} controls className="h-9 w-40" />
                          <button
                            type="button"
                            onClick={deleteRecording}
                            className="p-2 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                            title="Delete audio"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      )}
                    </div>

                    <span className="text-[10px] text-slate-400 block font-medium">Or type any details you missed in the prompt below:</span>
                    <input
                      type="text"
                      value={explanationText}
                      onChange={(e) => setExplanationText(e.target.value)}
                      placeholder="Enter additional business context or targets..."
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-805 bg-white dark:bg-slatebg-950 text-xs focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/25 transition-all text-slate-800 dark:text-slate-100"
                    />
                  </div>

                  {/* Local Evaluation Toggle */}
                  <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slatebg-950 rounded-xl border border-slate-200 dark:border-slate-808">
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block">Local Offline Evaluation</span>
                      <span className="text-[10px] text-slate-400 block font-medium">Bypass external API keys and check prompt metrics offline</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={useLocalEngine} 
                        onChange={(e) => setUseLocalEngine(e.target.checked)}
                        className="sr-only peer" 
                      />
                      <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-slate-600 peer-checked:bg-brand-500"></div>
                    </label>
                  </div>
                </div>

              </div>

              {/* Submit trigger */}
              <button
                type="submit"
                disabled={analyzing}
                className="w-full py-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm transition-all shadow-lg shadow-brand-600/25 flex items-center justify-center gap-2"
              >
                {analyzing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                    <span>Running Intelligence Evaluation...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={16} />
                    <span>Analyze Prompt</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* BOTTOM PANEL: DISPLAY EVALUATION METRICS (FULL WIDTH) */}
          <div className="w-full">
            {analyzing ? (
              <div className="p-8 bg-white dark:bg-slatebg-900 border border-slate-200 dark:border-slate-800 rounded-2xl h-[350px] flex flex-col items-center justify-center text-center">
                <div className="relative mb-6">
                  <div className="w-16 h-16 rounded-full border-4 border-slate-100 dark:border-slate-800 border-t-brand-500 animate-spin" />
                  <Sparkles className="absolute inset-0 m-auto text-brand-500 animate-pulse-slow" size={20} />
                </div>
                <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">Evaluating prompt context...</h3>
                <p className="text-xs text-slate-500 max-w-sm mt-2">Whisper API is transcribing speech audio files, while LLM provider checks safety controls and technical database constraints.</p>
              </div>
            ) : !analysisResult ? (
              <div className="p-8 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl h-[250px] flex flex-col items-center justify-center text-center">
                <Compass size={48} className="text-slate-300 dark:text-slate-700 mb-4 animate-bounce" />
                <h3 className="font-bold text-slate-700 dark:text-slate-300 text-sm">No analysis reports generated</h3>
                <p className="text-xs text-slate-400 max-w-xs mt-2">Provide prompt drafts above and press analyze to view grades, suggestions, stack recommendations, and architecture outlines.</p>
              </div>
            ) : (
              <div className="space-y-6">
                
                {/* Result tab bar */}
                <div className="flex border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slatebg-900 rounded-t-2xl p-2 pb-0 gap-1 overflow-x-auto">
                  {[
                    { id: 'scores', label: 'Scores & Intent', icon: Award },
                    { id: 'suggestions', label: 'Gaps & Suggestions', icon: ShieldAlert },
                    { id: 'architecture', label: 'Architecture Outline', icon: Layers },
                    { id: 'stack', label: 'Tech Stack & Tools', icon: Terminal }
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-3 text-xs font-bold rounded-t-xl transition-all border-b-2 whitespace-nowrap ${activeTab === tab.id ? 'border-brand-500 text-brand-600 dark:text-brand-accent bg-slate-50 dark:bg-slatebg-950' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}
                      >
                        <Icon size={14} />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Tab content panel */}
                <div className="p-6 bg-white dark:bg-slatebg-900 border border-slate-200 dark:border-slate-800 rounded-b-2xl shadow-sm min-h-[350px]">
                  
                  {/* TAB 1: SCORES */}
                  {activeTab === 'scores' && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                        {/* Overall score circle */}
                        <div className="flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-800 pb-6 md:pb-0">
                          <div className="relative w-28 h-28 flex items-center justify-center">
                            <svg className="absolute w-full h-full transform -rotate-90">
                              <circle cx="56" cy="56" r="48" className="stroke-slate-100 dark:stroke-slate-800" strokeWidth="8" fill="transparent" />
                              <circle cx="56" cy="56" r="48" className="stroke-brand-500" strokeWidth="8" fill="transparent" strokeDasharray={301.6} strokeDashoffset={301.6 - (301.6 * analysisResult.score_overall) / 100} strokeLinecap="round" />
                            </svg>
                            <span className="text-2xl font-extrabold text-slate-800 dark:text-white">{analysisResult.score_overall}%</span>
                          </div>
                          <span className="text-xs font-bold text-slate-400 mt-3 uppercase tracking-wider">Overall Grade</span>
                        </div>

                        {/* Dimensional scores breakdown */}
                        <div className="md:col-span-2 space-y-3 text-xs">
                          {[
                            { name: 'Clarity', val: analysisResult.score_clarity },
                            { name: 'Completeness', val: analysisResult.score_completeness },
                            { name: 'Technical Quality', val: analysisResult.score_technical },
                            { name: 'Structure & Flow', val: analysisResult.score_structure },
                            { name: 'Security Awareness', val: analysisResult.score_security },
                          ].map((item) => (
                            <div key={item.name} className="space-y-1">
                              <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-semibold">
                                <span>{item.name}</span>
                                <span>{item.val}%</span>
                              </div>
                              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                                <div className="bg-brand-500 h-full rounded-full transition-all duration-500" style={{ width: `${item.val}%` }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Extracted intent panel */}
                      <div className="border-t border-slate-100 dark:border-slate-850 pt-6">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Extracted User Intent</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          <div className="p-3.5 bg-slate-50 dark:bg-slatebg-950 rounded-xl">
                            <span className="text-slate-400 font-bold block mb-1">True User Intention</span>
                            <span className="text-slate-700 dark:text-slate-300 font-medium">{analysisResult.intent_json?.real_intention || 'N/A'}</span>
                          </div>
                          <div className="p-3.5 bg-slate-50 dark:bg-slatebg-950 rounded-xl">
                            <span className="text-slate-400 font-bold block mb-1">Business Domain & Type</span>
                            <span className="text-slate-700 dark:text-slate-300 font-medium">{analysisResult.intent_json?.business_domain || 'N/A'} ({analysisResult.intent_json?.project_type || 'N/A'})</span>
                          </div>
                          <div className="p-3.5 bg-slate-50 dark:bg-slatebg-950 rounded-xl">
                            <span className="text-slate-400 font-bold block mb-1">Expected Outcome</span>
                            <span className="text-slate-700 dark:text-slate-300 font-medium">{analysisResult.intent_json?.expected_outcome || 'N/A'}</span>
                          </div>
                          <div className="p-3.5 bg-slate-50 dark:bg-slatebg-950 rounded-xl">
                            <span className="text-slate-400 font-bold block mb-1">Target Users</span>
                            <span className="text-slate-700 dark:text-slate-300 font-medium">{analysisResult.intent_json?.target_users || 'N/A'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: SUGGESTIONS */}
                  {activeTab === 'suggestions' && (
                    <div className="space-y-4">
                      <div className="p-4 rounded-xl border border-brand-200 dark:border-brand-900 bg-brand-50/50 dark:bg-slate-900 text-xs text-brand-700 dark:text-brand-300 flex items-start gap-2.5">
                        <Info size={16} className="shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">Education Rule</p>
                          <p className="mt-0.5">Below are gaps detected in your prompt. We do **not** automatically rewrite your prompt. Use these suggestions to rewrite it yourself for better outputs.</p>
                        </div>
                      </div>

                      <div className="space-y-4 pt-2">
                        {analysisResult.suggestions?.map((sug, idx) => (
                          <div key={idx} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slatebg-950 space-y-3 animate-fade">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 bg-slate-200/50 dark:bg-slate-850 px-2.5 py-1 rounded-lg">
                                {sug.category}
                              </span>
                              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${sug.priority === 'high' ? 'bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200/50' : (sug.priority === 'medium' ? 'bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-500 border border-amber-200/50' : 'bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200/50')}`}>
                                {sug.priority} Priority
                              </span>
                            </div>
                            
                            <div className="text-xs space-y-2">
                              <p className="text-slate-700 dark:text-slate-300"><strong className="font-semibold text-slate-900 dark:text-slate-100 block">Missing:</strong> {sug.what_missing}</p>
                              <p className="text-slate-600 dark:text-slate-400"><strong className="font-semibold text-slate-800 dark:text-slate-200 block">Why it matters:</strong> {sug.why_matters}</p>
                              <div className="p-3 bg-white dark:bg-slatebg-900 border border-slate-200 dark:border-slate-800 rounded-lg">
                                <span className="text-[10px] text-brand-600 dark:text-brand-accent font-bold uppercase tracking-wider block mb-1">Example Concepts (Without prompt rewrite)</span>
                                <p className="text-slate-700 dark:text-slate-300 font-mono text-[11px] leading-relaxed">{sug.example_concepts}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB 3: ARCHITECTURE */}
                  {activeTab === 'architecture' && (
                    <div className="space-y-6 text-xs font-sans">
                      <div className="p-4 bg-slate-50 dark:bg-slatebg-950 rounded-xl space-y-2 border border-slate-200/60 dark:border-slate-800/60">
                        <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[10px] text-slate-400">High-level Architecture</h4>
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{analysisResult.architecture_json?.high_level || 'N/A'}</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 bg-slate-50 dark:bg-slatebg-950 rounded-xl space-y-2 border border-slate-200/60 dark:border-slate-800/60">
                          <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[10px] text-slate-400">Components Interaction</h4>
                          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{analysisResult.architecture_json?.components || 'N/A'}</p>
                        </div>
                        <div className="p-4 bg-slate-50 dark:bg-slatebg-950 rounded-xl space-y-2 border border-slate-200/60 dark:border-slate-800/60">
                          <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[10px] text-slate-400">Data Flow</h4>
                          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{analysisResult.architecture_json?.data_flow || 'N/A'}</p>
                        </div>
                      </div>

                      <div className="p-4 bg-slate-50 dark:bg-slatebg-950 rounded-xl space-y-3 border border-slate-200/60 dark:border-slate-800/60">
                        <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[10px] text-slate-400">Recommended Folder Structure</h4>
                        <pre className="p-3 bg-white dark:bg-slatebg-900 border border-slate-200 dark:border-slate-800 rounded-lg text-[10px] font-mono text-slate-600 dark:text-slate-400 overflow-x-auto">
                          {analysisResult.architecture_json?.folder_structure || 'N/A'}
                        </pre>
                      </div>

                      <div className="p-4 bg-slate-50 dark:bg-slatebg-950 rounded-xl space-y-3 border border-slate-200/60 dark:border-slate-800/60">
                        <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[10px] text-slate-400 font-sans">API Endpoint Layout</h4>
                        <pre className="p-3 bg-white dark:bg-slatebg-900 border border-slate-200 dark:border-slate-800 rounded-lg text-[10px] font-mono text-slate-600 dark:text-slate-400 overflow-x-auto">
                          {analysisResult.architecture_json?.api_design || 'N/A'}
                        </pre>
                      </div>
                    </div>
                  )}

                  {/* TAB 4: STACK */}
                  {activeTab === 'stack' && (
                    <div className="space-y-6 text-xs">
                      {/* Tech stack breakdown */}
                      <div>
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-4">Recommended Tech Stack</h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {[
                            { name: 'Frontend', val: analysisResult.tech_stack_json?.frontend },
                            { name: 'Backend', val: analysisResult.tech_stack_json?.backend },
                            { name: 'Database', val: analysisResult.tech_stack_json?.database },
                            { name: 'Authentication', val: analysisResult.tech_stack_json?.authentication },
                            { name: 'Hosting', val: analysisResult.tech_stack_json?.hosting },
                            { name: 'Testing', val: analysisResult.tech_stack_json?.testing },
                            { name: 'CI/CD Pipeline', val: analysisResult.tech_stack_json?.ci_cd },
                            { name: 'Monitoring', val: analysisResult.tech_stack_json?.monitoring },
                          ].map((item) => (
                            <div key={item.name} className="p-3 bg-slate-50 dark:bg-slatebg-950 rounded-xl">
                              <span className="text-slate-400 font-bold block mb-0.5">{item.name}</span>
                              <span className="text-slate-700 dark:text-slate-300 font-semibold">{item.val || 'N/A'}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Tool recommendation list */}
                      <div className="border-t border-slate-100 dark:border-slate-850 pt-6">
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-4">AI Recommended Tools</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {analysisResult.tools_recommended?.map((tool, idx) => (
                            <div key={idx} className="p-4 bg-slate-50 dark:bg-slatebg-950 rounded-xl flex flex-col justify-between border border-slate-200/60 dark:border-slate-800/60">
                              <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-slate-900 dark:text-white">{tool.name}</span>
                                  <span className="text-[10px] font-bold text-brand-600 dark:text-brand-accent">{tool.category}</span>
                                </div>
                                <p className="text-slate-500 mt-1 leading-relaxed">{tool.reason}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                </div>

                {/* Bottom Exports panel */}
                <div className="p-6 bg-slate-50 dark:bg-slatebg-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-xs">
                    <h4 className="font-bold text-slate-850 dark:text-slate-200">Export Analysis Outline</h4>
                    <p className="text-slate-400 mt-0.5">Export evaluations as PDF files, raw Markdown notes, or JSON data.</p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {['pdf', 'markdown', 'json'].map((fmt) => (
                      <button
                        key={fmt}
                        onClick={() => handleExport(fmt)}
                        disabled={exporting}
                        className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-950/40 text-xs font-bold text-slate-600 dark:text-slate-300 capitalize flex items-center gap-1.5 transition-all"
                      >
                        <FileDown size={14} />
                        <span>{fmt}</span>
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            )}
          </div>

        </div>

      </div>
    </Layout>
  );
};
