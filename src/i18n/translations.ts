export interface LanguageOption {
  code: string;
  label: string;
  nativeLabel: string;
  dir?: 'ltr' | 'rtl';
  status: 'active' | 'roadmap';
}

export const INITIAL_LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', dir: 'ltr', status: 'active' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', dir: 'ltr', status: 'active' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', dir: 'ltr', status: 'active' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी', dir: 'ltr', status: 'active' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்', dir: 'ltr', status: 'active' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', dir: 'ltr', status: 'active' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা', dir: 'ltr', status: 'active' },
  { code: 'gu', label: 'Gujarati', nativeLabel: 'ગુજરાતી', dir: 'ltr', status: 'active' },
  { code: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം', dir: 'ltr', status: 'active' },
];

export const FUTURE_GLOBAL_LANGUAGES: LanguageOption[] = [
  { code: 'es', label: 'Spanish', nativeLabel: 'Español', dir: 'ltr', status: 'roadmap' },
  { code: 'fr', label: 'French', nativeLabel: 'Français', dir: 'ltr', status: 'roadmap' },
  { code: 'de', label: 'German', nativeLabel: 'Deutsch', dir: 'ltr', status: 'roadmap' },
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية', dir: 'rtl', status: 'roadmap' },
  { code: 'ja', label: 'Japanese', nativeLabel: '日本語', dir: 'ltr', status: 'roadmap' },
  { code: 'pt', label: 'Portuguese', nativeLabel: 'Português', dir: 'ltr', status: 'roadmap' },
  { code: 'zh', label: 'Chinese', nativeLabel: '中文', dir: 'ltr', status: 'roadmap' },
];

type TranslationKeys = {
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  exploreCategories: string;
  nearbyBusinesses: string;
  mapView: string;
  listView: string;
  addToCart: string;
  bookAppointment: string;
  lightTheme: string;
  darkTheme: string;
  portalCustomer: string;
  portalOwner: string;
  portalMall: string;
  portalRoutex: string;
  portalMarketing: string;
  portalStaff: string;
  portalAdmin: string;
  portalBi: string;
  demoNotice: string;
  designedBy: string;
};

const baseEn: TranslationKeys = {
  tagline: 'One Ecosystem. Every Business. Global Growth.',
  heroTitle: 'Discover Local & Global Businesses Powered by AI',
  heroSubtitle:
    'Shop curated stores, book instant services, navigate malls with RouteX, and scale SMEs with intelligent marketing.',
  searchPlaceholder: 'Search hotels, pharmacy, auto parts, DSLR cameras, malls...',
  exploreCategories: 'Curated Visual Categories',
  nearbyBusinesses: 'Nearby & Featured Businesses',
  mapView: 'Map View',
  listView: 'List View',
  addToCart: 'Add to Cart',
  bookAppointment: 'Book Service',
  lightTheme: 'Aurora Light',
  darkTheme: 'Midnight Aurora',
  portalCustomer: 'Customer',
  portalOwner: 'Business Owner',
  portalMall: 'Mall Hub',
  portalRoutex: 'RouteX Nav',
  portalMarketing: 'AI Marketing',
  portalStaff: 'Staff',
  portalAdmin: 'Admin',
  portalBi: 'BI Insights',
  demoNotice: 'Prototype Environment — Sample businesses & simulated telemetry clearly labelled.',
  designedBy: 'Designed and Developed by Krishna',
};

