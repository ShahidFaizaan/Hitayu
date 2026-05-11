"""
Mock specialist database — 40 specialists in Hyderabad, India.
Coordinates are real Hyderabad locations for authentic Leaflet map display.
"""
import math

SPECIALISTS = [
    {"id": "s01", "name": "Dr. Priya Sharma", "specialty": "Cardiologist", "hospital": "Apollo Hospitals", "lat": 17.4326, "lng": 78.4071, "rating": 4.9, "available": True, "phone": "+91-98765-10001", "experience_years": 18, "fee": 800},
    {"id": "s02", "name": "Dr. Ravi Kumar", "specialty": "Pulmonologist", "hospital": "Yashoda Hospitals", "lat": 17.4400, "lng": 78.4980, "rating": 4.7, "available": True, "phone": "+91-98765-10002", "experience_years": 14, "fee": 600},
    {"id": "s03", "name": "Dr. Anjali Reddy", "specialty": "Neurologist", "hospital": "KIMS Hospital", "lat": 17.4239, "lng": 78.4738, "rating": 4.8, "available": False, "phone": "+91-98765-10003", "experience_years": 20, "fee": 900},
    {"id": "s04", "name": "Dr. Suresh Babu", "specialty": "Endocrinologist", "hospital": "Sunshine Hospitals", "lat": 17.4486, "lng": 78.3908, "rating": 4.6, "available": True, "phone": "+91-98765-10004", "experience_years": 12, "fee": 700},
    {"id": "s05", "name": "Dr. Meena Patel", "specialty": "Gastroenterologist", "hospital": "Medicover Hospitals", "lat": 17.4160, "lng": 78.4320, "rating": 4.8, "available": True, "phone": "+91-98765-10005", "experience_years": 16, "fee": 750},
    {"id": "s06", "name": "Dr. Arjun Nair", "specialty": "Cardiologist", "hospital": "Star Hospitals", "lat": 17.4050, "lng": 78.4860, "rating": 4.5, "available": True, "phone": "+91-98765-10006", "experience_years": 11, "fee": 650},
    {"id": "s07", "name": "Dr. Kavitha Rao", "specialty": "Rheumatologist", "hospital": "Care Hospitals", "lat": 17.4620, "lng": 78.4600, "rating": 4.7, "available": False, "phone": "+91-98765-10007", "experience_years": 15, "fee": 800},
    {"id": "s08", "name": "Dr. Srinivas Murthy", "specialty": "Urologist", "hospital": "Citizens Specialty Hospital", "lat": 17.3950, "lng": 78.4720, "rating": 4.6, "available": True, "phone": "+91-98765-10008", "experience_years": 13, "fee": 700},
    {"id": "s09", "name": "Dr. Deepa Krishnan", "specialty": "Hepatologist", "hospital": "Global Hospitals", "lat": 17.4140, "lng": 78.3980, "rating": 4.9, "available": True, "phone": "+91-98765-10009", "experience_years": 22, "fee": 1000},
    {"id": "s10", "name": "Dr. Venkat Rao", "specialty": "Infectious Disease Specialist", "hospital": "Nizam's Institute of Medical Sciences", "lat": 17.4100, "lng": 78.4650, "rating": 4.8, "available": True, "phone": "+91-98765-10010", "experience_years": 19, "fee": 850},
    {"id": "s11", "name": "Dr. Lakshmi Devi", "specialty": "Dermatologist", "hospital": "Oliva Skin Clinic", "lat": 17.4550, "lng": 78.4400, "rating": 4.7, "available": True, "phone": "+91-98765-10011", "experience_years": 10, "fee": 500},
    {"id": "s12", "name": "Dr. Kiran Reddy", "specialty": "Hematologist", "hospital": "Basavatarakam Cancer Hospital", "lat": 17.4283, "lng": 78.4488, "rating": 4.9, "available": False, "phone": "+91-98765-10012", "experience_years": 17, "fee": 900},
    {"id": "s13", "name": "Dr. Ramesh Yadav", "specialty": "General Physician", "hospital": "Vijaya Diagnostic Centre", "lat": 17.3860, "lng": 78.4560, "rating": 4.5, "available": True, "phone": "+91-98765-10013", "experience_years": 8, "fee": 400},
    {"id": "s14", "name": "Dr. Sunita Gupta", "specialty": "Pulmonologist", "hospital": "Chest Disease Hospital", "lat": 17.3950, "lng": 78.4100, "rating": 4.6, "available": True, "phone": "+91-98765-10014", "experience_years": 14, "fee": 600},
    {"id": "s15", "name": "Dr. Anil Mehta", "specialty": "Neurologist", "hospital": "Institute of Neurosciences", "lat": 17.4380, "lng": 78.4200, "rating": 4.8, "available": True, "phone": "+91-98765-10015", "experience_years": 21, "fee": 950},
    {"id": "s16", "name": "Dr. Padma Viswanath", "specialty": "Endocrinologist", "hospital": "Maxcure Hospitals", "lat": 17.4180, "lng": 78.4780, "rating": 4.7, "available": True, "phone": "+91-98765-10016", "experience_years": 16, "fee": 700},
    {"id": "s17", "name": "Dr. Praveen Chandra", "specialty": "Cardiologist", "hospital": "NIMS", "lat": 17.4100, "lng": 78.4700, "rating": 4.9, "available": True, "phone": "+91-98765-10017", "experience_years": 25, "fee": 1200},
    {"id": "s18", "name": "Dr. Usha Rani", "specialty": "Gastroenterologist", "hospital": "AIG Hospitals", "lat": 17.3820, "lng": 78.3930, "rating": 4.8, "available": False, "phone": "+91-98765-10018", "experience_years": 18, "fee": 800},
    {"id": "s19", "name": "Dr. Mahesh Kumar", "specialty": "General Surgeon", "hospital": "Osmania General Hospital", "lat": 17.3800, "lng": 78.4737, "rating": 4.6, "available": True, "phone": "+91-98765-10019", "experience_years": 15, "fee": 700},
    {"id": "s20", "name": "Dr. Sarada Devi", "specialty": "Rheumatologist", "hospital": "Rainbow Hospitals", "lat": 17.4300, "lng": 78.4000, "rating": 4.7, "available": True, "phone": "+91-98765-10020", "experience_years": 12, "fee": 750},
]


def haversine_km(lat1, lng1, lat2, lng2):
    R = 6371
    d_lat = math.radians(lat2 - lat1)
    d_lng = math.radians(lng2 - lng1)
    a = math.sin(d_lat/2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(d_lng/2)**2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))


def find_specialists(lat: float, lng: float, specialty: str = None, radius_km: float = 15.0) -> list:
    results = []
    for sp in SPECIALISTS:
        dist = haversine_km(lat, lng, sp["lat"], sp["lng"])
        if dist <= radius_km:
            if specialty and specialty.lower() not in sp["specialty"].lower():
                continue
            results.append({**sp, "distance_km": round(dist, 2)})
    return sorted(results, key=lambda x: (0 if x["available"] else 1, x["distance_km"]))
