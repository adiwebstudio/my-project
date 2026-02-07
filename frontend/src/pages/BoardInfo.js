import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ShieldCheck, FileText, CheckCircle, ExternalLink } from 'lucide-react';

const BoardInfo = () => {
  const boards = [
    {
      name: 'HCPC (Health and Care Professions Council)',
      description: 'The HCPC regulates 15 health and care professions in the UK, ensuring professionals meet standards for training, conduct, and competence.',
      steps: [
        'Check your profession is regulated by HCPC',
        'Gather required documents (qualification certificates, identity proof)',
        'Complete the online application form',
        'Pay the application fee',
        'Wait for application review (typically 6-8 weeks)',
        'Receive your registration decision'
      ],
      url: 'https://www.hcpc-uk.org/',
      professions: ['Physiotherapists', 'Radiographers', 'Paramedics', 'Occupational Therapists', 'Speech and Language Therapists']
    },
    {
      name: 'CORU (Health & Social Care Professionals Council)',
      description: 'CORU is the multi-profession health regulator in Ireland, protecting the public by promoting high standards of professional conduct among health and social care professionals.',
      steps: [
        'Verify your profession is registered with CORU',
        'Complete the application form online',
        'Submit certified copies of qualifications',
        'Provide evidence of English language proficiency',
        'Pay registration fee',
        'Await registration confirmation'
      ],
      url: 'https://www.coru.ie/',
      professions: ['Social Workers', 'Dietitians', 'Radiographers', 'Physiotherapists', 'Occupational Therapists']
    },
    {
      name: 'NMC (Nursing and Midwifery Council)',
      description: 'The NMC regulates nurses and midwives in the UK to protect the public. All nurses and midwives must be registered with the NMC to practice.',
      steps: [
        'Check eligibility requirements',
        'Pass the OET or IELTS exam',
        'Complete the online application',
        'Submit educational documents for verification',
        'Complete the Test of Competence (if required)',
        'Pay the registration fee',
        'Receive your PIN (Personal Identification Number)'
      ],
      url: 'https://www.nmc.org.uk/',
      professions: ['Registered Nurses', 'Midwives', 'Nursing Associates']
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2">
            <ShieldCheck className="h-8 w-8 text-sky-500" />
            <span className="text-2xl font-bold text-slate-900">MedPrep Pro</span>
          </Link>
          <div className="flex gap-4">
            <Link to="/dashboard">
              <Button variant="ghost" data-testid="board-info-nav-dashboard-btn">Dashboard</Button>
            </Link>
            <Link to="/jobs">
              <Button variant="ghost" data-testid="board-info-nav-jobs-btn">Jobs</Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">UK Board Registration</h1>
          <p className="text-lg text-slate-600">Complete guide to registering with UK healthcare regulatory bodies</p>
        </div>

        {/* Info Banner */}
        <div className="bg-sky-50 border border-sky-200 rounded-lg p-6 mb-8">
          <h3 className="text-xl font-semibold mb-2">Why Register?</h3>
          <p className="text-base text-slate-600">
            Registration with the appropriate UK regulatory body is mandatory to practice as a healthcare professional in the UK. 
            It ensures you meet the required standards and can legally work in your profession.
          </p>
        </div>

        {/* Boards */}
        <div className="space-y-8">
          {boards.map((board, index) => (
            <div key={index} className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden" data-testid={`board-info-${index}`}>
              <div className="p-6 border-b border-slate-200">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-semibold text-slate-900 mb-2">{board.name}</h2>
                    <p className="text-base leading-relaxed text-slate-600">{board.description}</p>
                  </div>
                  <a href={board.url} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm" data-testid={`board-website-btn-${index}`}>
                      Visit Website
                      <ExternalLink className="h-4 w-4 ml-2" />
                    </Button>
                  </a>
                </div>
                <div className="mt-4">
                  <h4 className="font-semibold text-slate-900 mb-2">Regulated Professions:</h4>
                  <div className="flex flex-wrap gap-2">
                    {board.professions.map((profession, pIndex) => (
                      <span key={pIndex} className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">
                        {profession}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold mb-4">Registration Steps:</h3>
                <div className="space-y-3">
                  {board.steps.map((step, stepIndex) => (
                    <div key={stepIndex} className="flex items-start gap-3">
                      <div className="bg-sky-500 text-white rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 font-semibold">
                        {stepIndex + 1}
                      </div>
                      <p className="text-base text-slate-700 pt-1">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mt-12 bg-gradient-to-br from-slate-900 to-slate-800 rounded-lg p-8 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Your UK Career?</h2>
          <p className="text-lg mb-6 text-slate-200">
            Pass your OET exam with MedPrep Pro and take the first step toward UK board registration.
          </p>
          <Link to="/dashboard">
            <Button size="lg" className="bg-sky-500 hover:bg-sky-600 text-white" data-testid="board-info-start-btn">
              Start OET Preparation
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default BoardInfo;