import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { Plane, Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  const { t, language } = useTheme();

  return (
    <footer className="bg-primary text-primary-foreground mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Plane className="h-6 w-6" />
              <span className="text-xl font-bold" style={{ fontFamily: language === 'ar' ? 'Amiri' : 'Playfair Display' }}>
                SafarHub
              </span>
            </div>
            <p className="text-sm opacity-90">
              {language === 'ar' 
                ? 'منصتك الموثوقة لاستكشاف تجارب السفر الفاخرة حول العالم'
                : 'Your trusted platform for discovering luxury travel experiences worldwide'}
            </p>
          </div>

          <div>
            <h3 className="font-bold mb-4">{t('companies')}</h3>
            <ul className="space-y-2 text-sm opacity-90">
              <li>{t('topCompanies')}</li>
              <li>{t('verified')}</li>
              <li>{t('browseCompanies')}</li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold mb-4">{t('trips')}</h3>
            <ul className="space-y-2 text-sm opacity-90">
              <li>{t('featuredOffers')}</li>
              <li>{t('exploreTrips')}</li>
              <li>{t('aiRecommendations')}</li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold mb-4">{t('contactUs')}</h3>
            <div className="space-y-3 text-sm opacity-90">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <span>info@safarhub.com</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <span>+1 234 567 8900</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>{language === 'ar' ? 'دبي، الإمارات' : 'Dubai, UAE'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-primary-foreground/20 mt-8 pt-8 text-center text-sm opacity-75">
          <p>&copy; 2025 SafarHub. {language === 'ar' ? 'جميع الحقوق محفوظة' : 'All rights reserved'}.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;