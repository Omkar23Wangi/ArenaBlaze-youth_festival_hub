import { useState, useEffect, useCallback } from 'react';
import { FaBrain, FaHistory, FaSync, FaTimes, FaCheckCircle, FaExclamationTriangle, FaInfoCircle, FaTimesCircle, FaChevronRight, FaCalendarAlt } from 'react-icons/fa';
import { IoSparkles } from 'react-icons/io5';
import { MdAutoGraph, MdInsights } from 'react-icons/md';

function getInsightStyle(type) {
  switch (type) {
    case 'positive': return { border: 'border-green-500/40', bg: 'bg-green-500/10', icon: <FaCheckCircle className="text-green-400 shrink-0" /> };
    case 'warning': return { border: 'border-yellow-400/40', bg: 'bg-yellow-400/10', icon: <FaExclamationTriangle className="text-yellow-400 shrink-0" /> };
    case 'critical': return { border: 'border-red-500/40', bg: 'bg-red-500/10', icon: <FaTimesCircle className="text-red-400 shrink-0" /> };
    default: return { border: 'border-white/20', bg: 'bg-white/5', icon: <FaInfoCircle className="text-blue-400 shrink-0" /> };
  }
}

function getConfidenceBadge(confidence) {
  switch (confidence) {
    case 'High': return 'bg-green-500/20 text-green-400 border-green-500/40';
    case 'Medium': return 'bg-yellow-400/20 text-yellow-400 border-yellow-400/40';
    default: return 'bg-gray-500/20 text-gray-400 border-gray-500/40';
  }
}

function getScoreColor(score) {
  if (score >= 80) return 'text-green-400';
  if (score >= 60) return 'text-neon-yellow';
  if (score >= 40) return 'text-orange-400';
  return 'text-red-400';
}

function getScoreBarColor(score) {
  if (score >= 80) return 'bg-green-400';
  if (score >= 60) return 'bg-neon-yellow';
  if (score >= 40) return 'bg-orange-400';
  return 'bg-red-400';
}

function formatTimestamp(iso) {
  if (!iso) return 'N/A';
  try {
    const d = new Date(iso);
    return d.toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: true
    });
  } catch {
    return iso;
  }
}

