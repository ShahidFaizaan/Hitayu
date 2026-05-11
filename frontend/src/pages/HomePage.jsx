import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Activity, Stethoscope, Shield, Zap, Users, Database, Brain, TrendingUp } from 'lucide-react';

const stats = [
  { label: 'Patient Records', value: '85K+', icon: Database, color: 'teal' },
  { label: 'Disease Classes', value: '42', icon: Brain, color: 'sky' },
  { label: 'Model Accuracy', value: '91.4%', icon: TrendingUp, color: 'violet' },
  { label: 'Specialists', value: '20+', icon: Users, color: 'amber' },
];

const features = [
  { icon: Stethoscope, title: 'AI Symptom Analysis', desc: 'Voting Ensemble model trained on 85K+ records across 42 disease categories.' },
  { icon: Shield, title: 'Medicine Recommendations', desc: 'Doctor-validated medicine database via SAP HANA Cloud with dosage & contraindications.' },
  { icon: Zap, title: 'Specialist Routing', desc: 'Instantly locate qualified specialists within 15 km based on predicted disease and severity.' },
];

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="glass-card p-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-sky-500/10 rounded-full blur-3xl" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 bg-teal-500/10 border border-teal-500/30 text-teal-400 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
            <span className="w-2 h-2 bg-teal-400 rounded-full animate-pulse" />
            AI-Powered Early Disease Detection
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
            Hello, <span className="bg-gradient-to-r from-teal-400 to-sky-400 bg-clip-text text-transparent">{user?.name?.split(' ')[0]}</span> 👋
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mb-8 leading-relaxed">
            Hitayu uses an ensemble ML model to analyse your symptoms, predict diseases with confidence scores, 
            and route you to the right specialist — all in under 800 ms.
          </p>
          <div className="flex flex-wrap gap-4">
            <button id="hero-start-check" onClick={() => navigate('/check')} className="btn-primary flex items-center gap-2">
              <Stethoscope size={18} />
              Start Health Check
            </button>
            <button onClick={() => navigate('/history')} className="btn-secondary flex items-center gap-2">
              View Past Reports
            </button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="stat-card">
            <Icon size={20} className="text-teal-400" />
            <p className="text-3xl font-bold text-white">{value}</p>
            <p className="text-sm text-slate-400">{label}</p>
          </div>
        ))}
      </section>

      {/* Features */}
      <section>
        <h2 className="section-title mb-4">Platform Capabilities</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass-card p-6 hover:border-teal-500/30 transition-all duration-300 group cursor-pointer">
              <div className="w-11 h-11 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center mb-4 group-hover:bg-teal-500/20 transition-colors">
                <Icon size={20} className="text-teal-400" />
              </div>
              <h3 className="font-semibold text-white mb-2">{title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pipeline */}
      <section className="glass-card p-6">
        <h2 className="section-title mb-6">6-Stage Pipeline</h2>
        <div className="flex flex-wrap gap-3">
          {['SAP HANA (Medicine DB)', 'Disease Dataset', 'ML Model + MLflow', 'Airflow MLOps', 'FastAPI', 'React UI'].map((stage, i) => (
            <div key={stage} className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-dark-700 border border-white/10 rounded-lg px-3 py-2 text-sm">
                <span className="w-5 h-5 rounded-full bg-teal-500/20 text-teal-400 text-xs font-bold flex items-center justify-center">{i + 1}</span>
                <span className="text-slate-300">{stage}</span>
              </div>
              {i < 5 && <span className="text-slate-600">→</span>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
