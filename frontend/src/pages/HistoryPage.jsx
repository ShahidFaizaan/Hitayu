import { useEffect, useState } from 'react';
import API from '../api/client';
import { History, Trash2, ChevronDown, ChevronUp, Download, Loader, Stethoscope } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const SEV_COLOR = {
  LOW: 'severity-LOW', MODERATE: 'severity-MODERATE', CRITICAL: 'severity-CRITICAL',
};

function HistoryCard({ entry, onDelete }) {
  const [open, setOpen] = useState(false);
  const date = new Date(entry.timestamp + 'Z');
  const formatted = date.toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
  const top = entry.predictions?.[0];

  const downloadPDF = async () => {
    const { default: jsPDF } = await import('jspdf');
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.setTextColor(20, 184, 166);
    doc.text('HITAYU Health Report', 20, 20);
    doc.setFontSize(11);
    doc.setTextColor(80, 80, 80);
    doc.text(`Generated: ${formatted}`, 20, 32);
    doc.text(`Overall Severity: ${entry.overall_severity}`, 20, 42);
    doc.text(`Symptoms Reported: ${entry.symptoms?.join(', ') || 'N/A'}`, 20, 52, { maxWidth: 170 });
    doc.setFontSize(14);
    doc.setTextColor(20, 20, 20);
    doc.text('Predictions:', 20, 72);
    let y = 82;
    (entry.predictions || []).forEach((p, i) => {
      doc.setFontSize(12);
      doc.text(`${i + 1}. ${p.disease} — ${p.confidence}% (${p.severity})`, 20, y);
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`   ${p.description}`, 20, y + 7, { maxWidth: 170 });
      doc.text(`   First Aid: ${p.first_aid}`, 20, y + 14, { maxWidth: 170 });
      doc.setTextColor(20, 20, 20);
      y += 30;
    });
    doc.setFontSize(9);
    doc.setTextColor(150, 150, 150);
    doc.text('This report is AI-generated and does not replace professional medical advice.', 20, 275);
    doc.save(`hitayu-report-${entry.id}.pdf`);
  };

  return (
    <div className="glass-card overflow-hidden">
      <div className="flex items-center justify-between p-5">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center flex-shrink-0">
            <Stethoscope size={18} className="text-teal-400" />
          </div>
          <div>
            <p className="font-semibold text-white">{top?.disease || 'Unknown'}</p>
            <p className="text-xs text-slate-500 mt-0.5">{formatted}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${SEV_COLOR[entry.overall_severity] || 'severity-LOW'}`}>
            {entry.overall_severity}
          </span>
          <button onClick={downloadPDF} id={`dl-${entry.id}`}
            className="p-1.5 text-slate-400 hover:text-teal-400 transition-colors" title="Download PDF">
            <Download size={16} />
          </button>
          <button onClick={() => onDelete(entry.id)}
            className="p-1.5 text-slate-400 hover:text-red-400 transition-colors" title="Delete">
            <Trash2 size={16} />
          </button>
          <button onClick={() => setOpen(!open)} className="p-1.5 text-slate-400 hover:text-white transition-colors">
            {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-white/5 px-5 pb-5 pt-4 space-y-4">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Symptoms Reported</p>
            <div className="flex flex-wrap gap-1.5">
              {(entry.symptoms || []).map(s => (
                <span key={s} className="text-xs bg-dark-700 border border-white/10 text-slate-400 px-2 py-0.5 rounded-md">{s.replace(/_/g,' ')}</span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Predictions</p>
            <div className="space-y-2">
              {(entry.predictions || []).map((p, i) => (
                <div key={i} className="flex items-center justify-between bg-dark-700 rounded-lg px-3 py-2">
                  <span className="text-sm text-white">{p.disease}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-teal-400 font-semibold">{p.confidence}%</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${SEV_COLOR[p.severity] || ''}`}>{p.severity}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function HistoryPage() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    API.get('/api/v1/history')
      .then(({ data }) => setEntries(data.history))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    await API.delete(`/api/v1/history/${id}`).catch(console.error);
    setEntries(prev => prev.filter(e => e.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Health History</h1>
          <p className="text-slate-400 mt-1">Your past predictions & downloadable PDF reports</p>
        </div>
        <button onClick={() => navigate('/check')} className="btn-primary flex items-center gap-2">
          <Stethoscope size={16} /> New Check
        </button>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader size={32} className="text-teal-500 animate-spin" />
        </div>
      )}

      {!loading && entries.length === 0 && (
        <div className="text-center py-20">
          <History size={48} className="text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 text-lg">No history yet.</p>
          <p className="text-slate-500 text-sm mt-1">Complete a health check to see results here.</p>
          <button onClick={() => navigate('/check')} className="btn-primary mt-6">Start Your First Check</button>
        </div>
      )}

      {!loading && entries.length > 0 && (
        <div className="space-y-3">
          {entries.map(entry => (
            <HistoryCard key={entry.id} entry={entry} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
