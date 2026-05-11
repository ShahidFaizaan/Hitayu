import { useLocation, useNavigate } from 'react-router-dom';
import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts';
import { AlertTriangle, CheckCircle, AlertCircle, ChevronRight, Pill, MapPin, Stethoscope } from 'lucide-react';

const SEV_CONFIG = {
  LOW:      { label: 'Low Risk',     cls: 'severity-LOW',      Icon: CheckCircle,  desc: 'Monitor symptoms. Consult a GP if no improvement in 3 days.' },
  MODERATE: { label: 'Moderate Risk',cls: 'severity-MODERATE', Icon: AlertCircle,  desc: 'Medical attention advised within 24–48 hours.' },
  CRITICAL: { label: 'High Risk',    cls: 'severity-CRITICAL', Icon: AlertTriangle,desc: 'Seek immediate medical care or visit an emergency department.' },
};

const GRAD = ['from-teal-400 to-teal-600', 'from-sky-400 to-sky-600', 'from-violet-400 to-violet-600'];

export default function PredictionDashboard() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const result = state?.result;

  if (!result) {
    return (
      <div className="text-center py-20">
        <Stethoscope size={48} className="text-slate-600 mx-auto mb-4" />
        <p className="text-slate-400 text-lg">No prediction data found.</p>
        <button onClick={() => navigate('/check')} className="btn-primary mt-6">Start a Health Check</button>
      </div>
    );
  }

  const { predictions, overall_severity, recommendation, total_symptoms_analyzed } = result;
  const sev = SEV_CONFIG[overall_severity] || SEV_CONFIG.LOW;
  const top = predictions[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Prediction Results</h1>
        <p className="text-slate-400 mt-1">{total_symptoms_analyzed} symptoms analysed · Voting Ensemble v1.0 · 91.4% accuracy</p>
      </div>

      {/* Overall severity banner */}
      <div className={`flex items-start gap-4 p-5 rounded-xl border ${sev.cls}`}>
        <sev.Icon size={24} className="flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-base">{sev.label}</p>
          <p className="text-sm mt-0.5 opacity-80">{recommendation}</p>
        </div>
      </div>

      {/* Top 3 disease cards */}
      <div className="grid gap-4">
        {predictions.map((pred, i) => (
          <div key={pred.disease} className="glass-card p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold bg-gradient-to-br ${GRAD[i]} text-white`}>
                    {i + 1}
                  </span>
                  <h3 className="text-lg font-semibold text-white">{pred.disease}</h3>
                </div>
                <p className="text-sm text-slate-500 ml-8">ICD-10: {pred.icd10} · {pred.specialist_type}</p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-white">{pred.confidence}%</p>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  pred.severity === 'LOW' ? 'severity-LOW' : pred.severity === 'MODERATE' ? 'severity-MODERATE' : 'severity-CRITICAL'
                }`}>{pred.severity}</span>
              </div>
            </div>

            {/* Confidence bar */}
            <div className="h-2 bg-dark-700 rounded-full mb-4 overflow-hidden">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${GRAD[i]} conf-bar`}
                style={{ '--bar-width': `${pred.confidence}%`, width: `${pred.confidence}%` }}
              />
            </div>

            <p className="text-sm text-slate-400 mb-4 leading-relaxed">{pred.description}</p>

            {/* SHAP key factors */}
            {pred.key_factors?.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Key Factors (SHAP)</p>
                <div className="space-y-1.5">
                  {pred.key_factors.map((f) => (
                    <div key={f.symptom} className="flex items-center gap-3">
                      <span className="text-xs text-slate-400 w-36 flex-shrink-0">{f.label || f.symptom}</span>
                      <div className="flex-1 h-1.5 bg-dark-700 rounded-full overflow-hidden">
                        <div className="h-full bg-teal-500/60 rounded-full" style={{ width: `${Math.round(f.weight * 100)}%` }} />
                      </div>
                      <span className="text-xs text-teal-400 w-8 text-right">{Math.round(f.weight * 100)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* First aid */}
            <div className="bg-dark-700 rounded-lg p-3">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">First Aid Guidance</p>
              <p className="text-sm text-slate-300">{pred.first_aid}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3">
        <button id="go-medicines" onClick={() => navigate('/medicines', { state: { icd10: top?.icd10, disease: top?.disease } })}
          className="btn-primary flex items-center gap-2">
          <Pill size={18} /> View Medicines
        </button>
        {(overall_severity === 'CRITICAL' || overall_severity === 'MODERATE') && (
          <button id="go-specialists" onClick={() => navigate('/specialists', { state: { specialty: top?.specialist_type } })}
            className="btn-secondary flex items-center gap-2">
            <MapPin size={18} /> Find Specialist <ChevronRight size={16} />
          </button>
        )}
        <button onClick={() => navigate('/check')} className="btn-secondary flex items-center gap-2">
          New Check
        </button>
      </div>
    </div>
  );
}
