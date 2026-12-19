import { createContext, useContext, useState, useEffect, useMemo } from 'react';

const DISTRICTS_MR = {
  Ahilyanagar: 'अहिल्यानगर',
  Akola: 'अकोला',
  Amravati: 'अमरावती',
  Beed: 'बीड',
  Bhandara: 'भंडारा',
  Buldhana: 'बुलढाणा',
  Chandrapur: 'चंद्रपूर',
  'Chhatrapati Sambhajinagar': 'छत्रपती संभाजीनगर',
  Dharashiv: 'धाराशिव',
  Dhule: 'धुळे',
  Gadchiroli: 'गडचिरोली',
  Gondia: 'गोंदिया',
  Hingoli: 'हिंगोली',
  Jalgaon: 'जळगाव',
  Jalna: 'जालना',
  Kolhapur: 'कोल्हापूर',
  Latur: 'लातूर',
  'Mumbai City': 'मुंबई शहर',
  'Mumbai Suburban': 'मुंबई उपनगर',
  Nagpur: 'नागपूर',
  Nanded: 'नांदेड',
  Nandurbar: 'नंदुरबार',
  Nashik: 'नाशिक',
  Palghar: 'पालघर',
  Parbhani: 'परभणी',
  Pune: 'पुणे',
  Raigad: 'रायगड',
  Ratnagiri: 'रत्नागिरी',
  Sangli: 'सांगली',
  Satara: 'सातारा',
  Sindhudurg: 'सिंधुदुर्ग',
  Solapur: 'सोलापूर',
  Thane: 'ठाणे',
  Wardha: 'वर्धा',
  Washim: 'वाशीम',
  Yavatmal: 'यवतमाळ',
};