export const TRANSLATIONS: Record<string, TranslationKeys> = {
  en: baseEn,
  hi: {
    ...baseEn,
    tagline: 'एक इकोसिस्टम। हर व्यवसाय। वैश्विक विकास।',
    heroTitle: 'AI द्वारा संचालित स्थानीय और वैश्विक व्यवसाय खोजें',
    heroSubtitle: 'दुकानें खोजें, सेवाएं बुक करें, RouteX से मॉल नेविगेट करें और AI मार्केटिंग से आगे बढ़ें।',
    searchPlaceholder: 'होटल, फार्मेसी, ऑटो पार्ट्स, DSLR कैमरा, मॉल खोजें...',
    exploreCategories: 'विजुअल श्रेणियाँ',
    nearbyBusinesses: 'आस-पास के प्रमुख व्यवसाय',
    mapView: 'मैप दृश्य',
    listView: 'सूची दृश्य',
    addToCart: 'कार्ट में जोड़ें',
    bookAppointment: 'बुकिंग करें',
    portalCustomer: 'ग्राहक',
    portalOwner: 'व्यापार स्वामी',
    portalMall: 'मॉल प्रबंधन',
    portalRoutex: 'RouteX नेविगेशन',
    portalMarketing: 'AI मार्केटिंग',
    portalStaff: 'स्टाफ',
    portalAdmin: 'एडमिन',
    portalBi: 'बिज़नेस इंटेलिजेंस',
    designedBy: 'कृष्णा द्वारा डिज़ाइन और विकसित',
  },
  kn: {
    ...baseEn,
    tagline: 'ಒಂದು ಇಕೋಸಿಸ್ಟಮ್. ಪ್ರತಿಯೊಂದು ವ್ಯವಹಾರ. ಜಾಗತಿಕ ಬೆಳವಣಿಗೆ.',
    heroTitle: 'AI ಚಾಲಿತ ಸ್ಥಳೀಯ ಮತ್ತು ಜಾಗತಿಕ ವ್ಯವಹಾರಗಳನ್ನು ಅನ್ವೇಷಿಸಿ',
    searchPlaceholder: 'ಹೋಟೆಲ್, ಫಾರ್ಮಸಿ, ಆಟೋ ಭಾಗಗಳು, DSLR ಕ್ಯಾಮೆರಾ ಹುಡುಕಿ...',
    exploreCategories: 'ವರ್ಗಗಳು',
    nearbyBusinesses: 'ಸಮೀಪದ ವ್ಯವಹಾರಗಳು',
    addToCart: 'ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ',
    bookAppointment: 'ಬುಕ್ ಮಾಡಿ',
    portalCustomer: 'ಗ್ರಾಹಕ',
    portalOwner: 'ವ್ಯಾಪಾರ ಮಾಲೀಕ',
    portalMall: 'ಮಾಲ್ ಕೇಂದ್ರ',
    portalMarketing: 'AI ಮಾರ್ಕೆಟಿಂಗ್',
    portalStaff: 'ಸಿಬ್ಬಂದಿ',
    portalAdmin: 'ನಿರ್ವಾಹಕ',
  },
  mr: {
    ...baseEn,
    tagline: 'एक इकोसिस्टम. प्रत्येक व्यवसाय. जागतिक प्रगती.',
    heroTitle: 'AI आधारित स्थानिक आणि जागतिक व्यवसाय शोधा',
    searchPlaceholder: 'हॉटेल, फार्मसी, ऑटो पार्ट्स, DSLR कॅमेरे शोधा...',
    exploreCategories: 'प्रमुख श्रेणी',
    nearbyBusinesses: 'जवळपासचे व्यवसाय',
    addToCart: 'कार्टमध्ये जोडा',
    bookAppointment: 'अपॉइंटमेंट बुक करा',
    portalCustomer: 'ग्राहक',
    portalOwner: 'व्यवसाय मालक',
    portalMall: 'मॉल व्यवस्थापन',
    portalMarketing: 'AI मार्केटिंग',
  },
  ta: {
    ...baseEn,
    tagline: 'ஒரு சூழலமைப்பு. ஒவ்வொரு வணிகமும். உலகளாவிய வளர்ச்சி.',
    heroTitle: 'AI இயக்கப்படும் உள்ளூர் மற்றும் உலகளாவிய வணிகங்களைக் கண்டறியுங்கள்',
    searchPlaceholder: 'உணவகம், மருந்தகம், ஆட்டோ பாகங்கள், DSLR கேமரா தேடுக...',
    exploreCategories: 'வணிக வகைகள்',
    nearbyBusinesses: 'அருகிலுள்ள வணிகங்கள்',
    addToCart: 'கூடையில் சேர்',
    bookAppointment: 'முன்பதிவு செய்',
    portalCustomer: 'வாடிக்கையாளர்',
    portalOwner: 'வணிக உரிமையாளர்',
  },
  te: {
    ...baseEn,
    tagline: 'ఒక ఎకోసిస్టమ్. ప్రతి వ్యాపారం. గ్లోబల్ గ్రోత్.',
    heroTitle: 'AI ఆధారిత స్థానిక & గ్లోబల్ వ్యాపారాలను కనుగొనండి',
    searchPlaceholder: 'హోటల్, ఫార్మసీ, ఆటో పార్ట్స్, DSLR కెమెరా శోధించండి...',
    exploreCategories: 'విజువల్ వర్గాలు',
    nearbyBusinesses: 'సమీప వ్యాపారాలు',
    addToCart: 'కార్ట్‌లో చేర్చు',
    bookAppointment: 'బుక్ చేయండి',
    portalCustomer: 'కస్టమర్',
    portalOwner: 'వ్యాపార యజమాని',
  },
  bn: {
    ...baseEn,
    tagline: 'একটি ইকোসিস্টেম। প্রতিটি ব্যবসা। বিশ্বব্যাপী বৃদ্ধি।',
    heroTitle: 'AI চালিত স্থানীয় এবং বৈশ্বিক ব্যবসা আবিষ্কার করুন',
    searchPlaceholder: 'হোটেল, ফার্মেসি, অটো পার্টস, DSLR ক্যামেরা খুঁজুন...',
    exploreCategories: 'ভিজ্যুয়াল বিভাগ',
    nearbyBusinesses: 'কাছাকাছি ব্যবসা',
    addToCart: 'কার্টে যোগ করুন',
    bookAppointment: 'বুকিং করুন',
  },
  gu: {
    ...baseEn,
    tagline: 'એક ઇકોસિસ્ટમ. દરેક વ્યવસાય. વૈશ્વિક વિકાસ.',
    heroTitle: 'AI સંચાલિત સ્થાનિક અને વૈશ્વિક વ્યવસાયો શોધો',
    searchPlaceholder: 'હોટેલ, ફાર્મસી, ઓટો પાર્ટ્સ, DSLR કેમેરા શોધો...',
    exploreCategories: 'વિઝ્યુઅલ શ્રેણીઓ',
    nearbyBusinesses: 'નજીકના વ્યવસાયો',
    addToCart: 'કાર્ટમાં ઉમેરો',
    bookAppointment: 'બુક કરો',
  },
  ml: {
    ...baseEn,
    tagline: 'ഒരു ഇക്കോസിസ്റ്റം. ഓരോ ബിസിനസും. ആഗോള വളർച്ച.',
    heroTitle: 'AI പിന്തുണയുള്ള പ്രാദേശികവും ആഗോളവുമായ ബിസിനസുകൾ കണ്ടെത്തൂ',
    searchPlaceholder: 'ഹോട്ടൽ, ഫാർമസി, ഓട്ടോ പാർട്സ്, DSLR ക്യാമറ തിരയുക...',
    exploreCategories: 'വിഭാഗങ്ങൾ',
    nearbyBusinesses: 'സമീപമുള്ള ബിസിനസുകൾ',
    addToCart: 'കാർട്ടിൽ ചേർക്കുക',
    bookAppointment: 'ബുക്ക് ചെയ്യുക',
  },
};

export function t(lang: string, key: keyof TranslationKeys): string {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  return dict[key] || TRANSLATIONS.en[key];
}