function AnalysisCard({ analysis }) {
  if (!analysis) return null;

  return (
    <div className="space-y-5">
      {/* Headline + Score */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1">
          <p className="text-white font-black text-lg sm:text-xl leading-snug">{analysis.headline}</p>
          <p className="text-gray-400 text-xs mt-1 uppercase tracking-widest font-bold flex items-center gap-1.5">
            <FaCalendarAlt className="text-neon-yellow" />
            Generated: {formatTimestamp(analysis.generatedAt)}
          </p>
        </div>
        <div className="flex flex-col items-center bg-black border-4 border-neon-yellow rounded-2xl px-6 py-3 shadow-[4px_4px_0px_#dfff00] min-w-[90px]">
          <span className={`text-3xl font-black ${getScoreColor(analysis.overallScore)}`}>{analysis.overallScore}</span>
          <span className="text-neon-yellow text-[10px] font-black uppercase tracking-widest">{analysis.scoreLabel}</span>
        </div>
      </div>

      {/* Score bar */}
      <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${getScoreBarColor(analysis.overallScore)}`}
          style={{ width: `${analysis.overallScore}%` }}
        />
      </div>

      {/* Key Insights */}
      <div>
        <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-2">
          <MdInsights className="text-neon-yellow text-base" /> Key Insights
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(analysis.keyInsights || []).map((insight, i) => {
            const style = getInsightStyle(insight.type);
            return (
              <div key={i} className={`border-2 ${style.border} ${style.bg} rounded-xl p-3 flex gap-3 items-start`}>
                <span className="text-base mt-0.5">{insight.icon}</span>
                <div>
                  <p className="text-white font-black text-xs uppercase tracking-tight">{insight.title}</p>
                  <p className="text-gray-300 text-[11px] mt-1 leading-relaxed">{insight.detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Predictions */}
      <div>
        <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-2">
          <MdAutoGraph className="text-neon-yellow text-base" /> Predictions & Trends
        </h4>
        <div className="space-y-2">
          {(analysis.predictions || []).map((pred, i) => (
            <div key={i} className="flex items-start gap-3 bg-white/5 border border-white/10 rounded-xl p-3">
              <FaChevronRight className="text-neon-yellow text-xs mt-1 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-white font-black text-xs">{pred.title}</span>
                  <span className={`text-[9px] font-black uppercase border px-1.5 py-0.5 rounded-full ${getConfidenceBadge(pred.confidence)}`}>
                    {pred.confidence} Confidence
                  </span>
                </div>
                <p className="text-gray-400 text-[11px] mt-1 leading-relaxed">{pred.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Recommendation */}
      {analysis.topRecommendation && (
        <div className="bg-neon-yellow/10 border-2 border-neon-yellow/50 rounded-xl p-4">
          <p className="text-neon-yellow font-black text-xs uppercase tracking-widest mb-1 flex items-center gap-2">
            <IoSparkles /> Priority Action Recommendation
          </p>
          <p className="text-white text-sm font-bold leading-relaxed">{analysis.topRecommendation}</p>
        </div>
      )}
    </div>
  );
}

function HistoryModal({ history, onClose, onSelect }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md" onClick={onClose}>
      <div
        className="bg-[#111] border-4 border-white/20 rounded-3xl w-full max-w-xl max-h-[85vh] overflow-hidden shadow-[12px_12px_0px_rgba(0,0,0,0.8)] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b-2 border-white/10 bg-black">
          <div>
            <h3 className="font-black uppercase text-white text-xl tracking-tight flex items-center gap-2">
              <FaHistory className="text-neon-yellow" /> Database Analysis Logs
            </h3>
            <p className="text-gray-400 text-[11px] uppercase tracking-widest font-bold mt-0.5">
              Historical AI evaluations stored in DB ({history.length} records)
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors p-2 text-lg">
            <FaTimes />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-5 space-y-3">
          {history.length === 0 ? (
            <div className="text-center text-gray-500 py-12 font-bold uppercase text-sm">
              No historical analysis records in database
            </div>
          ) : (
            history.map((item, i) => (
              <button
                key={item.id || i}
                onClick={() => { onSelect(item); onClose(); }}
                className="w-full text-left bg-white/5 hover:bg-white/10 border-2 border-white/10 hover:border-neon-yellow/60 rounded-2xl p-4 transition-all group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-[10px] text-neon-yellow font-black uppercase mb-1">
                      <FaCalendarAlt />
                      {formatTimestamp(item.generatedAt)}
                      {i === 0 && <span className="bg-neon-yellow text-black px-1.5 py-0.2 rounded text-[8px] font-black">LATEST</span>}
                    </div>
                    <p className="text-white font-black text-sm line-clamp-2 group-hover:text-neon-yellow transition-colors leading-snug">
                      {item.headline}
                    </p>
                  </div>
                  <div className="flex flex-col items-center bg-black/60 border border-white/20 rounded-xl px-3 py-1.5 min-w-[60px] shrink-0">
                    <span className={`text-base font-black ${getScoreColor(item.overallScore)}`}>{item.overallScore}</span>
                    <span className="text-[8px] uppercase font-black text-gray-400">{item.scoreLabel}</span>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default function AIAnalysisPanel() {
  const [analysis, setAnalysis] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [viewingHistory, setViewingHistory] = useState(false);

  // Fetch initial analysis & history from database endpoint on mount
  const fetchAnalysisData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/admin/ai-analysis', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        const data = await res.json();
        setHistory(data.history || []);
        if (data.latestAnalysis) {
          setAnalysis(data.latestAnalysis);
          setLoading(false);
          return;
        }
      }

      // No existing analysis or GET failed — auto-run new analysis
      setLoading(false);
      runNewAnalysis();
    } catch (e) {
      console.error('[AIAnalysisPanel] fetchAnalysisData error:', e);
      setLoading(false);
      runNewAnalysis(); // Try to generate instead of showing error
    }
  }, []);

  useEffect(() => {
    fetchAnalysisData();
  }, [fetchAnalysisData]);

  // Run new analysis and save to DB
  const runNewAnalysis = useCallback(async () => {
    setAnalyzing(true);
    setError(null);
    setViewingHistory(false);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/admin/ai-analysis', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      });

      let data;
      try {
        data = await res.json();
      } catch {
        throw new Error('Server returned an invalid response. Please try again.');
      }

      if (!res.ok) {
        throw new Error(data?.message || data?.detail || `Request failed with status ${res.status}`);
      }

      if (data.analysis) {
        setAnalysis(data.analysis);
      }
      if (data.history) {
        setHistory(data.history);
      }
    } catch (e) {
      console.error('[AIAnalysisPanel] Analysis error:', e);
      setError(e.message || 'Failed to generate analysis. Please try again.');
    } finally {
      setAnalyzing(false);
      setLoading(false);
    }
  }, []);

  const handleSelectHistory = (item) => {
    setAnalysis(item);
    setViewingHistory(true);
  };

  return (
    <>
      <div className="bg-white/5 border-4 border-white/10 rounded-4xl p-6 sm:p-8 shadow-[10px_10px_0px_rgba(223,255,0,0.08)] relative overflow-hidden mb-8">
        {/* Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-neon-yellow opacity-5 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-neon-yellow text-black p-2.5 rounded-xl border-2 border-black shadow-[3px_3px_0px_#000]">
              <FaBrain className="text-lg" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tighter text-white flex items-center gap-2">
                AI Data Analysis & Predictions
                <IoSparkles className="text-neon-yellow text-base" />
              </h2>
              <p className="text-gray-400 text-[10px] uppercase tracking-widest font-bold">
                Gemini AI Engine
              </p>
            </div>
            {viewingHistory && (
              <span className="bg-orange-500/20 border border-orange-500/40 text-orange-400 text-[10px] font-black uppercase px-2.5 py-1 rounded-full">
                Historical View
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowHistory(true)}
              className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border-2 border-white/20 text-white text-xs font-black uppercase px-4 py-2.5 rounded-xl transition-all"
            >
              <FaHistory /> History {history.length > 0 && <span className="bg-neon-yellow text-black text-[9px] font-black px-1.5 py-0.5 rounded-full">{history.length}</span>}
            </button>
            <button
              onClick={runNewAnalysis}
              disabled={analyzing}
              className="flex items-center gap-2 bg-neon-yellow hover:bg-white text-black text-xs font-black uppercase px-4 py-2.5 rounded-xl border-2 border-black shadow-[3px_3px_0px_#000] hover:shadow-none transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <FaSync className={analyzing ? 'animate-spin' : ''} />
              {analyzing ? 'Analyzing...' : 'Refresh Analysis'}
            </button>
          </div>
        </div>

        {/* Loading State */}
        {(loading || analyzing) && (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-neon-yellow/30 border-t-neon-yellow rounded-full animate-spin" />
              <FaBrain className="absolute inset-0 m-auto text-neon-yellow text-lg" />
            </div>
            <div className="text-center">
              <p className="text-white font-black uppercase text-sm animate-pulse">Running Gemini AI Analysis...</p>
              <p className="text-gray-400 text-xs mt-1 uppercase tracking-widest">Evaluating platform metrics & storing logs</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {!loading && !analyzing && error && (
          <div className="bg-red-500/10 border-2 border-red-500/40 rounded-2xl p-6 text-center">
            <FaTimesCircle className="text-red-400 text-3xl mx-auto mb-3" />
            <p className="text-red-400 font-black uppercase text-sm mb-1">Analysis Failed</p>
            <p className="text-gray-400 text-xs mb-1">{error}</p>
            <p className="text-gray-500 text-[10px] mb-4">The smart fallback analysis will be used if AI is unavailable.</p>
            <button
              onClick={runNewAnalysis}
              className="mt-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-400 text-xs font-black uppercase px-4 py-2 rounded-lg transition-all"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Content */}
        {!loading && !analyzing && !error && analysis && (
          <AnalysisCard analysis={analysis} />
        )}
      </div>

      {/* History Modal */}
      {showHistory && (
        <HistoryModal
          history={history}
          onClose={() => setShowHistory(false)}
          onSelect={handleSelectHistory}
        />
      )}
    </>
  );
}