const DICT = {
  en: {
    brandName: 'KisanSetu',
    brandTag: 'Market linkages',
    navPrices: 'Compare prices',
    navTrends: 'Price trends',
    navArrivals: 'Market arrivals',
    navCatalog: 'Crops & markets',
    navDashboard: 'Dashboard',
    signIn: 'Sign in',
    getStarted: 'Get started',
    signOut: 'Sign out',
    heroBadge: 'Maharashtra APMC · Price discovery & linkages',
    heroTitle: 'Know the true price. Find the right buyer.',
    heroDesc:
      'Compare verified mandi rates across Maharashtra, track real price history and market arrivals, and connect directly with trusted buyers — built for farmers, traders, and processors.',
    heroCtaPrimary: 'Get started free',
    heroCtaSecondary: 'See market prices',
    heroPill1: 'Verified, dated prices',
    heroPill2: 'Marathi & English',
    heroPill3: 'Built for phone & laptop',
    snapshotTitle: 'Market snapshot',
    snapshotPeriod: 'Last 30 days',
    openTrends: 'Open price trends',
    whatTitle: 'Everything you need before you sell',
    whatSub: 'Simple, honest tools to help every farmer earn a fair rate without guesswork.',
    card1Title: 'Compare markets',
    card1Desc: 'Check latest modal rates, day ranges, and the highest-paying APMC side by side for 16 Maharashtra crops.',
    card1Link: 'Compare prices',
    card2Title: 'Follow price trends',
    card2Desc: 'Read stock-style historical charts from 7 days to 1 year, inspect top rising and falling crops, and pick the best timing.',
    card2Link: 'Explore trends',
    card3Title: 'Find suitable buyers',
    card3Desc: 'Post your harvest quantity, grade, and expected price so verified traders, processors, and exporters can reach you directly.',
    card3Link: 'Create account',
    howTitle: 'How KisanSetu works',
    howSub: 'From checking today’s rate to closing a fair deal in four simple steps.',
    step1Title: 'Create your account',
    step1Desc: 'Sign up as a Farmer or Buyer with your mobile number and Maharashtra district.',
    step2Title: 'Add your crop or need',
    step2Desc: 'Farmers list produce with grade and expected price. Buyers post procurement requirements.',
    step3Title: 'Check prices & matches',
    step3Desc: 'Compare live mandi benchmarks and view matching buyer requirements or farmer lots.',
    step4Title: 'Connect and decide',
    step4Desc: 'Send direct inquiries, review offers, and finalize deals with complete price clarity.',
    honestTitle: 'Built on honest, transparent data',
    honest1Title: 'Every price is dated',
    honest1Desc: 'Each mandi quote displays its exact reporting date and source label so stale data is never hidden.',
    honest2Title: 'Trends use real records',
    honest2Desc: 'Crops without recorded prices honestly show “No data yet” rather than invented curves or guesses.',
    honest3Title: 'Price is not demand',
    honest3Desc: 'Market arrivals (volume) are tracked separately from prices and never estimated from rate changes.',
    ctaTitle: 'Ready to see what your harvest is truly worth?',
    ctaDesc: 'Join KisanSetu to compare mandis and link directly with verified buyers across Maharashtra.',
    footerDisclaimer:
      'Sample demonstration data shown. Prices are entered and verified by administrators. Always confirm live auction rates at your APMC before selling.',
    // Prices page
    pricesTitle: 'Compare market prices',
    pricesSub: 'See the latest reported modal rates and day price ranges across Maharashtra APMCs.',
    highestPrice: 'Highest price',
    lowestPrice: 'Lowest price',
    priceSpread: 'Price difference',
    marketsReporting: 'Markets reporting',
    bestPrice: 'Best price',
    viewTrend: 'View trend',
    asOf: 'As of',
    dayRange: 'Day range',
    noPriceDataTitle: 'No price records yet',
    noPriceDataDesc: 'There are no verified mandi prices stored for this crop yet. Check back once an administrator adds records.',
    // Trends page
    trendsTitle: 'Price trends',
    trendsSub: 'Track historical modal price movement and compare individual APMCs over time.',
    searchCrops: 'Search crops…',
    allMarketsAvg: 'All markets (average)',
    latest: 'Latest',
    previous: 'Previous',
    change: 'Change',
    lowest: 'Lowest',
    highest: 'Highest',
    pointsRecorded: 'price points recorded',
    topMovers: 'Top movers',
    rising: 'Rising',
    falling: 'Falling',
    noData: 'No data',
    // Arrivals page
    arrivalsTitle: 'Market arrivals',
    arrivalsSub: 'Monitor actual crop quantities arriving at Maharashtra APMCs.',
    arrivalsNotice:
      'Arrival quantity and price are different things. A rising price does not mean more produce is being sold, and arrivals are never estimated from prices.',
    cropsByQty: 'Crops by arrival quantity',
    marketsFor: 'Markets for',
    dailyArrivals: 'Daily arrivals',
    latestRecord: 'Latest record',
    marketsLabel: 'markets',
    marketLabel: 'market',
    // Market info
    catalogTitle: 'Crops & markets directory',
    catalogSub: 'Browse all tracked Maharashtra crops and APMC market yards with record depth.',
    tabCrops: 'Crops',
    tabMarkets: 'Markets',
    searchCatalog: 'Search by name, Marathi name, or district…',
    recordsLabel: 'records',
    noPricesYet: 'No prices yet',
    // Auth
    authHeadline: 'Sell with the facts in hand.',
    authBullet1: 'Compare verified modal prices across 14 Maharashtra APMCs before loading your trolley.',
    authBullet2: 'Spot rising and falling trends with honest, dated historical records.',
    authBullet3: 'Connect directly with verified traders, processors, and exporters in your district.',
    authDisclaimer: 'Prices are entered and verified by administrators. Always confirm before you sell.',
    loginTitle: 'Welcome back',
    loginSub: 'Sign in with your mobile number or email to access your KisanSetu dashboard.',
    identifierLabel: 'Mobile number or email',
    passwordLabel: 'Password',
    show: 'Show',
    hide: 'Hide',
    noAccount: 'New to KisanSetu?',
    createOne: 'Create an account',
    registerTitle: 'Create your account',
    registerSub: 'Choose your role to start comparing prices and connecting directly.',
    roleFarmer: 'Farmer',
    roleFarmerDesc: 'List crops, compare markets, find buyers',
    roleBuyer: 'Buyer / Trader',
    roleBuyerDesc: 'Post requirements, find farmers’ crops',
    fullNameLabel: 'Full name',
    mobileLabel: 'Mobile number',
    districtLabel: 'District',
    emailOptLabel: 'Email (optional)',
    passwordHint: 'At least 8 characters, with letters and numbers.',
    haveAccount: 'Already have an account?',
    // Units
    unitQuintal: 'quintal',
    unitKg: 'kg',
    unitTonne: 'tonne',
    loading: 'Loading',
  },
  mr: {
    brandName: 'किसानसेतू',
    brandTag: 'बाजार जोडणी',
    navPrices: 'बाजारभाव तुलना',
    navTrends: 'भाव कल',
    navArrivals: 'बाजार आवक',
    navCatalog: 'पिके व बाजार',
    navDashboard: 'डॅशबोर्ड',
    signIn: 'लॉगिन',
    getStarted: 'सुरू करा',
    signOut: 'बाहेर पडा',
    heroBadge: 'महाराष्ट्र कृषी उत्पन्न बाजार · दर व जोडणी',
    heroTitle: 'योग्य भाव जाणा. विश्वासार्ह खरेदीदार मिळवा.',
    heroDesc:
      'महाराष्ट्रातील प्रमाणित बाजारभाव तपासा, ऐतिहासिक भाव कल आणि प्रत्यक्ष आवक पाहा आणि थेट खरेदीदारांशी जोडून घ्या — शेतकरी, व्यापारी आणि प्रक्रियादारांसाठी तयार.',
    heroCtaPrimary: 'मोफत सुरू करा',
    heroCtaSecondary: 'बाजारभाव पाहा',
    heroPill1: 'दिनांकित, प्रमाणित भाव',
    heroPill2: 'मराठी व इंग्रजी',
    heroPill3: 'मोबाईल व लॅपटॉपवर सहज',
    snapshotTitle: 'बाजाराचा आढावा',
    snapshotPeriod: 'मागील ३० दिवस',
    openTrends: 'भाव कल पाहा',
    whatTitle: 'माल विकण्यापूर्वी आवश्यक सर्व साधने',
    whatSub: 'प्रत्येक शेतकऱ्याला अंदाजाशिवाय योग्य दर मिळावा यासाठी सोपी व प्रामाणिक साधने.',
    card1Title: 'बाजारांची तुलना करा',
    card1Desc: '१६ प्रमुख पिकांसाठी विविध कृषी उत्पन्न बाजार समित्यांमधील कमाल दर आणि सर्वाधिक भाव देणारा बाजार एकाच ठिकाणी पाहा.',
    card1Link: 'तुलना करा',
    card2Title: 'भावाचा कल समजून घ्या',
    card2Desc: '७ दिवसांपासून १ वर्षापर्यंतचे सोपे आलेख पाहा आणि कोणते पीक वाढत किंवा घटत आहे ते तपासा.',
    card2Link: 'कल पाहा',
    card3Title: 'योग्य खरेदीदार मिळवा',
    card3Desc: 'तुमच्या पिकाचे प्रमाण, प्रत आणि अपेक्षित दर नोंदवा म्हणजे प्रमाणित व्यापारी व निर्यातदार थेट संपर्क साधतील.',
    card3Link: 'खाते उघडा',
    howTitle: 'किसानसेतू कसे काम करते',
    howSub: 'आजचे दर पाहण्यापासून थेट व्यवहार करण्यापर्यंत चार सोप्या पायऱ्या.',
    step1Title: 'खाते तयार करा',
    step1Desc: 'मोबाईल क्रमांक आणि महाराष्ट्रातील जिल्ह्यासह शेतकरी किंवा खरेदीदार म्हणून नोंदणी करा.',
    step2Title: 'पीक किंवा मागणी जोडा',
    step2Desc: 'शेतकरी पिकाची माहिती व अपेक्षित दर नोंदवतात; खरेदीदार आपली मागणी पोस्ट करतात.',
    step3Title: 'दर व जुळणी तपासा',
    step3Desc: 'सद्य बाजारभाव पाहा आणि तुमच्या पिकासाठी जुळणारे खरेदीदार किंवा शेतकरी शोधा.',
    step4Title: 'संपर्क साधा व निर्णय घ्या',
    step4Desc: 'थेट चौकशी पाठवा, ऑफर्स तपासा आणि पूर्ण पारदर्शकतेसह व्यवहार ठरवा.',
    honestTitle: 'प्रामाणिक व पारदर्शक माहितीवर आधारित',
    honest1Title: 'प्रत्येक भावाची तारीख स्पष्ट',
    honest1Desc: 'प्रत्येक दरासोबत तारीख आणि स्रोत दाखवला जातो, त्यामुळे जुनी माहिती लपवली जात नाही.',
    honest2Title: 'प्रत्यक्ष नोंदींवर आलेख',
    honest2Desc: 'ज्या पिकांचे दर उपलब्ध नाहीत त्यासाठी काल्पनिक आलेख न दाखवता प्रामाणिकपणे “नोंद नाही” असे दाखवले जाते.',
    honest3Title: 'भाव म्हणजे आवक नव्हे',
    honest3Desc: 'बाजार आवक आणि बाजारभाव हे स्वतंत्रपणे मोजले जातात; भावावरून आवकीचा अंदाज लावला जात नाही.',
    ctaTitle: 'तुमच्या पिकाची खरी किंमत जाणून घ्यायची आहे का?',
    ctaDesc: 'किसानसेतूवर सामील व्हा, बाजारभावांची तुलना करा आणि थेट खरेदीदारांशी जोडून घ्या.',
    footerDisclaimer:
      'प्रात्यक्षिकासाठी नमुना माहिती दर्शवली आहे. सर्व भाव प्रशासकांकडून पडताळले जातात. विक्रीपूर्वी कृपया बाजार समितीत अंतिम दरांची खात्री करा.',
    // Prices
    pricesTitle: 'बाजारभावांची तुलना',
    pricesSub: 'महाराष्ट्रातील विविध बाजार समित्यांमधील ताजे सरासरी दर आणि किमान-कमाल श्रेणी पाहा.',
    highestPrice: 'कमाल दर',
    lowestPrice: 'किमान दर',
    priceSpread: 'दरातील फरक',
    marketsReporting: 'नोंदवणारे बाजार',
    bestPrice: 'सर्वोत्तम दर',
    viewTrend: 'कल पाहा',
    asOf: 'दिनांक',
    dayRange: 'दैनिक श्रेणी',
    noPriceDataTitle: 'अद्याप भाव नोंदवलेले नाहीत',
    noPriceDataDesc: 'या पिकासाठी अद्याप कोणतेही प्रमाणित बाजारभाव उपलब्ध नाहीत.',
    // Trends
    trendsTitle: 'भावाचा कल',
    trendsSub: 'ऐतिहासिक दर हालचाल आणि निवडक बाजार समित्यांची तुलना पाहा.',
    searchCrops: 'पीक शोधा…',
    allMarketsAvg: 'सर्व बाजार (सरासरी)',
    latest: 'ताजा दर',
    previous: 'पूर्वीचा दर',
    change: 'बदल',
    lowest: 'किमान',
    highest: 'कमाल',
    pointsRecorded: 'नोंदी उपलब्ध',
    topMovers: 'प्रमुख बदल',
    rising: 'वाढणारे',
    falling: 'घटणारे',
    noData: 'माहिती नाही',
    // Arrivals
    arrivalsTitle: 'बाजार आवक',
    arrivalsSub: 'महाराष्ट्रातील कृषी उत्पन्न बाजार समित्यांमध्ये येणारी प्रत्यक्ष पिकांची आवक पाहा.',
    arrivalsNotice:
      'आवकीचे प्रमाण आणि बाजारभाव या दोन्ही वेगळ्या बाबी आहेत. भाव वाढले म्हणजे अधिक माल विकला जात आहे असे नाही.',
    cropsByQty: 'आवकीनुसार पिके',
    marketsFor: 'बाजार समिती आवक —',
    dailyArrivals: 'दैनिक आवक',
    latestRecord: 'ताजी नोंद',
    marketsLabel: 'बाजार',
    marketLabel: 'बाजार',
    // Catalog
    catalogTitle: 'पिके व बाजार समिती सूची',
    catalogSub: 'नोंदवलेली सर्व प्रमुख पिके आणि महाराष्ट्रातील कृषी उत्पन्न बाजार समित्या पाहा.',
    tabCrops: 'पिके',
    tabMarkets: 'बाजार समित्या',
    searchCatalog: 'पिकाचे नाव किंवा जिल्हा शोधा…',
    recordsLabel: 'नोंदी',
    noPricesYet: 'अद्याप दर नाहीत',
    // Auth
    authHeadline: 'योग्य माहितीच्या आधारे विक्री करा.',
    authBullet1: 'माल बाजारात नेण्यापूर्वी १४ बाजार समित्यांमधील प्रमाणित दरांची तुलना करा.',
    authBullet2: 'वाढणारे व घटणारे कल दिनांकित नोंदींसह स्पष्टपणे पाहा.',
    authBullet3: 'तुमच्या जिल्ह्यातील प्रमाणित व्यापारी, प्रक्रियादार व निर्यातदारांशी थेट संपर्क साधा.',
    authDisclaimer: 'सर्व दर प्रशासकांकडून पडताळले जातात. विक्रीपूर्वी खात्री करा.',
    loginTitle: 'पुन्हा स्वागत आहे',
    loginSub: 'तुमच्या किसानसेतू डॅशबोर्डवर जाण्यासाठी मोबाईल क्रमांक किंवा ईमेलने लॉगिन करा.',
    identifierLabel: 'मोबाईल क्रमांक किंवा ईमेल',
    passwordLabel: 'पासवर्ड',
    show: 'दाखवा',
    hide: 'लपवा',
    noAccount: 'किसानसेतूवर नवीन आहात का?',
    createOne: 'नवीन खाते उघडा',
    registerTitle: 'खाते तयार करा',
    registerSub: 'बाजारभाव पाहण्यासाठी व थेट जोडणीसाठी तुमची भूमिका निवडा.',
    roleFarmer: 'शेतकरी',
    roleFarmerDesc: 'पीक नोंदवा, दर तुलना करा, खरेदीदार शोधा',
    roleBuyer: 'खरेदीदार / व्यापारी',
    roleBuyerDesc: 'मागणी पोस्ट करा, शेतकऱ्यांचा माल शोधा',
    fullNameLabel: 'पूर्ण नाव',
    mobileLabel: 'मोबाईल क्रमांक',
    districtLabel: 'जिल्हा',
    emailOptLabel: 'ईमेल (ऐच्छिक)',
    passwordHint: 'किमान ८ अक्षरे (अक्षरे आणि अंक आवश्यक).',
    haveAccount: 'आधीच खाते आहे का?',
    unitQuintal: 'क्विंटल',
    unitKg: 'किलो',
    unitTonne: 'टन',
    loading: 'लोड होत आहे',
  },
};

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('kisansetu_lang') || 'en');

  useEffect(() => {
    localStorage.setItem('kisansetu_lang', lang);
    document.documentElement.lang = lang === 'mr' ? 'mr' : 'en';
  }, [lang]);

  const value = useMemo(() => {
    const t = (key) => DICT[lang]?.[key] ?? DICT.en[key] ?? key;
    const districtName = (d) => (lang === 'mr' ? DISTRICTS_MR[d] || d : d);
    const cropName = (crop) => (lang === 'mr' ? crop?.nameMr || crop?.cropNameMr || crop?.name : crop?.name || crop?.cropName);
    const marketName = (m) => (lang === 'mr' ? m?.nameMr || m?.marketNameMr || m?.name || m?.marketName : m?.name || m?.marketName);
    const unitLabel = (u) => {
      if (u === 'kg') return t('unitKg');
      if (u === 'tonne') return t('unitTonne');
      return t('unitQuintal');
    };
    const formatINR = (num, decimals = 0) => {
      if (num == null || Number.isNaN(Number(num))) return '—';
      return `₹${Number(num).toLocaleString('en-IN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}`;
    };
    const formatNumber = (num) => {
      if (num == null || Number.isNaN(Number(num))) return '—';
      return Number(num).toLocaleString('en-IN');
    };
    const formatDate = (iso) => {
      if (!iso) return '—';
      const d = new Date(`${iso}T00:00:00`);
      if (Number.isNaN(d.getTime())) return iso;
      return d.toLocaleDateString(lang === 'mr' ? 'mr-IN' : 'en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    };

    return { lang, setLang, t, districtName, cropName, marketName, unitLabel, formatINR, formatNumber, formatDate, districtsMr: DISTRICTS_MR };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
