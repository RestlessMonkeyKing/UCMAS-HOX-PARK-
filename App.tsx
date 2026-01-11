import React, { useState, useEffect } from 'react';
import Login from './pages/Login';
import Layout from './components/Layout';
import ClassSessionView from './pages/ClassSession';
import { User, UserRole, ClassDay, Student, DEFAULT_SETTINGS } from './types';
import * as storage from './services/storage';
import { Plus, Trash2, Download, Trophy, Users as UsersIcon, TrendingUp, UserPlus } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// --- Sub-Pages ---

// 1. Dashboard Component
const Dashboard: React.FC<{ role: UserRole }> = ({ role }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    storage.getStudents().then((data) => {
      setStudents(data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="p-8">Loading dashboard...</div>;

  const topStudents = [...students].sort((a, b) => b.totalScore - a.totalScore).slice(0, 5);
  const totalPoints = students.reduce((acc, curr) => acc + curr.totalScore, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-[0_2px_20px_rgb(0,0,0,0.04)] border border-gray-100 hover:shadow-lg transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl">
              <UsersIcon size={24} />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Students</p>
              <h3 className="text-3xl font-bold text-gray-900">{students.length}</h3>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-[0_2px_20px_rgb(0,0,0,0.04)] border border-gray-100 hover:shadow-lg transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl">
              <TrendingUp size={24} />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Points Awarded</p>
              <h3 className="text-3xl font-bold text-gray-900">{totalPoints}</h3>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-[0_2px_20px_rgb(0,0,0,0.04)] border border-gray-100 hover:shadow-lg transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-amber-50 text-amber-600 rounded-2xl">
              <Trophy size={24} />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Top Student</p>
              <h3 className="text-lg font-bold text-gray-900 truncate max-w-[150px]">{topStudents[0]?.name || 'N/A'}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-[0_2px_20px_rgb(0,0,0,0.04)] border border-gray-100 h-96">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Class Performance</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={topStudents.length > 0 ? topStudents : [{name: 'No Data', totalScore: 0}]}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
            <Tooltip 
              cursor={{fill: '#f9fafb'}}
              contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'}} 
            />
            <Bar dataKey="totalScore" fill="#4f46e5" radius={[8, 8, 0, 0]} barSize={60} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// 2. Accounts Component
const Accounts: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'STUDENT' | 'PARENT'>('STUDENT');
  const [students, setStudents] = useState<Student[]>([]);
  const [parents, setParents] = useState<User[]>([]);
  
  // Student Form
  const [newName, setNewName] = useState('');
  const [newDay, setNewDay] = useState<ClassDay>(ClassDay.SUNDAY);
  
  // Parent Form
  const [parentName, setParentName] = useState('');
  const [parentUsername, setParentUsername] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');

  const loadData = async () => {
    const s = await storage.getStudents();
    const u = await storage.getUsers();
    setStudents(s);
    setParents(u.filter(user => user.role === UserRole.PARENT));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    await storage.addStudent(newName, newDay);
    await loadData();
    setNewName('');
  };

  const handleAddParent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentName.trim() || !parentUsername.trim() || !selectedStudentId) return;

    await storage.addUser({
      id: `u${Date.now()}`,
      username: parentUsername,
      role: UserRole.PARENT,
      name: parentName,
      studentIds: [selectedStudentId] // Currently 1-1 selection in UI, but supports array in logic
    });
    
    await loadData();
    setParentName('');
    setParentUsername('');
    setSelectedStudentId('');
    alert(`Parent account created! Username: ${parentUsername}, Password: P`);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Tab Switcher */}
      <div className="flex bg-gray-100 p-1.5 rounded-2xl w-fit">
        <button
          onClick={() => setActiveTab('STUDENT')}
          className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'STUDENT' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Manage Students
        </button>
        <button
          onClick={() => setActiveTab('PARENT')}
          className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'PARENT' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Manage Parents
        </button>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-[0_2px_20px_rgb(0,0,0,0.04)] border border-gray-100">
        {activeTab === 'STUDENT' ? (
          <form onSubmit={handleAddStudent} className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 w-full space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Student Name</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. John Doe"
                className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all"
              />
            </div>
            <div className="w-full md:w-64 space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Class Day</label>
              <select
                value={newDay}
                onChange={(e) => setNewDay(e.target.value as ClassDay)}
                className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-indigo-500 outline-none transition-all appearance-none"
              >
                <option value={ClassDay.SUNDAY}>{ClassDay.SUNDAY}</option>
                <option value={ClassDay.TUESDAY}>{ClassDay.TUESDAY}</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full md:w-auto px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all hover:-translate-y-0.5 shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
            >
              <Plus size={20} />
              Add Student
            </button>
          </form>
        ) : (
          <form onSubmit={handleAddParent} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
             <div className="w-full space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Parent Name</label>
              <input
                type="text"
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                placeholder="e.g. Mrs. Smith"
                className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-indigo-500 outline-none transition-all"
              />
            </div>
            <div className="w-full space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Username</label>
              <input
                type="text"
                value={parentUsername}
                onChange={(e) => setParentUsername(e.target.value)}
                placeholder="e.g. smith_parent"
                className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-indigo-500 outline-none transition-all"
              />
            </div>
            <div className="w-full space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Link Child</label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-indigo-500 outline-none transition-all appearance-none"
              >
                <option value="">Select Student...</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.name} ({s.classDay})</option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all hover:-translate-y-0.5 shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
            >
              <UserPlus size={20} />
              Create
            </button>
          </form>
        )}
      </div>

      <div className="bg-white rounded-3xl shadow-[0_2px_20px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h2 className="text-lg font-bold text-gray-900">{activeTab === 'STUDENT' ? 'Student Directory' : 'Parent Directory'}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-white text-xs text-gray-500 uppercase font-semibold border-b border-gray-100">
              {activeTab === 'STUDENT' ? (
                <tr>
                  <th className="px-8 py-4">Name</th>
                  <th className="px-8 py-4">Class Day</th>
                  <th className="px-8 py-4 text-right">Total Points</th>
                </tr>
              ) : (
                 <tr>
                  <th className="px-8 py-4">Parent Name</th>
                  <th className="px-8 py-4">Username</th>
                  <th className="px-8 py-4 text-right">Linked Children</th>
                </tr>
              )}
            </thead>
            <tbody className="divide-y divide-gray-50">
              {activeTab === 'STUDENT' ? (
                students.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-8 py-4 font-medium text-gray-900">{student.name}</td>
                    <td className="px-8 py-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                        student.classDay === ClassDay.SUNDAY ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {student.classDay}
                      </span>
                    </td>
                    <td className="px-8 py-4 text-right font-mono font-bold text-indigo-600">{student.totalScore}</td>
                  </tr>
                ))
              ) : (
                parents.map((parent) => (
                  <tr key={parent.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-8 py-4 font-medium text-gray-900">{parent.name}</td>
                    <td className="px-8 py-4 text-gray-500">{parent.username}</td>
                    <td className="px-8 py-4 text-right text-sm">
                      {parent.studentIds?.map(sid => {
                        const s = students.find(st => st.id === sid);
                        return s ? s.name : 'Unknown';
                      }).join(', ') || 'None'}
                    </td>
                  </tr>
                ))
              )}
              
              {activeTab === 'STUDENT' && students.length === 0 && (
                 <tr><td colSpan={3} className="p-8 text-center text-gray-400">No students found.</td></tr>
              )}
              {activeTab === 'PARENT' && parents.length === 0 && (
                 <tr><td colSpan={3} className="p-8 text-center text-gray-400">No parents found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// 3. Leaderboard Component
const Leaderboard: React.FC = () => {
  const [filter, setFilter] = useState<'ALL' | ClassDay>('ALL');
  const [students, setStudents] = useState<Student[]>([]);

  useEffect(() => {
    storage.getStudents().then(setStudents);
  }, []);
  
  const filteredStudents = students
    .filter(s => filter === 'ALL' || s.classDay === filter)
    .sort((a, b) => b.totalScore - a.totalScore);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center bg-white p-4 rounded-3xl shadow-[0_2px_20px_rgb(0,0,0,0.04)] border border-gray-100">
        <h2 className="text-xl font-bold text-gray-900 pl-4">Leaderboard</h2>
        <div className="flex gap-2 p-1 bg-gray-100 rounded-2xl">
          {['ALL', ClassDay.SUNDAY, ClassDay.TUESDAY].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-5 py-2 text-sm font-bold rounded-xl transition-all ${
                filter === f 
                  ? 'bg-white text-indigo-600 shadow-sm' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {f === 'ALL' ? 'All' : f}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-[0_2px_20px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <tbody className="divide-y divide-gray-50">
              {filteredStudents.map((student, index) => (
                <tr key={student.id} className="hover:bg-indigo-50/20 transition-colors group">
                  <td className="px-6 py-5 w-20 text-center">
                    {index === 0 && <span className="text-3xl drop-shadow-sm">🥇</span>}
                    {index === 1 && <span className="text-3xl drop-shadow-sm">🥈</span>}
                    {index === 2 && <span className="text-3xl drop-shadow-sm">🥉</span>}
                    {index > 2 && <span className="text-gray-300 font-mono font-bold text-lg">#{index + 1}</span>}
                  </td>
                  <td className="px-6 py-5">
                    <div className="font-bold text-gray-900 text-lg">{student.name}</div>
                    <div className="flex gap-2 mt-1">
                      <span className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${
                        student.classDay === ClassDay.SUNDAY ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                      }`}>{student.classDay}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <span className="inline-block bg-indigo-600 text-white px-5 py-1.5 rounded-full font-bold text-sm shadow-lg shadow-indigo-200">
                      {student.totalScore} pts
                    </span>
                  </td>
                </tr>
              ))}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-gray-400">
                    No students found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// 4. Settings Component
const Settings: React.FC = () => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [points, setPoints] = useState(settings.points);

  useEffect(() => {
    storage.getSettings().then((s) => {
      setSettings(s);
      setPoints(s.points);
    });
  }, []);

  const handleSave = async () => {
    await storage.saveSettings({ points });
    alert("Settings Saved!");
  };

  const handleExport = () => {
    const data = storage.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ucmas_backup_${new Date().toISOString()}.json`;
    a.click();
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-8 rounded-3xl shadow-[0_2px_20px_rgb(0,0,0,0.04)] border border-gray-100">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Point Configuration</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {Object.entries(points).map(([key, value]) => (
            <div key={key} className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                {key.replace(/([A-Z])/g, ' $1').trim()} Points
              </label>
              <input
                type="number"
                value={value}
                onChange={(e) => setPoints({ ...points, [key]: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all"
              />
            </div>
          ))}
        </div>
        <button
          onClick={handleSave}
          className="mt-8 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-indigo-200 hover:-translate-y-0.5 flex items-center justify-center gap-2"
        >
          <SaveIcon size={20} />
          Save Changes
        </button>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-[0_2px_20px_rgb(0,0,0,0.04)] border border-gray-100">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Data Management</h2>
        <div className="space-y-4">
          <button
            onClick={handleExport}
            className="w-full bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            <Download size={20} />
            Export Data (JSON)
          </button>
          
          <div className="pt-6 mt-2 border-t border-gray-100">
             <button
              onClick={() => {
                if(confirm("Are you sure? This will delete EVERYTHING.")) {
                  storage.resetData();
                }
              }}
              className="w-full bg-red-50 text-red-600 hover:bg-red-100 font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <Trash2 size={20} />
              Factory Reset
            </button>
            <p className="text-xs text-center text-gray-400 mt-3 font-medium">Caution: This cannot be undone.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const SaveIcon = ({size}: {size:number}) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>;


// --- Main App Component ---

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [loading, setLoading] = useState(true);

  // Initialize data on mount
  useEffect(() => {
    const init = async () => {
      await storage.initializeData();
      const storedUser = localStorage.getItem('ucmas_current_user');
      if (storedUser) {
        setCurrentUser(JSON.parse(storedUser));
      }
      setLoading(false);
    }
    init();
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('ucmas_current_user', JSON.stringify(user));
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('ucmas_current_user');
  };

  if (loading) return null;

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  // --- View Routing ---
  const renderView = () => {
    if (currentUser.role === UserRole.TEACHER) {
      switch (currentView) {
        case 'dashboard': return <Dashboard role={UserRole.TEACHER} />;
        case 'calendar': return <ClassSessionView />;
        case 'accounts': return <Accounts />;
        case 'leaderboard': return <Leaderboard />;
        case 'settings': return <Settings />;
        default: return <Dashboard role={UserRole.TEACHER} />;
      }
    } else {
      // Student / Parent View
      switch (currentView) {
        case 'dashboard': return <StudentParentDashboard user={currentUser} />;
        case 'leaderboard': return <Leaderboard />;
        default: return <StudentParentDashboard user={currentUser} />;
      }
    }
  };

  return (
    <Layout 
      role={currentUser.role} 
      onLogout={handleLogout} 
      currentView={currentView}
      onChangeView={setCurrentView}
    >
      {renderView()}
    </Layout>
  );
};

// Sub-component for Student/Parent View to handle async data loading
const StudentParentDashboard: React.FC<{ user: User }> = ({ user }) => {
  const [myStudents, setMyStudents] = useState<Student[]>([]);
  
  useEffect(() => {
    const fetchStats = async () => {
      const allStudents = await storage.getStudents();
      if (user.role === UserRole.STUDENT && user.studentIds?.[0]) {
        const me = allStudents.find(s => s.id === user.studentIds![0]);
        if (me) setMyStudents([me]);
      } else if (user.role === UserRole.PARENT && user.studentIds) {
        const kids = allStudents.filter(s => user.studentIds?.includes(s.id));
        setMyStudents(kids);
      }
    };
    fetchStats();
  }, [user]);

  return (
    <div className="space-y-6">
      <div className="bg-indigo-600 text-white p-10 rounded-3xl shadow-xl shadow-indigo-200">
        <h2 className="text-4xl font-bold">Hello, {user.name}!</h2>
        <p className="opacity-90 mt-2 text-indigo-100 font-medium">Welcome back to UCMAS Hoxton Park.</p>
        
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
          {myStudents.map(student => (
            <div key={student.id} className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20">
               <h3 className="text-xl font-bold mb-4">{student.name}</h3>
               <div className="flex gap-8">
                  <div>
                    <p className="text-indigo-200 text-xs font-bold uppercase tracking-wider mb-1">Total Score</p>
                    <p className="text-4xl font-bold">{student.totalScore}</p>
                  </div>
                  <div>
                    <p className="text-indigo-200 text-xs font-bold uppercase tracking-wider mb-1">Class Day</p>
                    <p className="text-4xl font-bold">{student.classDay}</p>
                  </div>
               </div>
            </div>
          ))}
        </div>
      </div>
      <Leaderboard />
    </div>
  );
};

export default App;