import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

const translations = {
  en: {
    home: 'Home',
    companies: 'Companies',
    trips: 'Trips',
    bookings: 'My Bookings',
    dashboard: 'Dashboard',
    login: 'Login',
    register: 'Register',
    logout: 'Logout',
    searchPlaceholder: 'Search for your dream destination...',
    featuredOffers: 'Featured Offers',
    topCompanies: 'Top Rated Companies',
    howItWorks: 'How It Works',
    testimonials: 'What Our Travelers Say',
    browseCompanies: 'Browse Companies',
    exploreTrips: 'Explore Trips',
    bookNow: 'Book Now',
    learnMore: 'Learn More',
    contactUs: 'Contact Us',
    viewDetails: 'View Details',
    perPerson: 'per person',
    days: 'days',
    availableSlots: 'Available Slots',
    rating: 'Rating',
    reviews: 'Reviews',
    email: 'Email',
    password: 'Password',
    fullName: 'Full Name',
    phone: 'Phone',
    createAccount: 'Create Account',
    alreadyHaveAccount: 'Already have an account?',
    dontHaveAccount: "Don't have an account?",
    signIn: 'Sign In',
    signUp: 'Sign Up',
    welcomeBack: 'Welcome Back',
    getStarted: 'Get Started',
    heroTitle: 'Discover Your Next Adventure',
    heroSubtitle: 'Connect with premium travel companies and explore curated experiences worldwide',
    searchDestination: 'Where do you want to go?',
    searchButton: 'Search',
    filterBy: 'Filter By',
    sortBy: 'Sort By',
    allCountries: 'All Countries',
    verifiedOnly: 'Verified Only',
    sortByRating: 'Rating',
    sortByReviews: 'Reviews',
    sortByNewest: 'Newest',
    priceRange: 'Price Range',
    destination: 'Destination',
    duration: 'Duration',
    included: 'Included',
    bookingDetails: 'Booking Details',
    participants: 'Participants',
    totalAmount: 'Total Amount',
    confirmBooking: 'Confirm Booking',
    paymentSuccess: 'Payment Successful',
    paymentFailed: 'Payment Failed',
    backToHome: 'Back to Home',
    myTrips: 'My Trips',
    status: 'Status',
    pending: 'Pending',
    confirmed: 'Confirmed',
    cancelled: 'Cancelled',
    completed: 'Completed',
    chatWithUs: 'Chat with Us',
    sendMessage: 'Send Message',
    typeMessage: 'Type your message...',
    companyInfo: 'Company Information',
    aboutCompany: 'About Company',
    ourTrips: 'Our Trips',
    contactInfo: 'Contact Information',
    country: 'Country',
    verified: 'Verified',
    writeReview: 'Write a Review',
    yourRating: 'Your Rating',
    yourReview: 'Your Review',
    submitReview: 'Submit Review',
    loadMore: 'Load More',
    noResultsFound: 'No results found',
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    close: 'Close',
    save: 'Save',
    cancel: 'Cancel',
    edit: 'Edit',
    delete: 'Delete',
    add: 'Add',
    viewAll: 'View All',
    newTrip: 'New Trip',
    editTrip: 'Edit Trip',
    tripTitle: 'Trip Title',
    tripDescription: 'Trip Description',
    price: 'Price',
    maxParticipants: 'Max Participants',
    startDate: 'Start Date',
    endDate: 'End Date',
    includedServices: 'Included Services',
    images: 'Images',
    addImage: 'Add Image',
    createTrip: 'Create Trip',
    updateTrip: 'Update Trip',
    manageTrips: 'Manage Trips',
    manageBookings: 'Manage Bookings',
    financialReports: 'Financial Reports',
    totalRevenue: 'Total Revenue',
    pendingBookings: 'Pending Bookings',
    confirmedBookings: 'Confirmed Bookings',
    approve: 'Approve',
    reject: 'Reject',
    customerName: 'Customer Name',
    bookingDate: 'Booking Date',
    aiRecommendations: 'AI Recommendations',
    getRecommendations: 'Get Personalized Recommendations',
    tellUsYourPreferences: 'Tell us your travel preferences',
    budget: 'Budget',
    optional: 'Optional',
    getRecommendation: 'Get Recommendation',
  },
  ar: {
    home: 'الرئيسية',
    companies: 'الشركات',
    trips: 'الرحلات',
    bookings: 'حجوزاتي',
    dashboard: 'لوحة التحكم',
    login: 'تسجيل الدخول',
    register: 'إنشاء حساب',
    logout: 'تسجيل الخروج',
    searchPlaceholder: 'ابحث عن وجهتك المثالية...',
    featuredOffers: 'العروض المميزة',
    topCompanies: 'الشركات الأعلى تقييماً',
    howItWorks: 'كيف يعمل',
    testimonials: 'آراء المسافرين',
    browseCompanies: 'تصفح الشركات',
    exploreTrips: 'استكشف الرحلات',
    bookNow: 'احجز الآن',
    learnMore: 'اعرف المزيد',
    contactUs: 'اتصل بنا',
    viewDetails: 'عرض التفاصيل',
    perPerson: 'للشخص',
    days: 'أيام',
    availableSlots: 'الأماكن المتاحة',
    rating: 'التقييم',
    reviews: 'التقييمات',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    fullName: 'الاسم الكامل',
    phone: 'الهاتف',
    createAccount: 'إنشاء حساب',
    alreadyHaveAccount: 'لديك حساب بالفعل؟',
    dontHaveAccount: 'ليس لديك حساب؟',
    signIn: 'دخول',
    signUp: 'تسجيل',
    welcomeBack: 'مرحباً بعودتك',
    getStarted: 'ابدأ الآن',
    heroTitle: 'اكتشف مغامرتك القادمة',
    heroSubtitle: 'تواصل مع شركات السفر الفاخرة واستكشف تجارب منسقة حول العالم',
    searchDestination: 'أين تريد الذهاب؟',
    searchButton: 'بحث',
    filterBy: 'تصفية حسب',
    sortBy: 'ترتيب حسب',
    allCountries: 'جميع الدول',
    verifiedOnly: 'الموثقة فقط',
    sortByRating: 'التقييم',
    sortByReviews: 'عدد التقييمات',
    sortByNewest: 'الأحدث',
    priceRange: 'نطاق السعر',
    destination: 'الوجهة',
    duration: 'المدة',
    included: 'متضمن',
    bookingDetails: 'تفاصيل الحجز',
    participants: 'المشاركون',
    totalAmount: 'المبلغ الإجمالي',
    confirmBooking: 'تأكيد الحجز',
    paymentSuccess: 'تم الدفع بنجاح',
    paymentFailed: 'فشل الدفع',
    backToHome: 'العودة للرئيسية',
    myTrips: 'رحلاتي',
    status: 'الحالة',
    pending: 'قيد الانتظار',
    confirmed: 'مؤكد',
    cancelled: 'ملغى',
    completed: 'مكتمل',
    chatWithUs: 'تحدث معنا',
    sendMessage: 'إرسال',
    typeMessage: 'اكتب رسالتك...',
    companyInfo: 'معلومات الشركة',
    aboutCompany: 'عن الشركة',
    ourTrips: 'رحلاتنا',
    contactInfo: 'معلومات الاتصال',
    country: 'الدولة',
    verified: 'موثق',
    writeReview: 'اكتب تقييم',
    yourRating: 'تقييمك',
    yourReview: 'تقييمك',
    submitReview: 'إرسال التقييم',
    loadMore: 'تحميل المزيد',
    noResultsFound: 'لا توجد نتائج',
    loading: 'جاري التحميل...',
    error: 'خطأ',
    success: 'نجح',
    close: 'إغلاق',
    save: 'حفظ',
    cancel: 'إلغاء',
    edit: 'تعديل',
    delete: 'حذف',
    add: 'إضافة',
    viewAll: 'عرض الكل',
    newTrip: 'رحلة جديدة',
    editTrip: 'تعديل الرحلة',
    tripTitle: 'عنوان الرحلة',
    tripDescription: 'وصف الرحلة',
    price: 'السعر',
    maxParticipants: 'الحد الأقصى للمشاركين',
    startDate: 'تاريخ البدء',
    endDate: 'تاريخ الانتهاء',
    includedServices: 'الخدمات المتضمنة',
    images: 'الصور',
    addImage: 'إضافة صورة',
    createTrip: 'إنشاء رحلة',
    updateTrip: 'تحديث الرحلة',
    manageTrips: 'إدارة الرحلات',
    manageBookings: 'إدارة الحجوزات',
    financialReports: 'التقارير المالية',
    totalRevenue: 'الإيرادات الكلية',
    pendingBookings: 'الحجوزات المعلقة',
    confirmedBookings: 'الحجوزات المؤكدة',
    approve: 'موافقة',
    reject: 'رفض',
    customerName: 'اسم العميل',
    bookingDate: 'تاريخ الحجز',
    aiRecommendations: 'توصيات الذكاء الاصطناعي',
    getRecommendations: 'احصل على توصيات مخصصة',
    tellUsYourPreferences: 'أخبرنا عن تفضيلاتك في السفر',
    budget: 'الميزانية',
    optional: 'اختياري',
    getRecommendation: 'احصل على التوصية',
  }
};

export const ThemeProvider = ({ children }) => {
  const [language, setLanguage] = useState('en');
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    const savedLang = localStorage.getItem('language') || 'en';
    const savedTheme = localStorage.getItem('theme') || 'light';
    setLanguage(savedLang);
    setTheme(savedTheme);
    document.documentElement.setAttribute('dir', savedLang === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', savedLang);
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleLanguage = () => {
    const newLang = language === 'en' ? 'ar' : 'en';
    setLanguage(newLang);
    localStorage.setItem('language', newLang);
    document.documentElement.setAttribute('dir', newLang === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', newLang);
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const t = (key) => translations[language][key] || key;

  return (
    <ThemeContext.Provider value={{ language, theme, toggleLanguage, toggleTheme, t }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};