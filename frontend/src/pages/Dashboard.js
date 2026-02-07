import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Headphones, BookOpen, PenTool, Mic, Briefcase, ShieldCheck, LogOut, TrendingUp, Award } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/utils/api';
import { toast } from 'sonner';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tests, setTests] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [testsRes, progressRes] = await Promise.all([
        api.get('/tests'),
        api.get('/progress')
      ]);
      setTests(testsRes.data);
      setProgress(progressRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    try {
      const res = await api.post('/payment/mock-purchase');
      toast.success('Payment successful! Full access unlocked.');
      window.location.reload();
    } catch (error) {
      toast.error('Payment failed. Please try again.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getTestIcon = (type) => {
    switch (type) {
      case 'listening': return <Headphones className="h-6 w-6" />;
      case 'reading': return <BookOpen className="h-6 w-6" />;
      case 'writing': return <PenTool className="h-6 w-6" />;
      case 'speaking': return <Mic className="h-6 w-6" />;
      default: return <BookOpen className="h-6 w-6" />;
    }
  };

  const completedTestIds = progress.map(p => p.test_id);
  const averageScore = progress.length > 0
    ? Math.round(progress.reduce((acc, p) => acc + (p.score / p.total_questions * 100), 0) / progress.length)
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Top Navigation */}
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2">
            <ShieldCheck className="h-8 w-8 text-sky-500" />
            <span className="text-2xl font-bold text-slate-900">MedPrep Pro</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/jobs">
              <Button variant="ghost" data-testid="dashboard-nav-jobs-btn">
                <Briefcase className="h-4 w-4 mr-2" />
                Jobs
              </Button>
            </Link>
            <Link to="/progress">
              <Button variant="ghost" data-testid="dashboard-nav-progress-btn">
                <TrendingUp className="h-4 w-4 mr-2" />
                My Progress
              </Button>
            </Link>
            {user?.role === 'admin' && (
              <Link to="/admin">
                <Button variant="ghost" data-testid="dashboard-nav-admin-btn">
                  <ShieldCheck className="h-4 w-4 mr-2" />
                  Admin
                </Button>
              </Link>
            )}
            <Button variant="outline" onClick={handleLogout} data-testid="dashboard-logout-btn">
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Welcome back, {user?.full_name}!</h1>
          <p className="text-lg text-slate-600">Continue your OET preparation journey</p>
        </div>

        {/* Payment Alert */}
        {!user?.has_paid && (
          <div className="bg-sky-50 border border-sky-200 rounded-lg p-6 mb-8" data-testid="payment-alert">
            <h3 className="text-xl font-semibold mb-2">Unlock Full Access</h3>
            <p className="text-base text-slate-600 mb-4">
              Get unlimited access to all OET modules, progress tracking, and exclusive job opportunities for just $100.
            </p>
            <Button onClick={handlePurchase} className="bg-primary hover:bg-primary/90" data-testid="unlock-access-btn">
              Purchase Full Package - $100
            </Button>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm" data-testid="stat-tests-completed">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-500">Tests Completed</span>
              <Award className="h-5 w-5 text-sky-500" />
            </div>
            <p className="text-3xl font-bold text-slate-900">{progress.length}</p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm" data-testid="stat-average-score">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-500">Average Score</span>
              <TrendingUp className="h-5 w-5 text-emerald-500" />
            </div>
            <p className="text-3xl font-bold text-slate-900">{averageScore}%</p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm" data-testid="stat-access-level">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-500">Access Level</span>
              <ShieldCheck className="h-5 w-5 text-slate-400" />
            </div>
            <p className="text-3xl font-bold text-slate-900">{user?.has_paid ? 'Full' : 'Trial'}</p>
          </div>
        </div>

        {/* OET Test Modules */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-6">OET Test Modules</h2>
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            </div>
          ) : tests.length === 0 ? (
            <div className="bg-white p-8 rounded-lg border border-slate-200 text-center" data-testid="no-tests-message">
              <p className="text-slate-600">No tests available yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {tests.map((test) => {
                const isCompleted = completedTestIds.includes(test.id);
                return (
                  <Link key={test.id} to={`/test/${test.id}`} data-testid={`test-card-${test.type}`}>
                    <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm hover:shadow-md hover:border-sky-300 transition-all test-card cursor-pointer">
                      <div className="flex items-center justify-between mb-4">
                        <div className="text-sky-500">
                          {getTestIcon(test.type)}
                        </div>
                        {isCompleted && (
                          <div className="bg-emerald-100 text-emerald-600 px-2 py-1 rounded text-xs font-medium">
                            Completed
                          </div>
                        )}
                      </div>
                      <h3 className="text-xl font-semibold mb-2 capitalize">{test.type}</h3>
                      <p className="text-sm text-slate-600 mb-3">{test.description}</p>
                      <p className="text-xs text-slate-500">{test.duration_minutes} minutes</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link to="/jobs" data-testid="quick-link-jobs">
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm hover:shadow-md hover:border-sky-300 transition-all cursor-pointer">
              <Briefcase className="h-8 w-8 text-sky-500 mb-3" />
              <h3 className="text-xl font-semibold mb-2">Browse Jobs</h3>
              <p className="text-sm text-slate-600">Explore exclusive healthcare job opportunities in the UK</p>
            </div>
          </Link>
          <Link to="/board-info" data-testid="quick-link-board-info">
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm hover:shadow-md hover:border-sky-300 transition-all cursor-pointer">
              <ShieldCheck className="h-8 w-8 text-sky-500 mb-3" />
              <h3 className="text-xl font-semibold mb-2">Board Registration</h3>
              <p className="text-sm text-slate-600">Learn about HCPC, CORU, and other UK board registrations</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;