import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/client';
import { ChevronRight, ChevronLeft, User, Activity, Clock, ClipboardList } from 'lucide-react';

const SYMPTOM_GROUPS = {
  'General': ['fever','chills','fatigue','weakness','weight_loss','night_sweats','loss_of_appetite','excessive_sweating'],
  'Respiratory': ['cough','shortness_of_breath','chest_pain','wheezing','sore_throat','runny_nose','nasal_congestion','sneezing'],
  'Digestive': ['nausea','vomiting','diarrhea','constipation','abdominal_pain','bloating','heartburn','jaundice','blood_in_stool'],
  'Neurological': ['headache','dizziness','blurred_vision','numbness','tingling','confusion','memory_loss'],
  'Musculoskeletal': ['joint_pain','muscle_pain','back_pain','swelling','stiffness'],
  'Urinary': ['frequent_urination','dark_urine','blood_in_urine','painful_urination'],
  'Cardiovascular': ['palpitations','irregular_heartbeat','leg_swelling'],
  'Skin': ['rash','itching','dry_skin'],
  'Metabolic': ['excessive_thirst','excessive_hunger'],
};

const LABELS = {
  fever:'Fever',chills:'Chills',fatigue:'Fatigue',weakness:'Weakness',weight_loss:'Weight Loss',night_sweats:'Night Sweats',
  loss_of_appetite:'Loss of Appetite',excessive_sweating:'Excessive Sweating',cough:'Cough',shortness_of_breath:'Shortness of Breath',
  chest_pain:'Chest Pain',wheezing:'Wheezing',sore_throat:'Sore Throat',runny_nose:'Runny Nose',nasal_congestion:'Nasal Congestion',
  sneezing:'Sneezing',nausea:'Nausea',vomiting:'Vomiting',diarrhea:'Diarrhea',constipation:'Constipation',abdominal_pain:'Abdominal Pain',
  bloating:'Bloating',heartburn:'Heartburn',jaundice:'Jaundice',blood_in_stool:'Blood in Stool',headache:'Headache',dizziness:'Dizziness',
  blurred_vision:'Blurred Vision',numbness:'Numbness',tingling:'Tingling',confusion:'Confusion',memory_loss:'Memory Loss',
  joint_pain:'Joint Pain',muscle_pain:'Muscle Pain',back_pain:'Back Pain',swelling:'Swelling',stiffness:'Stiffness',
  frequent_urination:'Frequent Urination',dark_urine:'Dark Urine',blood_in_urine:'Blood in Urine',painful_urination:'Painful Urination',
  palpitations:'Palpitations',irregular_heartbeat:'Irregular Heartbeat',leg_swelling:'Leg Swelling',
  rash:'Skin Rash',itching:'Itching',dry_skin:'Dry Skin',excessive_thirst:'Excessive Thirst',excessive_hunger:'Excessive Hunger',
};

const STEPS = [
  { id: 1, label: 'Personal Info',     icon: User },
  { id: 2, label: 'Symptoms',          icon: Activity },
  { id: 3, label: 'Duration & Severity', icon: Clock },
  { id: 4, label: 'Medical History',   icon: ClipboardList },
];

const HISTORY_OPTIONS = ['Diabetes','Hypertension','Heart Disease','Asthma','Thyroid Disorder',
  'Kidney Disease','Liver Disease','Cancer','Autoimmune Disease','None'];

