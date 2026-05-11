"""
Mock Voting Ensemble model: maps symptoms → top-3 disease predictions
with SHAP-style key factors and severity classification.
"""
import math
from typing import List

SYMPTOM_LABELS = {
    "fever": "Fever", "chills": "Chills", "fatigue": "Fatigue",
    "weakness": "General Weakness", "weight_loss": "Unexplained Weight Loss",
    "night_sweats": "Night Sweats", "loss_of_appetite": "Loss of Appetite",
    "cough": "Cough", "shortness_of_breath": "Shortness of Breath",
    "chest_pain": "Chest Pain", "wheezing": "Wheezing",
    "sore_throat": "Sore Throat", "runny_nose": "Runny Nose",
    "nasal_congestion": "Nasal Congestion", "sneezing": "Sneezing",
    "nausea": "Nausea", "vomiting": "Vomiting", "diarrhea": "Diarrhea",
    "constipation": "Constipation", "abdominal_pain": "Abdominal Pain",
    "bloating": "Bloating", "heartburn": "Heartburn", "jaundice": "Jaundice",
    "headache": "Headache", "dizziness": "Dizziness",
    "blurred_vision": "Blurred Vision", "numbness": "Numbness",
    "tingling": "Tingling Sensation", "confusion": "Confusion",
    "memory_loss": "Memory Loss", "joint_pain": "Joint Pain",
    "muscle_pain": "Muscle Pain", "back_pain": "Back Pain",
    "swelling": "Swelling", "stiffness": "Joint Stiffness",
    "frequent_urination": "Frequent Urination", "dark_urine": "Dark Urine",
    "blood_in_urine": "Blood in Urine", "painful_urination": "Painful Urination",
    "rash": "Skin Rash", "itching": "Itching",
    "dry_skin": "Dry Skin", "excessive_sweating": "Excessive Sweating",
    "palpitations": "Heart Palpitations", "irregular_heartbeat": "Irregular Heartbeat",
    "leg_swelling": "Leg Swelling", "excessive_thirst": "Excessive Thirst",
    "excessive_hunger": "Excessive Hunger", "blood_in_stool": "Blood in Stool",
}

