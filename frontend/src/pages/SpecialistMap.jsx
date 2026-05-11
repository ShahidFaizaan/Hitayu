import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import API from '../api/client';
import { MapPin, Star, Phone, Clock, SlidersHorizontal, Loader } from 'lucide-react';

// Fix default Leaflet icon paths broken by Vite bundling
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl:       'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl:     'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const availableIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
});
const busyIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
});

const USER_LAT = 17.3850;
const USER_LNG = 78.4867;

export default function SpecialistMap() {
  const { state } = useLocation();
  const [specialists, setSpecialists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('distance');
  const [filterAvail, setFilterAvail] = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    API.post('/api/v1/find-specialist', {
      latitude: USER_LAT, longitude: USER_LNG,
      specialty: state?.specialty || null, radius_km: 15,
    })
      .then(({ data }) => setSpecialists(data.specialists))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const sorted = [...specialists]
    .filter(s => !filterAvail || s.available)
    .sort((a, b) => {
      if (sort === 'distance') return a.distance_km - b.distance_km;
      if (sort === 'rating')   return b.rating - a.rating;
      if (sort === 'avail')    return (b.available ? 1 : 0) - (a.available ? 1 : 0);
      return 0;
    });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Find a Specialist</h1>
        <p className="text-slate-400 mt-1">Verified specialists within 15 km · Hyderabad</p>
      </div>

      {/* Filters */}
      <div className="glass-card p-4 flex flex-wrap gap-3 items-center">
        <SlidersHorizontal size={16} className="text-teal-400" />
        <span className="text-sm text-slate-400">Sort by:</span>
        {[['distance','Distance'],['rating','Rating'],['avail','Availability']].map(([val, lbl]) => (
          <button key={val} onClick={() => setSort(val)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all border
              ${sort === val ? 'bg-teal-500/20 text-teal-400 border-teal-500/40' : 'text-slate-400 border-white/10 hover:border-white/20'}`}>
            {lbl}
          </button>
        ))}
        <label className="flex items-center gap-2 cursor-pointer ml-auto">
          <input type="checkbox" checked={filterAvail} onChange={e => setFilterAvail(e.target.checked)}
            className="accent-teal-500" />
          <span className="text-sm text-slate-400">Available only</span>
        </label>
        <span className="text-sm text-teal-400 font-medium">{sorted.length} found</span>
      </div>

      <div className="grid lg:grid-cols-5 gap-4">
        {/* Map */}
        <div className="lg:col-span-3 h-[500px] rounded-2xl overflow-hidden border border-white/10">
          {!loading && (
            <MapContainer center={[USER_LAT, USER_LNG]} zoom={13} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; OpenStreetMap contributors'
              />
              {/* User location circle */}
              <Circle center={[USER_LAT, USER_LNG]} radius={15000}
                pathOptions={{ color: '#14b8a6', fillColor: '#14b8a6', fillOpacity: 0.05, weight: 1 }} />
              {/* User marker */}
              <Marker position={[USER_LAT, USER_LNG]}>
                <Popup><div className="text-sm font-semibold text-gray-800">📍 Your Location</div></Popup>
              </Marker>
              {sorted.map(sp => (
                <Marker key={sp.id} position={[sp.lat, sp.lng]} icon={sp.available ? availableIcon : busyIcon}
                  eventHandlers={{ click: () => setSelected(sp) }}>
                  <Popup>
                    <div className="space-y-1 min-w-[180px]">
                      <p className="font-bold text-gray-800">{sp.name}</p>
                      <p className="text-gray-600 text-sm">{sp.specialty}</p>
                      <p className="text-gray-500 text-xs">{sp.hospital}</p>
                      <div className="flex items-center gap-1 text-amber-500 text-sm">
                        {'★'.repeat(Math.round(sp.rating))} <span className="text-gray-600">{sp.rating}</span>
                      </div>
                      <p className="text-sm font-medium text-gray-700">₹{sp.fee} · {sp.distance_km} km</p>
                      <p className={`text-xs font-semibold ${sp.available ? 'text-green-600' : 'text-red-500'}`}>
                        {sp.available ? '● Available' : '● Busy'}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          )}
          {loading && (
            <div className="h-full bg-dark-800 flex items-center justify-center">
              <Loader size={32} className="text-teal-500 animate-spin" />
            </div>
          )}
        </div>

        {/* Specialist list */}
        <div className="lg:col-span-2 space-y-3 max-h-[500px] overflow-y-auto pr-1">
          {sorted.map(sp => (
            <div key={sp.id} id={`spec-${sp.id}`}
              onClick={() => setSelected(sp)}
              className={`glass-card p-4 cursor-pointer transition-all duration-200 hover:border-teal-500/30
                ${selected?.id === sp.id ? 'border-teal-500/50 bg-teal-500/5' : ''}`}>
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-semibold text-white text-sm">{sp.name}</p>
                  <p className="text-xs text-teal-400">{sp.specialty}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-0.5 text-amber-400 text-xs justify-end">
                    <Star size={11} fill="currentColor" /> {sp.rating}
                  </div>
                  <p className="text-xs text-slate-500">{sp.experience_years}y exp</p>
                </div>
              </div>
              <p className="text-xs text-slate-500 mb-2">{sp.hospital}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-xs text-slate-400">
                  <MapPin size={11} /> {sp.distance_km} km
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <span className={`w-1.5 h-1.5 rounded-full ${sp.available ? 'bg-emerald-400 pulse-dot' : 'bg-red-400'}`} />
                  <span className={sp.available ? 'text-emerald-400' : 'text-red-400'}>
                    {sp.available ? 'Available' : 'Busy'}
                  </span>
                </div>
                <span className="text-xs text-slate-300 font-medium">₹{sp.fee}</span>
              </div>
              {selected?.id === sp.id && (
                <div className="mt-3 pt-3 border-t border-white/5 flex gap-2">
                  <a href={`tel:${sp.phone}`}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-teal-500/20 text-teal-400 border border-teal-500/30 rounded-lg py-1.5 text-xs font-medium hover:bg-teal-500/30 transition-colors">
                    <Phone size={13} /> Call
                  </a>
                  <button className="flex-1 flex items-center justify-center gap-1.5 bg-sky-500/20 text-sky-400 border border-sky-500/30 rounded-lg py-1.5 text-xs font-medium hover:bg-sky-500/30 transition-colors">
                    <Clock size={13} /> Book
                  </button>
                </div>
              )}
            </div>
          ))}
          {!loading && sorted.length === 0 && (
            <div className="text-center py-10 text-slate-500">
              <MapPin size={32} className="mx-auto mb-2 opacity-40" />
              <p>No specialists found in range.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