export default function SymptomWizard() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [info, setInfo] = useState({ age: 30, gender: 'unknown' });
  const [selected, setSelected] = useState([]);
  const [duration, setDuration] = useState(3);
  const [severity, setSeverity] = useState(5);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggleSymptom = (s) => setSelected(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  const toggleHistory = (h) => setHistory(prev => prev.includes(h) ? prev.filter(x => x !== h) : [...prev, h]);

  const handleSubmit = async () => {
    if (selected.length === 0) { setError('Please select at least one symptom.'); return; }
    setLoading(true); setError('');
    try {
      const { data } = await API.post('/api/v1/predict', {
        symptoms: selected, age: info.age, gender: info.gender,
        duration_days: duration, severity_score: severity,
        medical_history: history, latitude: 17.3850, longitude: 78.4867,
      });
      // Save to history
      await API.post('/api/v1/history', {
        symptoms: selected, age: info.age, severity_score: severity,
        duration_days: duration, predictions: data.predictions,
        overall_severity: data.overall_severity,
      }).catch(() => {});
      navigate('/results', { state: { result: data, symptoms: selected } });
    } catch (err) {
      setError(err.response?.data?.detail || 'Prediction failed. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const severityLabel = (v) => v <= 3 ? 'Mild' : v <= 6 ? 'Moderate' : v <= 8 ? 'Severe' : 'Very Severe';
  const severityColor = (v) => v <= 3 ? 'text-emerald-400' : v <= 6 ? 'text-amber-400' : 'text-red-400';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="page-title">Health Check</h1>
        <p className="text-slate-400 mt-1">Complete all 4 steps for an accurate AI prediction</p>
      </div>

      {/* Step indicators */}
      <div className="flex items-center gap-2">
        {STEPS.map(({ id, label, icon: Icon }, i) => (
          <div key={id} className="flex items-center gap-2 flex-1">
            <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-all flex-1
              ${step === id ? 'step-active' : step > id ? 'step-done' : 'step-pending'}`}>
              <Icon size={15} />
              <span className="hidden sm:inline">{label}</span>
              <span className="sm:hidden">{id}</span>
            </div>
            {i < STEPS.length - 1 && <ChevronRight size={16} className="text-slate-600 flex-shrink-0" />}
          </div>
        ))}
      </div>

      {/* Step content */}
      <div className="glass-card p-8">
        {/* Step 1 */}
        {step === 1 && (
          <div className="space-y-6">
            <h2 className="section-title">Personal Information</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Age</label>
                <input id="wizard-age" type="number" className="input-field" min="1" max="120" value={info.age}
                  onChange={e => setInfo({ ...info, age: parseInt(e.target.value) || 30 })} />
              </div>
              <div>
                <label className="label">Gender</label>
                <select id="wizard-gender" className="input-field" value={info.gender}
                  onChange={e => setInfo({ ...info, gender: e.target.value })}>
                  <option value="unknown">Prefer not to say</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="section-title">Select Your Symptoms</h2>
              <span className="text-sm text-teal-400 font-medium">{selected.length} selected</span>
            </div>
            {Object.entries(SYMPTOM_GROUPS).map(([group, symptoms]) => (
              <div key={group}>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{group}</p>
                <div className="flex flex-wrap gap-2">
                  {symptoms.map(s => (
                    <button key={s} id={`sym-${s}`} type="button"
                      onClick={() => toggleSymptom(s)}
                      className={`symptom-pill ${selected.includes(s) ? 'selected' : ''}`}>
                      {LABELS[s] || s}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div className="space-y-8">
            <h2 className="section-title">Duration & Severity</h2>
            <div>
              <div className="flex justify-between mb-3">
                <label className="label mb-0">How long have you had these symptoms?</label>
                <span className="text-teal-400 font-semibold">{duration} {duration === 1 ? 'day' : 'days'}</span>
              </div>
              <input id="wizard-duration" type="range" min="1" max="30" value={duration}
                onChange={e => setDuration(parseInt(e.target.value))}
                className="w-full accent-teal-500" />
              <div className="flex justify-between text-xs text-slate-500 mt-1"><span>1 day</span><span>30 days</span></div>
            </div>
            <div>
              <div className="flex justify-between mb-3">
                <label className="label mb-0">How severe are your symptoms?</label>
                <span className={`font-semibold ${severityColor(severity)}`}>{severity}/10 — {severityLabel(severity)}</span>
              </div>
              <input id="wizard-severity" type="range" min="1" max="10" value={severity}
                onChange={e => setSeverity(parseInt(e.target.value))}
                className="w-full accent-teal-500" />
              <div className="flex justify-between text-xs text-slate-500 mt-1"><span>1 (Mild)</span><span>10 (Very Severe)</span></div>
            </div>
          </div>
        )}

        {/* Step 4 */}
        {step === 4 && (
          <div className="space-y-5">
            <h2 className="section-title">Medical History</h2>
            <p className="text-sm text-slate-400">Select any pre-existing conditions (optional)</p>
            <div className="flex flex-wrap gap-2">
              {HISTORY_OPTIONS.map(h => (
                <button key={h} type="button"
                  onClick={() => toggleHistory(h)}
                  className={`symptom-pill ${history.includes(h) ? 'selected' : ''}`}>
                  {h}
                </button>
              ))}
            </div>
            {error && <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2">{error}</p>}
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button onClick={() => setStep(s => s - 1)} disabled={step === 1}
          className="btn-secondary flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">
          <ChevronLeft size={18} /> Previous
        </button>
        {step < 4 ? (
          <button id="wizard-next" onClick={() => setStep(s => s + 1)} className="btn-primary flex items-center gap-2">
            Next <ChevronRight size={18} />
          </button>
        ) : (
          <button id="wizard-submit" onClick={handleSubmit} disabled={loading}
            className="btn-primary flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed">
            {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <>Analyse Symptoms <Activity size={18} /></>}
          </button>
        )}
      </div>
    </div>
  );
}
