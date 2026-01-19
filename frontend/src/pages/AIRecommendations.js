import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Sparkles, Loader } from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const AIRecommendations = () => {
  const { t, language } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    user_preferences: '',
    budget: '',
    destination: ''
  });
  const [recommendations, setRecommendations] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      toast.error(t('login'));
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/ai/recommendations`, {
        user_preferences: formData.user_preferences,
        budget: formData.budget ? parseFloat(formData.budget) : null,
        destination: formData.destination || null
      });
      
      setRecommendations(response.data.recommendations);
    } catch (error) {
      console.error('Error getting recommendations:', error);
      toast.error(error.response?.data?.detail || t('error'));
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <Sparkles className="h-16 w-16 mx-auto mb-4 text-secondary" />
          <h1 
            className="text-4xl font-bold text-foreground mb-4"
            style={{ fontFamily: language === 'ar' ? 'Amiri' : 'Playfair Display' }}
            data-testid="ai-recommendations-title"
          >
            {t('aiRecommendations')}
          </h1>
          <p className="text-lg text-muted-foreground">{t('tellUsYourPreferences')}</p>
        </div>

        <Card className="mb-8" data-testid="ai-form-card">
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="preferences">
                  {language === 'ar' ? 'تفضيلاتك في السفر' : 'Your Travel Preferences'}
                </Label>
                <Textarea
                  id="preferences"
                  placeholder={language === 'ar' ? 'مثلاً: أحب الشواطئ والاسترخاء...' : 'e.g., I love beaches and relaxation...'}
                  value={formData.user_preferences}
                  onChange={(e) => setFormData({ ...formData, user_preferences: e.target.value })}
                  required
                  rows={5}
                  data-testid="preferences-input"
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="budget">{t('budget')} ({t('optional')})</Label>
                  <Input
                    id="budget"
                    type="number"
                    placeholder="e.g., 2000"
                    value={formData.budget}
                    onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                    data-testid="budget-input"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="destination">{t('destination')} ({t('optional')})</Label>
                  <Input
                    id="destination"
                    placeholder={language === 'ar' ? 'مثلاً: أوروبا' : 'e.g., Europe'}
                    value={formData.destination}
                    onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                    data-testid="destination-input"
                    className="mt-1"
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full rounded-full py-6 text-lg"
                disabled={loading}
                data-testid="get-recommendations-button"
              >
                {loading ? (
                  <>
                    <Loader className="h-5 w-5 me-2 animate-spin" />
                    {t('loading')}
                  </>
                ) : (
                  <>
                    <Sparkles className={`h-5 w-5 ${language === 'ar' ? 'ms-2' : 'me-2'}`} />
                    {t('getRecommendation')}
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {recommendations && (
          <Card className="glassmorphism" data-testid="recommendations-result">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-6 w-6 text-secondary" />
                {language === 'ar' ? 'توصيات مخصصة' : 'Personalized Recommendations'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <p className="text-foreground leading-relaxed whitespace-pre-wrap">{recommendations}</p>
              </div>
              <div className="mt-8 flex gap-4">
                <Button
                  onClick={() => navigate('/trips')}
                  className="rounded-full"
                  data-testid="explore-trips-button"
                >
                  {t('exploreTrips')}
                </Button>
                <Button
                  onClick={() => {
                    setRecommendations(null);
                    setFormData({ user_preferences: '', budget: '', destination: '' });
                  }}
                  variant="outline"
                  className="rounded-full"
                  data-testid="new-search-button"
                >
                  {language === 'ar' ? 'بحث جديد' : 'New Search'}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AIRecommendations;