import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Headphones, BookOpen, PenTool, Mic, Briefcase, ShieldCheck } from 'lucide-react';

const Landing = () => {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-8 w-8 text-sky-500" />
            <span className="text-2xl font-bold text-slate-900">MedPrep Pro</span>
          </div>
          <div className="flex gap-4">
            <Link to="/jobs">
              <Button variant="ghost" data-testid="nav-jobs-btn">Jobs</Button>
            </Link>
            <Link to="/board-info">
              <Button variant="ghost" data-testid="nav-board-info-btn">Board Registration</Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" data-testid="nav-login-btn">Login</Button>
            </Link>
            <Link to="/register">
              <Button className="bg-primary hover:bg-primary/90" data-testid="nav-register-btn">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1615770949303-a4eb0ba7aa2e?crop=entropy&cs=srgb&fm=jpg&q=85)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 0.1
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-6">
              Master OET & Launch Your UK Healthcare Career
            </h1>
            <p className="text-lg leading-relaxed text-slate-600 mb-8">
              Comprehensive OET preparation platform with real test simulations, HCPC & CORU registration guidance, and exclusive job opportunities for healthcare professionals.
            </p>
            <div className="flex gap-4">
              <Link to="/register">
                <Button size="lg" className="bg-primary hover:bg-primary/90 h-12 px-8" data-testid="hero-get-started-btn">
                  Start Free Trial
                </Button>
              </Link>
              <Link to="/jobs">
                <Button size="lg" variant="outline" className="h-12 px-8" data-testid="hero-browse-jobs-btn">
                  Browse Jobs
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-semibold tracking-tight text-center mb-12">Complete OET Preparation</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-shadow" data-testid="feature-listening">
              <Headphones className="h-12 w-12 text-sky-500 mb-4" />
              <h3 className="text-2xl font-semibold mb-2">Listening</h3>
              <p className="text-base leading-relaxed text-slate-600">
                Real medical scenarios with audio playback and timed practice tests.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-shadow" data-testid="feature-reading">
              <BookOpen className="h-12 w-12 text-sky-500 mb-4" />
              <h3 className="text-2xl font-semibold mb-2">Reading</h3>
              <p className="text-base leading-relaxed text-slate-600">
                Medical passages and comprehension questions to build your skills.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-shadow" data-testid="feature-writing">
              <PenTool className="h-12 w-12 text-sky-500 mb-4" />
              <h3 className="text-2xl font-semibold mb-2">Writing</h3>
              <p className="text-base leading-relaxed text-slate-600">
                Professional letter writing practice with detailed feedback.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-shadow" data-testid="feature-speaking">
              <Mic className="h-12 w-12 text-sky-500 mb-4" />
              <h3 className="text-2xl font-semibold mb-2">Speaking</h3>
              <p className="text-base leading-relaxed text-slate-600">
                Role-play scenarios with audio recording and assessment.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Board Registration Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight mb-6">UK Board Registration Made Simple</h2>
              <p className="text-lg leading-relaxed text-slate-600 mb-6">
                Step-by-step guidance for HCPC, CORU, and other UK healthcare regulatory body registrations. Navigate the complex process with confidence.
              </p>
              <Link to="/board-info">
                <Button variant="outline" size="lg" data-testid="board-info-learn-more-btn">
                  Learn More
                </Button>
              </Link>
            </div>
            <div className="bg-slate-100 rounded-lg p-8">
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="bg-sky-500 text-white rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">1</div>
                  <div>
                    <h3 className="font-semibold mb-1">HCPC Registration</h3>
                    <p className="text-sm text-slate-500">Health and Care Professions Council</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-sky-500 text-white rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">2</div>
                  <div>
                    <h3 className="font-semibold mb-1">CORU Registration</h3>
                    <p className="text-sm text-slate-500">Irish Health & Social Care Professionals</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-sky-500 text-white rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">3</div>
                  <div>
                    <h3 className="font-semibold mb-1">NMC Registration</h3>
                    <p className="text-sm text-slate-500">Nursing and Midwifery Council</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-semibold tracking-tight text-center mb-12">Simple, Transparent Pricing</h2>
          <div className="max-w-md mx-auto">
            <div className="bg-white p-8 rounded-lg border-2 border-sky-500 shadow-lg">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-semibold mb-2">Full Package</h3>
                <div className="flex items-baseline justify-center gap-2">
                  <span className="text-5xl font-bold">$100</span>
                  <span className="text-slate-500">one-time</span>
                </div>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-2">
                  <div className="bg-emerald-100 text-emerald-600 rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0 text-sm">✓</div>
                  <span>All 4 OET modules (Listening, Reading, Writing, Speaking)</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="bg-emerald-100 text-emerald-600 rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0 text-sm">✓</div>
                  <span>Unlimited practice tests</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="bg-emerald-100 text-emerald-600 rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0 text-sm">✓</div>
                  <span>Progress tracking & analytics</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="bg-emerald-100 text-emerald-600 rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0 text-sm">✓</div>
                  <span>Board registration guides</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="bg-emerald-100 text-emerald-600 rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0 text-sm">✓</div>
                  <span>Exclusive job board access</span>
                </li>
              </ul>
              <Link to="/register">
                <Button className="w-full bg-primary hover:bg-primary/90 h-12" data-testid="pricing-get-started-btn">
                  Get Started Now
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheck className="h-6 w-6 text-sky-400" />
                <span className="text-xl font-bold">MedPrep Pro</span>
              </div>
              <p className="text-sm text-slate-400">Your pathway to UK healthcare success.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><Link to="/dashboard" className="hover:text-white">Dashboard</Link></li>
                <li><Link to="/jobs" className="hover:text-white">Jobs</Link></li>
                <li><Link to="/board-info" className="hover:text-white">Board Info</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">OET Modules</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>Listening</li>
                <li>Reading</li>
                <li>Writing</li>
                <li>Speaking</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>Help Center</li>
                <li>Contact Us</li>
                <li>Terms of Service</li>
                <li>Privacy Policy</li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-slate-800 text-center text-sm text-slate-400">
            <p>&copy; 2026 MedPrep Pro. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;