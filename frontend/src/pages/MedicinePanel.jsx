import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import API from '../api/client';
import { Pill, ChevronDown, ChevronUp, AlertTriangle, Package, Loader } from 'lucide-react';

const FLAG_LABELS = { 0: 'OTC', 1: 'Prescription', 2: 'Specialist Only' };
const FLAG_COLORS = {
  0: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  1: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  2: 'bg-red-500/20 text-red-400 border-red-500/30',
};

function MedicineCard({ med }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="glass-card overflow-hidden">
      <button id={`med-${med.medicine_id}`}
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-white/5 transition-colors">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center flex-shrink-0">
            <Pill size={18} className="text-teal-400" />
          </div>
          <div>
            <p className="font-semibold text-white">{med.generic_name}</p>
            <p className="text-xs text-slate-500 mt-0.5">{med.brand_names}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${FLAG_COLORS[med.severity_flag]}`}>
            {FLAG_LABELS[med.severity_flag]}
          </span>
          {open ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
        </div>
      </button>
      {open && (
        <div className="border-t border-white/5 px-5 pb-5 pt-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-dark-700 rounded-lg p-3">
              <p className="text-xs text-slate-500 mb-1">Form</p>
              <p className="text-sm text-white font-medium">{med.dosage_form}</p>
            </div>
            <div className="bg-dark-700 rounded-lg p-3">
              <p className="text-xs text-slate-500 mb-1">Dosage</p>
              <p className="text-sm text-white font-medium">{med.dosage_range}</p>
            </div>
          </div>
          <div className="flex gap-2 items-start bg-amber-500/10 border border-amber-500/20 rounded-lg p-3">
            <AlertTriangle size={15} className="text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-amber-400 mb-0.5">Contraindications</p>
              <p className="text-sm text-slate-300">{med.contraindications}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MedicinePanel() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [icd10, setIcd10] = useState(state?.icd10 || '');
  const [disease, setDisease] = useState(state?.disease || '');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!icd10) return;
    setLoading(true);
    API.get(`/api/v1/medicines/${icd10}`)
      .then(({ data }) => setMedicines(data.medicines))
      .catch(() => setError('Could not load medicines.'))
      .finally(() => setLoading(false));
  }, [icd10]);

  const COMMON = [
    { label: 'Common Cold', icd10: 'J00' }, { label: 'Influenza', icd10: 'J11' },
    { label: 'COVID-19', icd10: 'U07.1' }, { label: 'Pneumonia', icd10: 'J18' },
    { label: 'Asthma', icd10: 'J45' }, { label: 'Hypertension', icd10: 'I10' },
    { label: 'Diabetes T2', icd10: 'E11' }, { label: 'Dengue', icd10: 'A90' },
    { label: 'Migraine', icd10: 'G43' }, { label: 'GERD', icd10: 'K21' },
    { label: 'UTI', icd10: 'N39.0' }, { label: 'Kidney Stones', icd10: 'N20' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Medicine Recommendations</h1>
        <p className="text-slate-400 mt-1">Doctor-validated formulary from SAP HANA Cloud</p>
      </div>

      {/* Quick select */}
      <div className="glass-card p-5">
        <p className="text-sm font-medium text-slate-400 mb-3">Select a disease to view medicines</p>
        <div className="flex flex-wrap gap-2">
          {COMMON.map(({ label, icd10: code }) => (
            <button key={code} id={`med-select-${code.replace('.', '-')}`}
              onClick={() => { setIcd10(code); setDisease(label); setError(''); }}
              className={`symptom-pill ${icd10 === code ? 'selected' : ''}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {disease && (
        <div className="flex items-center gap-2 text-lg font-semibold text-white">
          <Package size={20} className="text-teal-400" />
          <span>{disease}</span>
          <span className="text-sm font-normal text-slate-500 ml-1">({icd10})</span>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center py-16">
          <Loader size={32} className="text-teal-500 animate-spin" />
        </div>
      )}

      {error && <p className="text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-4">{error}</p>}

      {!loading && medicines.length > 0 && (
        <div className="space-y-3">
          {medicines.map(med => <MedicineCard key={med.medicine_id} med={med} />)}
        </div>
      )}

      {!loading && !error && icd10 && medicines.length === 0 && (
        <div className="text-center py-16 text-slate-500">
          <Pill size={40} className="mx-auto mb-3 opacity-40" />
          <p>No medicines found for this condition.</p>
        </div>
      )}

      {!icd10 && (
        <div className="text-center py-16 text-slate-600">
          <Pill size={48} className="mx-auto mb-4 opacity-30" />
          <p className="text-lg">Select a disease above to view medicine recommendations</p>
          <button onClick={() => navigate('/check')} className="btn-secondary mt-4">Run a Health Check First</button>
        </div>
      )}
    </div>
  );
}
