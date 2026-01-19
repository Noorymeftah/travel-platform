import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/button';
import { Globe, Moon, Sun, User, LogOut, Menu } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

const Navbar = () => {
  const { language, theme, toggleLanguage, toggleTheme, t } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="glassmorphism sticky top-0 z-50 border-b border-border/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link to="/" className="flex items-center gap-3" data-testid="logo-link">
            <div className="w-12 h-12 rounded-full gold-shimmer flex items-center justify-center">
              <span className="text-2xl font-bold text-white">S</span>
            </div>
            <span className="text-2xl font-bold text-primary" style={{ fontFamily: language === 'ar' ? 'Amiri' : 'Playfair Display' }}>
              SafarHub
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-foreground hover:text-primary transition-colors" data-testid="nav-home">
              {t('home')}
            </Link>
            <Link to="/companies" className="text-foreground hover:text-primary transition-colors" data-testid="nav-companies">
              {t('companies')}
            </Link>
            <Link to="/trips" className="text-foreground hover:text-primary transition-colors" data-testid="nav-trips">
              {t('trips')}
            </Link>
            {user && (
              <Link to="/bookings" className="text-foreground hover:text-primary transition-colors" data-testid="nav-bookings">
                {t('bookings')}
              </Link>
            )}
            {user && (user.role === 'vendor' || user.role === 'admin') && (
              <Link to="/dashboard" className="text-foreground hover:text-primary transition-colors" data-testid="nav-dashboard">
                {t('dashboard')}
              </Link>
            )}
          </div>

          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              data-testid="theme-toggle"
              className="rounded-full"
            >
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={toggleLanguage}
              data-testid="language-toggle"
              className="rounded-full"
            >
              <Globe className="h-5 w-5" />
              <span className="ms-1 text-xs font-semibold">{language.toUpperCase()}</span>
            </Button>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full" data-testid="user-menu">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align={language === 'ar' ? 'start' : 'end'}>
                  <DropdownMenuItem className="font-semibold">
                    {user.full_name}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout} data-testid="logout-button">
                    <LogOut className="me-2 h-4 w-4" />
                    {t('logout')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  onClick={() => navigate('/login')}
                  data-testid="login-button"
                  className="rounded-full"
                >
                  {t('login')}
                </Button>
                <Button
                  onClick={() => navigate('/register')}
                  data-testid="register-button"
                  className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {t('register')}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;