DISEASE_MAP = {
    "Common Cold": {
        "icd10": "J00", "severity": "LOW", "specialist_type": "General Physician",
        "description": "A viral infection of the upper respiratory tract causing mild symptoms.",
        "first_aid": "Rest, stay hydrated, use saline nasal spray. OTC antihistamines may help.",
        "symptoms": {"runny_nose": 0.9, "sneezing": 0.85, "sore_throat": 0.7,
                     "nasal_congestion": 0.8, "cough": 0.55, "fever": 0.3, "fatigue": 0.4, "headache": 0.3},
    },
    "Influenza": {
        "icd10": "J11", "severity": "MODERATE", "specialist_type": "General Physician",
        "description": "A contagious respiratory illness caused by influenza viruses.",
        "first_aid": "Rest, fluids, paracetamol for fever. Antiviral medication if within 48 hours of onset.",
        "symptoms": {"fever": 0.9, "chills": 0.85, "muscle_pain": 0.9, "headache": 0.75,
                     "fatigue": 0.85, "cough": 0.7, "sore_throat": 0.5, "runny_nose": 0.45},
    },
    "COVID-19": {
        "icd10": "U07.1", "severity": "MODERATE", "specialist_type": "Pulmonologist",
        "description": "Respiratory illness caused by SARS-CoV-2 with wide symptom spectrum.",
        "first_aid": "Isolate, rest, monitor oxygen levels. Seek emergency care if SpO2 < 94%.",
        "symptoms": {"fever": 0.85, "cough": 0.8, "fatigue": 0.75, "shortness_of_breath": 0.7,
                     "loss_of_appetite": 0.6, "headache": 0.55, "muscle_pain": 0.5, "sore_throat": 0.45},
    },
    "Pneumonia": {
        "icd10": "J18", "severity": "CRITICAL", "specialist_type": "Pulmonologist",
        "description": "Infection inflaming the air sacs in one or both lungs.",
        "first_aid": "Seek immediate medical attention. Antibiotics required. Monitor oxygen saturation.",
        "symptoms": {"cough": 0.9, "fever": 0.85, "shortness_of_breath": 0.9, "chest_pain": 0.7,
                     "fatigue": 0.75, "chills": 0.6, "wheezing": 0.5, "nausea": 0.3},
    },
    "Asthma": {
        "icd10": "J45", "severity": "MODERATE", "specialist_type": "Pulmonologist",
        "description": "Chronic condition causing airways to narrow and swell, producing extra mucus.",
        "first_aid": "Use rescue inhaler. Sit upright. Avoid triggers. Seek help if no improvement in 15 min.",
        "symptoms": {"wheezing": 0.95, "shortness_of_breath": 0.9, "cough": 0.8,
                     "chest_pain": 0.6, "fatigue": 0.4},
    },
    "Hypertension": {
        "icd10": "I10", "severity": "MODERATE", "specialist_type": "Cardiologist",
        "description": "Persistently elevated blood pressure increasing risk of heart disease and stroke.",
        "first_aid": "Rest quietly. Avoid caffeine/salt. Take prescribed medication. Monitor BP.",
        "symptoms": {"headache": 0.7, "dizziness": 0.65, "blurred_vision": 0.6,
                     "chest_pain": 0.5, "shortness_of_breath": 0.4, "fatigue": 0.35},
    },
    "Coronary Artery Disease": {
        "icd10": "I25", "severity": "CRITICAL", "specialist_type": "Cardiologist",
        "description": "Narrowing of coronary arteries reducing blood flow to the heart muscle.",
        "first_aid": "Call emergency services immediately. Chew aspirin 325mg if not allergic. Rest.",
        "symptoms": {"chest_pain": 0.95, "shortness_of_breath": 0.85, "fatigue": 0.7,
                     "palpitations": 0.6, "nausea": 0.5, "sweating": 0.55, "dizziness": 0.5},
    },
    "Heart Failure": {
        "icd10": "I50", "severity": "CRITICAL", "specialist_type": "Cardiologist",
        "description": "Heart cannot pump blood efficiently to meet body's needs.",
        "first_aid": "Seek emergency care. Sit upright. Do not lie flat. Avoid strenuous activity.",
        "symptoms": {"shortness_of_breath": 0.9, "leg_swelling": 0.85, "fatigue": 0.85,
                     "irregular_heartbeat": 0.7, "cough": 0.55, "dizziness": 0.5},
    },
    "Stroke": {
        "icd10": "I64", "severity": "CRITICAL", "specialist_type": "Neurologist",
        "description": "Brain cell death due to interrupted blood supply — a medical emergency.",
        "first_aid": "Call 108 immediately. Note time of symptom onset. Do NOT give food/water.",
        "symptoms": {"numbness": 0.9, "confusion": 0.9, "headache": 0.8, "blurred_vision": 0.75,
                     "dizziness": 0.7, "weakness": 0.85},
    },
    "Migraine": {
        "icd10": "G43", "severity": "MODERATE", "specialist_type": "Neurologist",
        "description": "Recurrent severe headaches often accompanied by nausea and light sensitivity.",
        "first_aid": "Rest in dark quiet room. Apply cold compress. Take prescribed triptan medication.",
        "symptoms": {"headache": 0.95, "nausea": 0.75, "blurred_vision": 0.6,
                     "dizziness": 0.55, "vomiting": 0.5, "fatigue": 0.45},
    },
    "Type 2 Diabetes": {
        "icd10": "E11", "severity": "MODERATE", "specialist_type": "Endocrinologist",
        "description": "Chronic condition affecting blood sugar regulation due to insulin resistance.",
        "first_aid": "Monitor blood glucose. Stay hydrated. Take medication as prescribed. Avoid sugary foods.",
        "symptoms": {"excessive_thirst": 0.9, "frequent_urination": 0.9, "fatigue": 0.8,
                     "blurred_vision": 0.65, "excessive_hunger": 0.7, "weakness": 0.55, "weight_loss": 0.5},
    },
    "Hyperthyroidism": {
        "icd10": "E05", "severity": "MODERATE", "specialist_type": "Endocrinologist",
        "description": "Overactive thyroid gland producing excess thyroid hormones.",
        "first_aid": "Take prescribed medication. Avoid caffeine. Monitor heart rate. Rest regularly.",
        "symptoms": {"palpitations": 0.85, "excessive_sweating": 0.8, "weight_loss": 0.8,
                     "fatigue": 0.6, "diarrhea": 0.5, "irregular_heartbeat": 0.7, "anxiety": 0.65},
    },
    "Hypothyroidism": {
        "icd10": "E03", "severity": "LOW", "specialist_type": "Endocrinologist",
        "description": "Underactive thyroid gland producing insufficient hormones.",
        "first_aid": "Take prescribed levothyroxine daily. Monitor TSH levels. Avoid soy near medication time.",
        "symptoms": {"fatigue": 0.9, "weight_loss": 0.3, "dry_skin": 0.8, "constipation": 0.75,
                     "weakness": 0.7, "memory_loss": 0.55, "stiffness": 0.5},
    },
    "Dengue Fever": {
        "icd10": "A90", "severity": "CRITICAL", "specialist_type": "Infectious Disease Specialist",
        "description": "Mosquito-borne viral infection causing severe flu-like illness.",
        "first_aid": "Seek hospital care. Stay hydrated. Do NOT take aspirin/ibuprofen. Monitor platelet count.",
        "symptoms": {"fever": 0.95, "headache": 0.85, "joint_pain": 0.9, "muscle_pain": 0.85,
                     "rash": 0.75, "nausea": 0.6, "fatigue": 0.8, "vomiting": 0.55},
    },
    "Malaria": {
        "icd10": "B54", "severity": "CRITICAL", "specialist_type": "Infectious Disease Specialist",
        "description": "Parasitic infection transmitted by Anopheles mosquitoes.",
        "first_aid": "Seek emergency care. Take prescribed antimalarials. Stay hydrated. Rest.",
        "symptoms": {"fever": 0.95, "chills": 0.9, "sweating": 0.85, "headache": 0.75,
                     "nausea": 0.65, "vomiting": 0.6, "fatigue": 0.85, "muscle_pain": 0.7},
    },
    "Typhoid": {
        "icd10": "A01.0", "severity": "MODERATE", "specialist_type": "Gastroenterologist",
        "description": "Bacterial infection caused by Salmonella typhi via contaminated food/water.",
        "first_aid": "Complete antibiotic course. Rest. Eat bland food. Stay very hydrated.",
        "symptoms": {"fever": 0.9, "abdominal_pain": 0.8, "loss_of_appetite": 0.75,
                     "diarrhea": 0.6, "constipation": 0.5, "headache": 0.65, "fatigue": 0.8, "rash": 0.4},
    },
    "Hepatitis B": {
        "icd10": "B16", "severity": "CRITICAL", "specialist_type": "Hepatologist",
        "description": "Viral liver infection that can become chronic and cause liver failure.",
        "first_aid": "Seek specialist care. Avoid alcohol. Rest. No sharing of personal items.",
        "symptoms": {"jaundice": 0.9, "fatigue": 0.85, "abdominal_pain": 0.7, "nausea": 0.7,
                     "dark_urine": 0.85, "loss_of_appetite": 0.75, "fever": 0.5},
    },
    "Kidney Stones": {
        "icd10": "N20", "severity": "MODERATE", "specialist_type": "Urologist",
        "description": "Hard deposits formed from minerals in the kidneys causing severe pain.",
        "first_aid": "Drink plenty of water. Pain relievers for comfort. Seek care if fever or unable to urinate.",
        "symptoms": {"back_pain": 0.9, "abdominal_pain": 0.85, "painful_urination": 0.8,
                     "blood_in_urine": 0.85, "nausea": 0.6, "vomiting": 0.5, "frequent_urination": 0.55},
    },
    "Urinary Tract Infection": {
        "icd10": "N39.0", "severity": "LOW", "specialist_type": "Urologist",
        "description": "Bacterial infection in any part of the urinary system.",
        "first_aid": "Drink plenty of water. Take prescribed antibiotics. Avoid caffeine/alcohol.",
        "symptoms": {"painful_urination": 0.95, "frequent_urination": 0.9, "dark_urine": 0.7,
                     "blood_in_urine": 0.6, "abdominal_pain": 0.55, "fever": 0.4},
    },
    "GERD": {
        "icd10": "K21", "severity": "LOW", "specialist_type": "Gastroenterologist",
        "description": "Stomach acid repeatedly flows back into the esophagus causing irritation.",
        "first_aid": "Avoid lying down after meals. Elevate head of bed. Avoid trigger foods. Take antacids.",
        "symptoms": {"heartburn": 0.95, "bloating": 0.7, "nausea": 0.6, "chest_pain": 0.55,
                     "sore_throat": 0.45, "cough": 0.4},
    },
    "Rheumatoid Arthritis": {
        "icd10": "M05", "severity": "MODERATE", "specialist_type": "Rheumatologist",
        "description": "Autoimmune disease causing chronic inflammation of joints.",
        "first_aid": "Apply warm/cold compress. Take prescribed DMARDs. Light exercise. Physiotherapy.",
        "symptoms": {"joint_pain": 0.95, "stiffness": 0.9, "swelling": 0.85, "fatigue": 0.7,
                     "weakness": 0.55, "fever": 0.35},
    },
    "Tuberculosis": {
        "icd10": "A15", "severity": "CRITICAL", "specialist_type": "Pulmonologist",
        "description": "Serious bacterial infection primarily affecting the lungs.",
        "first_aid": "Seek immediate medical care. Complete the full 6-month antibiotic course. Isolate.",
        "symptoms": {"cough": 0.95, "night_sweats": 0.9, "weight_loss": 0.85, "fever": 0.8,
                     "fatigue": 0.85, "chest_pain": 0.6, "blood_in_stool": 0.3},
    },
    "Anemia": {
        "icd10": "D64", "severity": "LOW", "specialist_type": "Hematologist",
        "description": "Insufficient healthy red blood cells to carry adequate oxygen to tissues.",
        "first_aid": "Iron-rich diet. Iron supplements as prescribed. Rest. Treat underlying cause.",
        "symptoms": {"fatigue": 0.9, "weakness": 0.85, "dizziness": 0.7, "headache": 0.55,
                     "shortness_of_breath": 0.6, "blurred_vision": 0.4, "palpitations": 0.5},
    },
    "Appendicitis": {
        "icd10": "K37", "severity": "CRITICAL", "specialist_type": "General Surgeon",
        "description": "Inflammation of the appendix — a surgical emergency.",
        "first_aid": "Go to emergency immediately. Do NOT eat/drink. Do NOT apply heat to abdomen.",
        "symptoms": {"abdominal_pain": 0.95, "nausea": 0.8, "vomiting": 0.7, "fever": 0.75,
                     "loss_of_appetite": 0.8, "constipation": 0.4},
    },
    "Psoriasis": {
        "icd10": "L40", "severity": "LOW", "specialist_type": "Dermatologist",
        "description": "Autoimmune skin condition causing rapid skin cell build-up forming scales.",
        "first_aid": "Moisturise regularly. Use prescribed topical treatments. Avoid triggers. Phototherapy.",
        "symptoms": {"rash": 0.9, "itching": 0.85, "dry_skin": 0.8, "joint_pain": 0.5},
    },
    "Peptic Ulcer": {
        "icd10": "K27", "severity": "MODERATE", "specialist_type": "Gastroenterologist",
        "description": "Open sores on the stomach lining or upper small intestine.",
        "first_aid": "Avoid NSAIDs/aspirin. Take prescribed PPIs. Avoid spicy foods and alcohol.",
        "symptoms": {"abdominal_pain": 0.9, "heartburn": 0.8, "nausea": 0.65,
                     "bloating": 0.6, "blood_in_stool": 0.6, "vomiting": 0.5},
    },
}


