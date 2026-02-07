import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ShieldCheck, ArrowLeft, Clock } from 'lucide-react';
import api from '@/utils/api';
import { toast } from 'sonner';

const TestTaking = () => {
  const { testId } = useParams();
  const navigate = useNavigate();
  const [test, setTest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);

  useEffect(() => {
    fetchTest();
  }, [testId]);

  useEffect(() => {
    if (timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [timeRemaining]);

  const fetchTest = async () => {
    try {
      const response = await api.get(`/tests/${testId}`);
      setTest(response.data);
      setTimeRemaining(response.data.duration_minutes * 60);
    } catch (error) {
      toast.error('Failed to load test');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionIndex, answer) => {
    setAnswers({
      ...answers,
      [questionIndex]: answer
    });
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < test.questions.length) {
      const confirm = window.confirm('You haven\'t answered all questions. Submit anyway?');
      if (!confirm) return;
    }

    setSubmitting(true);
    
    try {
      const answersArray = test.questions.map((_, index) => ({
        question_index: index,
        answer: answers[index] || ''
      }));

      const response = await api.post(`/tests/${testId}/submit`, {
        test_id: testId,
        answers: answersArray
      });

      toast.success(`Test completed! Score: ${response.data.percentage.toFixed(0)}%`);
      navigate('/progress');
    } catch (error) {
      toast.error('Failed to submit test');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!test) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-slate-200 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/dashboard">
                <Button variant="ghost" size="sm" data-testid="test-back-btn">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold text-slate-900 capitalize">{test.type} Test</h1>
                <p className="text-sm text-slate-500">{test.title}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Clock className="h-5 w-5" />
              <span className="text-lg font-semibold" data-testid="test-timer">{formatTime(timeRemaining)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Test Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Audio Player for Listening */}
        {test.type === 'listening' && test.audio_url && (
          <div className="bg-slate-100 p-6 rounded-lg mb-8" data-testid="listening-audio-player">
            <h3 className="font-semibold mb-4">Listen to the audio:</h3>
            <audio controls className="w-full">
              <source src={test.audio_url} type="audio/mpeg" />
              Your browser does not support the audio element.
            </audio>
          </div>
        )}

        {/* Reading Passage */}
        {test.type === 'reading' && test.passage && (
          <div className="bg-slate-50 p-6 rounded-lg mb-8 border border-slate-200" data-testid="reading-passage">
            <h3 className="font-semibold mb-4">Reading Passage:</h3>
            <div className="prose max-w-none text-base leading-loose">
              {test.passage}
            </div>
          </div>
        )}

        {/* Writing Prompt */}
        {test.type === 'writing' && (
          <div className="mb-8">
            <h3 className="text-xl font-semibold mb-4">Writing Task</h3>
            <p className="text-base leading-relaxed text-slate-600 mb-6">{test.description}</p>
          </div>
        )}

        {/* Speaking Prompt */}
        {test.type === 'speaking' && (
          <div className="mb-8">
            <h3 className="text-xl font-semibold mb-4">Speaking Task</h3>
            <p className="text-base leading-relaxed text-slate-600 mb-6">{test.description}</p>
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
              <p className="text-sm text-amber-800">
                <strong>Note:</strong> Record your response and upload it below.
              </p>
            </div>
          </div>
        )}

        {/* Questions */}
        <div className="space-y-8">
          {test.questions.map((question, index) => (
            <div key={index} className="bg-white p-6 rounded-lg border border-slate-200" data-testid={`question-${index}`}>
              <h3 className="font-semibold mb-4">Question {index + 1}</h3>
              <p className="text-base leading-relaxed text-slate-700 mb-4">{question.question}</p>

              {question.type === 'multiple_choice' && question.options && (
                <RadioGroup
                  value={answers[index]}
                  onValueChange={(value) => handleAnswerChange(index, value)}
                >
                  {question.options.map((option, optIndex) => (
                    <div key={optIndex} className="flex items-center space-x-2 mb-2">
                      <RadioGroupItem value={option} id={`q${index}-opt${optIndex}`} data-testid={`question-${index}-option-${optIndex}`} />
                      <Label htmlFor={`q${index}-opt${optIndex}`} className="cursor-pointer">
                        {option}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              )}

              {question.type === 'short_answer' && (
                <Input
                  value={answers[index] || ''}
                  onChange={(e) => handleAnswerChange(index, e.target.value)}
                  placeholder="Your answer"
                  data-testid={`question-${index}-input`}
                />
              )}

              {question.type === 'essay' && (
                <Textarea
                  value={answers[index] || ''}
                  onChange={(e) => handleAnswerChange(index, e.target.value)}
                  placeholder="Write your response here..."
                  rows={10}
                  data-testid={`question-${index}-textarea`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Submit Button */}
        <div className="mt-8 flex justify-end">
          <Button
            onClick={handleSubmit}
            disabled={submitting}
            size="lg"
            className="bg-primary hover:bg-primary/90"
            data-testid="test-submit-btn"
          >
            {submitting ? 'Submitting...' : 'Submit Test'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TestTaking;