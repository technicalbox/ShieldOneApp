import { useStore } from "./store";

const te: Record<string, string> = {
  "Digital Threat Protection": "డిజిటల్ ముప్పు రక్షణ",
  "Your Digital World, Safer.": "మీ డిజిటల్ ప్రపంచం, మరింత సురక్షితం.",
  "Stay protected from online scams, suspicious messages, fake links, and digital threats.": "ఆన్‌లైన్ మోసాలు, అనుమానాస్పద సందేశాలు, నకిలీ లింక్‌లు మరియు డిజిటల్ ముప్పుల నుండి రక్షణ పొందండి.",
  "Get Started": "ప్రారంభించండి", Login: "లాగిన్", "Sign Up": "సైన్ అప్",
  "Your checks run on this phone. Nothing is shared without your permission.": "మీ తనిఖీలు ఈ ఫోన్‌లోనే జరుగుతాయి. మీ అనుమతి లేకుండా ఏదీ పంచుకోబడదు.",
  "Welcome Back": "తిరిగి స్వాగతం", "Create Your Account": "మీ ఖాతాను సృష్టించండి",
  Home: "హోమ్", Scan: "స్కాన్", Learn: "నేర్చుకోండి", History: "చరిత్ర", Profile: "ప్రొఫైల్",
  "Good Morning": "శుభోదయం", "Good Afternoon": "శుభ మధ్యాహ్నం", "Good Evening": "శుభ సాయంత్రం",
  "Your digital safety starts here.": "మీ డిజిటల్ భద్రత ఇక్కడ ప్రారంభమవుతుంది.",
  "Your Digital Safety": "మీ డిజిటల్ భద్రత",
  "Stay alert. Check suspicious messages and links before interacting with them.": "అప్రమత్తంగా ఉండండి. అనుమానాస్పద సందేశాలు, లింక్‌లను ఉపయోగించే ముందు తనిఖీ చేయండి.",
  "Scan Message": "సందేశం స్కాన్", "Scan Link": "లింక్ స్కాన్", "Screenshot Scanner": "స్క్రీన్‌షాట్ స్కానర్", "QR / Payment Safety": "QR / చెల్లింపు భద్రత", "Learn Safety": "భద్రత నేర్చుకోండి", "Report a Scam": "మోసాన్ని నివేదించండి",
  "Recent Activity": "ఇటీవలి కార్యకలాపం", "View All": "అన్నీ చూడండి", "No scans yet": "ఇంకా స్కాన్‌లు లేవు", "Start Scanning": "స్కాన్ ప్రారంభించండి",
  "Learn More": "మరింత తెలుసుకోండి", "What would you like to check?": "మీరు ఏమి తనిఖీ చేయాలనుకుంటున్నారు?",
  "Learn to Stay Safe": "సురక్షితంగా ఉండటం నేర్చుకోండి", "Scan History": "స్కాన్ చరిత్ర", Notifications: "నోటిఫికేషన్లు", "My Profile": "నా ప్రొఫైల్", Settings: "సెట్టింగ్‌లు",
  Safe: "సురక్షితం",
  "Low Risk / Safe": "తక్కువ ప్రమాదం / సురక్షితం",
  Caution: "హెచ్చరిక",
  Suspicious: "అనుమానాస్పదం",
  "High Risk": "అధిక ప్రమాదం",
  "Critical Risk": "తీవ్రమైన ప్రమాదం",
  Unknown: "తెలియదు",
  "Insufficient Evidence": "సరిపోని సమాచారం",
  "Threat Score": "ముప్పు స్కోర్",
  "Analysis Confidence": "విశ్వసనీయత",
  "Warning signs found": "హెచ్చరిక సంకేతాలు",
  "Why this result": "ఈ ఫలితానికి కారణం",
  "What to do": "చేయవలసిన చర్య",
  Details: "వివరాలు",
  "Read aloud": "చదివి వినిపించు",
  "Daily safety tip": "నేటి భద్రతా చిట్కా",
  "Never share your OTP with anyone, even if they claim to be from your bank.": "మీ బ్యాంక్ నుండి అని చెప్పినా, మీ OTPని ఎవరితోనూ పంచుకోవద్దు.",
};

export function useT() {
  const lang = useStore((s) => s.lang);
  return (s: string) => (lang === "te" ? te[s] ?? s : s);
}