def run_predict(symptoms: list, age: int = 30, severity_score: int = 5) -> list:
    scores = {}
    for disease, data in DISEASE_MAP.items():
        score = 0.0
        matched = []
        for sym in symptoms:
            if sym in data["symptoms"]:
                w = data["symptoms"][sym]
                score += w
                matched.append({"symptom": sym, "weight": w, "label": SYMPTOM_LABELS.get(sym, sym)})
        # Age risk boost
        if age > 60 and data["severity"] in ("CRITICAL", "MODERATE"):
            score *= 1.15
        if age < 18 and disease in ("Asthma", "Common Cold", "Influenza"):
            score *= 1.1
        # Severity score multiplier
        score *= (0.8 + severity_score * 0.04)
        if score > 0:
            scores[disease] = {"score": score, "matched": matched, **data}

    top3 = sorted(scores.items(), key=lambda x: x[1]["score"], reverse=True)[:3]
    if not top3:
        return []

    total = sum(v["score"] for _, v in top3)
    results = []
    for name, data in top3:
        conf = round((data["score"] / total) * 100, 1) if total else 33.3
        factors = sorted(data["matched"], key=lambda x: x["weight"], reverse=True)[:5]
        results.append({
            "disease": name,
            "confidence": conf,
            "icd10": data["icd10"],
            "severity": data["severity"],
            "description": data["description"],
            "first_aid": data["first_aid"],
            "specialist_type": data["specialist_type"],
            "key_factors": factors,
        })
    return results
