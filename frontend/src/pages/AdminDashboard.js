import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ShieldCheck, Plus, Edit, Trash2, Users, FileText, Briefcase } from 'lucide-react';
import api from '@/utils/api';
import { toast } from 'sonner';

const AdminDashboard = () => {
  const [tests, setTests] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [users, setUsers] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingTest, setEditingTest] = useState(null);
  const [editingJob, setEditingJob] = useState(null);
  const [showTestDialog, setShowTestDialog] = useState(false);
  const [showJobDialog, setShowJobDialog] = useState(false);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const [testsRes, jobsRes, usersRes, progressRes] = await Promise.all([
        api.get('/tests'),
        api.get('/jobs'),
        api.get('/admin/users'),
        api.get('/admin/progress')
      ]);
      setTests(testsRes.data);
      setJobs(jobsRes.data);
      setUsers(usersRes.data);
      setProgress(progressRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTest = async (formData) => {
    try {
      await api.post('/admin/tests', formData);
      toast.success('Test created successfully');
      setShowTestDialog(false);
      fetchAllData();
    } catch (error) {
      toast.error('Failed to create test');
    }
  };

  const handleUpdateTest = async (testId, formData) => {
    try {
      await api.put(`/admin/tests/${testId}`, formData);
      toast.success('Test updated successfully');
      setEditingTest(null);
      setShowTestDialog(false);
      fetchAllData();
    } catch (error) {
      toast.error('Failed to update test');
    }
  };

  const handleDeleteTest = async (testId) => {
    if (!window.confirm('Are you sure you want to delete this test?')) return;
    
    try {
      await api.delete(`/admin/tests/${testId}`);
      toast.success('Test deleted successfully');
      fetchAllData();
    } catch (error) {
      toast.error('Failed to delete test');
    }
  };

  const handleCreateJob = async (formData) => {
    try {
      await api.post('/admin/jobs', formData);
      toast.success('Job created successfully');
      setShowJobDialog(false);
      fetchAllData();
    } catch (error) {
      toast.error('Failed to create job');
    }
  };

  const handleUpdateJob = async (jobId, formData) => {
    try {
      await api.put(`/admin/jobs/${jobId}`, formData);
      toast.success('Job updated successfully');
      setEditingJob(null);
      setShowJobDialog(false);
      fetchAllData();
    } catch (error) {
      toast.error('Failed to update job');
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;
    
    try {
      await api.delete(`/admin/jobs/${jobId}`);
      toast.success('Job deleted successfully');
      fetchAllData();
    } catch (error) {
      toast.error('Failed to delete job');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <nav className="bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-8 w-8 text-sky-400" />
            <span className="text-2xl font-bold">Admin Dashboard</span>
          </div>
          <Link to="/dashboard">
            <Button variant="ghost" className="text-white hover:bg-slate-800" data-testid="admin-back-dashboard-btn">
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm" data-testid="admin-stat-users">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-500">Total Users</span>
              <Users className="h-5 w-5 text-sky-500" />
            </div>
            <p className="text-3xl font-bold text-slate-900">{users.length}</p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm" data-testid="admin-stat-tests">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-500">Total Tests</span>
              <FileText className="h-5 w-5 text-emerald-500" />
            </div>
            <p className="text-3xl font-bold text-slate-900">{tests.length}</p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm" data-testid="admin-stat-jobs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-500">Total Jobs</span>
              <Briefcase className="h-5 w-5 text-amber-500" />
            </div>
            <p className="text-3xl font-bold text-slate-900">{jobs.length}</p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm" data-testid="admin-stat-submissions">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-500">Test Submissions</span>
              <FileText className="h-5 w-5 text-purple-500" />
            </div>
            <p className="text-3xl font-bold text-slate-900">{progress.length}</p>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="tests" className="space-y-6">
          <TabsList>
            <TabsTrigger value="tests" data-testid="admin-tab-tests">Tests</TabsTrigger>
            <TabsTrigger value="jobs" data-testid="admin-tab-jobs">Jobs</TabsTrigger>
            <TabsTrigger value="users" data-testid="admin-tab-users">Users</TabsTrigger>
            <TabsTrigger value="progress" data-testid="admin-tab-progress">Progress</TabsTrigger>
          </TabsList>

          {/* Tests Tab */}
          <TabsContent value="tests">
            <div className="bg-white rounded-lg border border-slate-200 shadow-sm">
              <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                <h2 className="text-2xl font-semibold">Manage Tests</h2>
                <Dialog open={showTestDialog} onOpenChange={setShowTestDialog}>
                  <DialogTrigger asChild>
                    <Button onClick={() => setEditingTest(null)} data-testid="admin-create-test-btn">
                      <Plus className="h-4 w-4 mr-2" />
                      Create Test
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>{editingTest ? 'Edit Test' : 'Create New Test'}</DialogTitle>
                    </DialogHeader>
                    <TestForm
                      test={editingTest}
                      onSubmit={editingTest ? (data) => handleUpdateTest(editingTest.id, data) : handleCreateTest}
                      onCancel={() => {
                        setShowTestDialog(false);
                        setEditingTest(null);
                      }}
                    />
                  </DialogContent>
                </Dialog>
              </div>
              <div className="divide-y divide-slate-200">
                {tests.map((test) => (
                  <div key={test.id} className="p-6 hover:bg-slate-50" data-testid={`admin-test-${test.id}`}>
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-semibold capitalize">{test.type} - {test.title}</h3>
                        <p className="text-sm text-slate-600 mt-1">{test.description}</p>
                        <p className="text-xs text-slate-500 mt-2">{test.questions.length} questions · {test.duration_minutes} minutes</p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingTest(test);
                            setShowTestDialog(true);
                          }}
                          data-testid={`admin-edit-test-${test.id}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteTest(test.id)}
                          data-testid={`admin-delete-test-${test.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Jobs Tab */}
          <TabsContent value="jobs">
            <div className="bg-white rounded-lg border border-slate-200 shadow-sm">
              <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                <h2 className="text-2xl font-semibold">Manage Jobs</h2>
                <Dialog open={showJobDialog} onOpenChange={setShowJobDialog}>
                  <DialogTrigger asChild>
                    <Button onClick={() => setEditingJob(null)} data-testid="admin-create-job-btn">
                      <Plus className="h-4 w-4 mr-2" />
                      Create Job
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>{editingJob ? 'Edit Job' : 'Create New Job'}</DialogTitle>
                    </DialogHeader>
                    <JobForm
                      job={editingJob}
                      onSubmit={editingJob ? (data) => handleUpdateJob(editingJob.id, data) : handleCreateJob}
                      onCancel={() => {
                        setShowJobDialog(false);
                        setEditingJob(null);
                      }}
                    />
                  </DialogContent>
                </Dialog>
              </div>
              <div className="divide-y divide-slate-200">
                {jobs.map((job) => (
                  <div key={job.id} className="p-6 hover:bg-slate-50" data-testid={`admin-job-${job.id}`}>
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-semibold">{job.title}</h3>
                        <p className="text-sm text-slate-600 mt-1">{job.hospital} · {job.location}</p>
                        <p className="text-sm text-slate-500 mt-1">{job.salary}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingJob(job);
                            setShowJobDialog(true);
                          }}
                          data-testid={`admin-edit-job-${job.id}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteJob(job.id)}
                          data-testid={`admin-delete-job-${job.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users">
            <div className="bg-white rounded-lg border border-slate-200 shadow-sm">
              <div className="p-6 border-b border-slate-200">
                <h2 className="text-2xl font-semibold">Users</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Role</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Access</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-50" data-testid={`admin-user-${user.id}`}>
                        <td className="px-6 py-4 text-sm">{user.full_name}</td>
                        <td className="px-6 py-4 text-sm">{user.email}</td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            user.has_paid ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                            {user.has_paid ? 'Full' : 'Trial'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          {/* Progress Tab */}
          <TabsContent value="progress">
            <div className="bg-white rounded-lg border border-slate-200 shadow-sm">
              <div className="p-6 border-b border-slate-200">
                <h2 className="text-2xl font-semibold">User Progress</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">User ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Test ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Score</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Percentage</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {progress.map((item, index) => {
                      const percentage = Math.round((item.score / item.total_questions) * 100);
                      return (
                        <tr key={index} className="hover:bg-slate-50" data-testid={`admin-progress-${index}`}>
                          <td className="px-6 py-4 text-sm font-mono text-xs">{item.user_id.substring(0, 8)}...</td>
                          <td className="px-6 py-4 text-sm font-mono text-xs">{item.test_id.substring(0, 8)}...</td>
                          <td className="px-6 py-4 text-sm">{item.score} / {item.total_questions}</td>
                          <td className="px-6 py-4 text-sm">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              percentage >= 80 ? 'bg-emerald-100 text-emerald-700' :
                              percentage >= 60 ? 'bg-amber-100 text-amber-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {percentage}%
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-500">
                            {new Date(item.completed_at).toLocaleDateString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

// Test Form Component
const TestForm = ({ test, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState(
    test || {
      title: '',
      type: 'listening',
      description: '',
      duration_minutes: 30,
      questions: [],
      audio_url: '',
      passage: ''
    }
  );

  const [questionInput, setQuestionInput] = useState('');
  const [optionsInput, setOptionsInput] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [questionType, setQuestionType] = useState('multiple_choice');

  const handleAddQuestion = () => {
    if (!questionInput) return;

    const question = {
      question: questionInput,
      type: questionType,
      options: questionType === 'multiple_choice' ? optionsInput.split('\n').filter(o => o.trim()) : undefined,
      correct_answer: correctAnswer || undefined
    };

    setFormData({
      ...formData,
      questions: [...formData.questions, question]
    });

    setQuestionInput('');
    setOptionsInput('');
    setCorrectAnswer('');
  };

  const handleRemoveQuestion = (index) => {
    setFormData({
      ...formData,
      questions: formData.questions.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label>Title</Label>
        <Input
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          required
          data-testid="test-form-title"
        />
      </div>

      <div>
        <Label>Type</Label>
        <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
          <SelectTrigger data-testid="test-form-type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="listening">Listening</SelectItem>
            <SelectItem value="reading">Reading</SelectItem>
            <SelectItem value="writing">Writing</SelectItem>
            <SelectItem value="speaking">Speaking</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label>Description</Label>
        <Textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          required
          data-testid="test-form-description"
        />
      </div>

      <div>
        <Label>Duration (minutes)</Label>
        <Input
          type="number"
          value={formData.duration_minutes}
          onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) })}
          required
          data-testid="test-form-duration"
        />
      </div>

      {formData.type === 'listening' && (
        <div>
          <Label>Audio URL</Label>
          <Input
            value={formData.audio_url}
            onChange={(e) => setFormData({ ...formData, audio_url: e.target.value })}
            placeholder="https://example.com/audio.mp3"
            data-testid="test-form-audio-url"
          />
        </div>
      )}

      {formData.type === 'reading' && (
        <div>
          <Label>Reading Passage</Label>
          <Textarea
            value={formData.passage}
            onChange={(e) => setFormData({ ...formData, passage: e.target.value })}
            rows={6}
            data-testid="test-form-passage"
          />
        </div>
      )}

      <div className="border-t pt-4">
        <h4 className="font-semibold mb-4">Add Questions</h4>
        
        <div className="space-y-3 mb-4">
          <div>
            <Label>Question Type</Label>
            <Select value={questionType} onValueChange={setQuestionType}>
              <SelectTrigger data-testid="question-type-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                <SelectItem value="short_answer">Short Answer</SelectItem>
                <SelectItem value="essay">Essay</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Question</Label>
            <Textarea
              value={questionInput}
              onChange={(e) => setQuestionInput(e.target.value)}
              placeholder="Enter question text"
              data-testid="question-input"
            />
          </div>

          {questionType === 'multiple_choice' && (
            <>
              <div>
                <Label>Options (one per line)</Label>
                <Textarea
                  value={optionsInput}
                  onChange={(e) => setOptionsInput(e.target.value)}
                  placeholder="Option 1\nOption 2\nOption 3\nOption 4"
                  data-testid="question-options-input"
                />
              </div>
              <div>
                <Label>Correct Answer</Label>
                <Input
                  value={correctAnswer}
                  onChange={(e) => setCorrectAnswer(e.target.value)}
                  placeholder="Exact text of correct option"
                  data-testid="question-correct-answer"
                />
              </div>
            </>
          )}

          <Button type="button" onClick={handleAddQuestion} variant="outline" size="sm" data-testid="add-question-btn">
            <Plus className="h-4 w-4 mr-2" />
            Add Question
          </Button>
        </div>

        {formData.questions.length > 0 && (
          <div className="space-y-2">
            <Label>Questions ({formData.questions.length})</Label>
            {formData.questions.map((q, index) => (
              <div key={index} className="flex justify-between items-start p-3 bg-slate-50 rounded">
                <div className="flex-1">
                  <p className="text-sm font-medium">Q{index + 1}: {q.question}</p>
                  <p className="text-xs text-slate-500 capitalize">{q.type}</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveQuestion(index)}
                  data-testid={`remove-question-${index}`}
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} data-testid="test-form-cancel">
          Cancel
        </Button>
        <Button type="submit" data-testid="test-form-submit">
          {test ? 'Update' : 'Create'} Test
        </Button>
      </div>
    </form>
  );
};

// Job Form Component
const JobForm = ({ job, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState(
    job || {
      title: '',
      hospital: '',
      location: '',
      salary: '',
      description: '',
      requirements: []
    }
  );

  const [requirementInput, setRequirementInput] = useState('');

  const handleAddRequirement = () => {
    if (!requirementInput) return;
    setFormData({
      ...formData,
      requirements: [...formData.requirements, requirementInput]
    });
    setRequirementInput('');
  };

  const handleRemoveRequirement = (index) => {
    setFormData({
      ...formData,
      requirements: formData.requirements.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label>Job Title</Label>
        <Input
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          required
          data-testid="job-form-title"
        />
      </div>

      <div>
        <Label>Hospital/Clinic</Label>
        <Input
          value={formData.hospital}
          onChange={(e) => setFormData({ ...formData, hospital: e.target.value })}
          required
          data-testid="job-form-hospital"
        />
      </div>

      <div>
        <Label>Location</Label>
        <Input
          value={formData.location}
          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
          required
          data-testid="job-form-location"
        />
      </div>

      <div>
        <Label>Salary</Label>
        <Input
          value={formData.salary}
          onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
          required
          placeholder="£40,000 - £50,000"
          data-testid="job-form-salary"
        />
      </div>

      <div>
        <Label>Description</Label>
        <Textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          required
          rows={4}
          data-testid="job-form-description"
        />
      </div>

      <div>
        <Label>Requirements</Label>
        <div className="flex gap-2 mb-2">
          <Input
            value={requirementInput}
            onChange={(e) => setRequirementInput(e.target.value)}
            placeholder="Add a requirement"
            data-testid="job-requirement-input"
          />
          <Button type="button" onClick={handleAddRequirement} variant="outline" data-testid="add-requirement-btn">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        {formData.requirements.length > 0 && (
          <div className="space-y-2">
            {formData.requirements.map((req, index) => (
              <div key={index} className="flex justify-between items-center p-2 bg-slate-50 rounded">
                <span className="text-sm">{req}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveRequirement(index)}
                  data-testid={`remove-requirement-${index}`}
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} data-testid="job-form-cancel">
          Cancel
        </Button>
        <Button type="submit" data-testid="job-form-submit">
          {job ? 'Update' : 'Create'} Job
        </Button>
      </div>
    </form>
  );
};

export default AdminDashboard;
