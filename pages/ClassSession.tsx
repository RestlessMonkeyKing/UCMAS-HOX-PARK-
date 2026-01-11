import React, { useState, useEffect } from 'react';
import { format, parseISO, getDay } from 'date-fns';
import { Save, Calendar as CalendarIcon, CheckCircle2, Circle, MoreHorizontal } from 'lucide-react';
import { Student, ClassDay, DailyScore, ClassSession, GlobalSettings, DEFAULT_SETTINGS } from '../types';
import * as storage from '../services/storage';

const ClassSessionView: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [sessionData, setSessionData] = useState<DailyScore[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [settings, setSettings] = useState<GlobalSettings>(DEFAULT_SETTINGS);
  const [isSaved, setIsSaved] = useState(false);
  const [classDay, setClassDay] = useState<ClassDay | null>(null);
  const [loading, setLoading] = useState(false);

  // Load Settings
  useEffect(() => {
    storage.getSettings().then(setSettings);
  }, []);

  // Determine Class Day from Date
  useEffect(() => {
    const dayIndex = getDay(parseISO(selectedDate));
    let day: ClassDay | null = null;
    if (dayIndex === 0) day = ClassDay.SUNDAY;
    if (dayIndex === 2) day = ClassDay.TUESDAY;
    setClassDay(day);
  }, [selectedDate]);

  // Load Data
  useEffect(() => {
    const loadData = async () => {
      if (!classDay) {
        setStudents([]);
        setSessionData([]);
        return;
      }

      setLoading(true);
      try {
        const savedSession = await storage.getSessionByDate(selectedDate);
        const dayStudents = await storage.getStudentsByDay(classDay);
        setStudents(dayStudents);

        if (savedSession) {
          setSessionData(savedSession.scores);
          setIsSaved(true);
        } else {
          // Initialize new session data
          const initialScores: DailyScore[] = dayStudents.map(s => ({
            studentId: s.id,
            arrival: false,
            homework: false,
            classwork: false,
            listeningCalc: false,
            numberActivity: false,
            numberActivityDesc: '',
            behaviour: false,
            score: 0
          }));
          setSessionData(initialScores);
          setIsSaved(false);
        }
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [selectedDate, classDay]);

  const calculateRowScore = (score: DailyScore): number => {
    let total = 0;
    if (score.arrival) total += settings.points.arrival;
    if (score.homework) total += settings.points.homework;
    if (score.classwork) total += settings.points.classwork;
    if (score.listeningCalc) total += settings.points.listeningCalc;
    if (score.numberActivity) total += settings.points.numberActivity;
    if (score.behaviour) total += settings.points.behaviour;
    return total;
  };

  const handleScoreChange = (index: number, field: keyof DailyScore, value: any) => {
    const newData = [...sessionData];
    newData[index] = { ...newData[index], [field]: value };
    newData[index].score = calculateRowScore(newData[index]);
    setSessionData(newData);
    setIsSaved(false);
  };

  const handleSave = async () => {
    if (!classDay) return;
    const session: ClassSession = {
      id: `${selectedDate}-${classDay}`,
      date: selectedDate,
      classDay: classDay,
      scores: sessionData,
      isSaved: true
    };
    await storage.saveSession(session);
    setIsSaved(true);
  };

  const toggleAll = (field: keyof DailyScore) => {
    const allActive = sessionData.every(d => !!d[field]);
    const newVal = !allActive;
    
    const newData = sessionData.map(d => {
      const updated = { ...d, [field]: newVal };
      updated.score = calculateRowScore(updated);
      return updated;
    });
    setSessionData(newData);
    setIsSaved(false);
  };

  if (!classDay) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center animate-in fade-in duration-500">
        <div className="bg-gray-100 p-6 rounded-3xl mb-6 shadow-inner">
          <CalendarIcon size={64} className="text-gray-400" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">No Class Scheduled</h2>
        <p className="text-gray-500 mt-3 max-w-md leading-relaxed">
          Classes are only held on <span className="font-semibold text-gray-900">Sundays</span> and <span className="font-semibold text-gray-900">Tuesdays</span>. 
          <br/>Select a valid date to view or start a session.
        </p>
        <div className="mt-8 relative">
           <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="peer px-6 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none font-medium text-gray-700"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-6 rounded-3xl shadow-[0_2px_20px_rgb(0,0,0,0.04)] border border-gray-100">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Class Session</h2>
          <div className="flex items-center gap-2 mt-2 text-gray-500 font-medium">
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${classDay === ClassDay.SUNDAY ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
              {classDay}
            </span>
            <span className="text-gray-300">•</span>
            <span>{format(parseISO(selectedDate), 'MMMM do, yyyy')}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all"
          />
          <button 
            onClick={handleSave}
            disabled={sessionData.length === 0}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm active:scale-95 ${
              isSaved 
                ? 'bg-green-500 text-white shadow-green-200' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200 hover:shadow-lg hover:-translate-y-0.5'
            }`}
          >
            {isSaved ? <CheckCircle2 size={18} /> : <Save size={18} />}
            {isSaved ? 'Saved' : 'Save Session'}
          </button>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-3xl shadow-[0_2px_20px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-20 text-center text-gray-400">Loading session data...</div>
        ) : students.length === 0 ? (
          <div className="p-20 text-center text-gray-500">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
               <MoreHorizontal size={32} className="text-gray-300" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">No Students Found</h3>
            <p className="mt-1">There are no students assigned to {classDay}.</p>
            <p className="text-sm mt-4 text-indigo-600 font-medium">Go to Accounts to add students.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-100 text-xs uppercase tracking-wider font-semibold text-gray-500">
                  <th className="px-6 py-5 w-48 sticky left-0 bg-gray-50/95 backdrop-blur z-10">Student Name</th>
                  <Th label="Arrival" points={settings.points.arrival} onClick={() => toggleAll('arrival')} />
                  <Th label="H.W" points={settings.points.homework} onClick={() => toggleAll('homework')} />
                  <Th label="C.W" points={settings.points.classwork} onClick={() => toggleAll('classwork')} />
                  <Th label="List." points={settings.points.listeningCalc} onClick={() => toggleAll('listeningCalc')} />
                  <th className="px-4 py-5 w-64">Number Activity ({settings.points.numberActivity})</th>
                  <Th label="Behav." points={settings.points.behaviour} onClick={() => toggleAll('behaviour')} />
                  <th className="px-6 py-5 text-right text-indigo-900">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {sessionData.map((data, idx) => {
                  const student = students.find(s => s.id === data.studentId);
                  if (!student) return null;
                  
                  return (
                    <tr key={data.studentId} className="hover:bg-indigo-50/40 transition-colors group">
                      <td className="px-6 py-4 font-semibold text-gray-900 sticky left-0 bg-white group-hover:bg-indigo-50/40 transition-colors">
                        {student.name}
                      </td>
                      <TdCheckbox 
                        checked={data.arrival} 
                        onChange={(val) => handleScoreChange(idx, 'arrival', val)} 
                      />
                      <TdCheckbox 
                        checked={data.homework} 
                        onChange={(val) => handleScoreChange(idx, 'homework', val)} 
                      />
                      <TdCheckbox 
                        checked={data.classwork} 
                        onChange={(val) => handleScoreChange(idx, 'classwork', val)} 
                      />
                      <TdCheckbox 
                        checked={data.listeningCalc} 
                        onChange={(val) => handleScoreChange(idx, 'listeningCalc', val)} 
                      />
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-2">
                             <input 
                              type="checkbox" 
                              checked={data.numberActivity} 
                              onChange={(e) => handleScoreChange(idx, 'numberActivity', e.target.checked)}
                              className="w-5 h-5 rounded-md border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                            />
                            <span className="text-sm text-gray-600">Completed</span>
                          </div>
                          <input 
                            type="text"
                            placeholder="Activity description..."
                            value={data.numberActivityDesc}
                            onChange={(e) => handleScoreChange(idx, 'numberActivityDesc', e.target.value)}
                            disabled={!data.numberActivity}
                            className={`w-full text-sm px-3 py-2 rounded-lg border focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all ${
                              data.numberActivity ? 'bg-white border-gray-200 text-gray-900' : 'bg-gray-50 border-transparent text-gray-400'
                            }`}
                          />
                        </div>
                      </td>
                      <TdCheckbox 
                        checked={data.behaviour} 
                        onChange={(val) => handleScoreChange(idx, 'behaviour', val)} 
                      />
                      <td className="px-6 py-4 text-right">
                        <span className={`inline-flex items-center justify-center min-w-[2.5rem] h-10 px-3 rounded-xl text-sm font-bold transition-all ${
                          data.score > 0 ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-gray-100 text-gray-400'
                        }`}>
                          {data.score}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Sub-components for cleaner table code ---

const Th: React.FC<{label: string, points: number, onClick: () => void}> = ({label, points, onClick}) => (
  <th 
    onClick={onClick}
    className="px-4 py-5 text-center cursor-pointer hover:bg-gray-100 hover:text-indigo-600 transition-colors group select-none"
  >
    <div className="flex flex-col items-center gap-1">
      <span>{label}</span>
      <span className="bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded text-[10px] group-hover:bg-indigo-100 group-hover:text-indigo-700 transition-colors">
        {points}pts
      </span>
    </div>
  </th>
);

const TdCheckbox: React.FC<{checked: boolean, onChange: (val: boolean) => void}> = ({checked, onChange}) => (
  <td className="px-4 py-4 text-center">
    <button 
      onClick={() => onChange(!checked)}
      className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 mx-auto ${
        checked 
          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200 scale-100' 
          : 'bg-gray-100 text-gray-300 hover:bg-gray-200 scale-95'
      }`}
    >
      {checked ? <CheckCircle2 size={18} /> : <Circle size={18} />}
    </button>
  </td>
);

export default ClassSessionView;
