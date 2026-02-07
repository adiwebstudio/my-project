import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ShieldCheck, ArrowLeft, TrendingUp, Calendar, Award } from 'lucide-react';
import api from '@/utils/api';

const Progress = () => {
  const [progress, setProgress] = useState([]);
  const [tests, setTests] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [progressRes, testsRes] = await Promise.all([
        api.get('/progress'),
        api.get('/tests')
      ]);
      setProgress(progressRes.data);
      
      const testsMap = {};
      testsRes.data.forEach(test => {
        testsMap[test.id] = test;
      });
      setTests(testsMap);
    } catch (error) {
      console.error('Failed to fetch progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getScoreColor = (percentage) => {
    if (percentage >= 80) return 'text-emerald-600 bg-emerald-50';
    if (percentage >= 60) return 'text-amber-600 bg-amber-50';
    return 'text-red-600 bg-red-50';
  };

  const averageScore = progress.length > 0
    ? Math.round(progress.reduce((acc, p) => acc + (p.score / p.total_questions * 100), 0) / progress.length)
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/dashboard">
                <Button variant="ghost" data-testid="progress-back-btn">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
            </div>
            <Link to="/" className="flex items-center gap-2">
              <ShieldCheck className="h-8 w-8 text-sky-500" />
              <span className="text-2xl font-bold text-slate-900">MedPrep Pro</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">My Progress</h1>
          <p className="text-lg text-slate-600">Track your OET test performance and improvement</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm" data-testid="progress-stat-total">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-500">Total Tests Taken</span>
              <Award className="h-5 w-5 text-sky-500" />
            </div>
            <p className="text-3xl font-bold text-slate-900">{progress.length}</p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm" data-testid="progress-stat-average">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-500">Average Score</span>
              <TrendingUp className="h-5 w-5 text-emerald-500" />
            </div>
            <p className="text-3xl font-bold text-slate-900">{averageScore}%</p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm" data-testid="progress-stat-latest">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-500">Latest Score</span>
              <Calendar className="h-5 w-5 text-slate-400" />
            </div>
            <p className="text-3xl font-bold text-slate-900">
              {progress.length > 0
                ? Math.round((progress[progress.length - 1].score / progress[progress.length - 1].total_questions) * 100)
                : 0}%
            </p>
          </div>
        </div>

        {/* Progress List */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-2xl font-semibold">Test History</h2>
          </div>
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            </div>
          ) : progress.length === 0 ? (
            <div className="p-12 text-center" data-testid="no-progress-message">
              <Award className="h-16 w-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">No tests completed yet</h3>
              <p className="text-slate-600 mb-6">Start taking tests to see your progress here</p>
              <Link to="/dashboard">
                <Button className="bg-primary hover:bg-primary/90" data-testid="no-progress-start-btn">
                  Start a Test
                </Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {progress.slice().reverse().map((item, index) => {
                const test = tests[item.test_id];
                const percentage = Math.round((item.score / item.total_questions) * 100);
                
                return (
                  <div key={index} className="p-6 hover:bg-slate-50 transition-colors" data-testid={`progress-item-${index}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-slate-900 capitalize mb-1">
                          {test ? `${test.type} Test` : 'Test'}
                        </h3>
                        <p className="text-sm text-slate-500">
                          Completed on {formatDate(item.completed_at)}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-sm text-slate-500 mb-1">Score</p>
                          <p className="text-base font-semibold">
                            {item.score} / {item.total_questions}
                          </p>
                        </div>
                        <div className={`px-4 py-2 rounded-lg ${getScoreColor(percentage)}`}>
                          <p className="text-2xl font-bold">{percentage}%</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Progress;