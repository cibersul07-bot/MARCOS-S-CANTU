import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  ChevronRight, 
  ClipboardCheck, 
  LayoutDashboard, 
  Plus, 
  GraduationCap,
  Clock,
  Calendar,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  XCircle,
  BarChart3,
  User,
  Search,
  Check,
  Link as LinkIcon,
  Copy,
  FileText,
  Printer,
  X
} from 'lucide-react';
import { COURSES, STUDENTS } from './constants';
import { Course, Quiz, Question, QuizResult, Student, QuizType } from './types';
import { generateQuizQuestions } from './services/gemini';
import { cn } from './lib/utils';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

export default function App() {
  const [view, setView] = useState<'dashboard' | 'course' | 'quiz' | 'results' | 'answer-sheet'>('dashboard');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [quizType, setQuizType] = useState<QuizType>('DIAGNOSTICA');
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<QuizResult[]>([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [showScore, setShowScore] = useState(false);
  const [autosave, setAutosave] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Load results and settings from localStorage
  useEffect(() => {
    const savedResults = localStorage.getItem('edueval_results');
    if (savedResults) {
      setResults(JSON.parse(savedResults));
    }
    const savedAutosave = localStorage.getItem('edueval_autosave');
    if (savedAutosave !== null) {
      setAutosave(JSON.parse(savedAutosave));
    }

    // Handle URL parameters for direct student access
    const params = new URLSearchParams(window.location.search);
    const studentId = params.get('studentId');
    const courseId = params.get('courseId');
    const type = params.get('type') as QuizType;

    if (studentId && courseId) {
      const student = STUDENTS.find(s => s.id === studentId);
      const course = COURSES.find(c => c.id === courseId);
      
      if (student && course) {
        setSelectedCourse(course);
        setSelectedStudent(student);
        if (type) setQuizType(type);
        setView('course');
        
        if (params.get('start') === 'true') {
          handleStartQuiz(course, type || 'DIAGNOSTICA', student);
        }
      }
    }
  }, []);

  const getStudentLink = (student: Student, type: QuizType) => {
    const url = new URL(window.location.origin + window.location.pathname);
    url.searchParams.set('studentId', student.id);
    url.searchParams.set('courseId', student.courseId);
    url.searchParams.set('type', type);
    url.searchParams.set('start', 'true');
    return url.toString();
  };

  const copyStudentLink = (student: Student, type: QuizType) => {
    const url = getStudentLink(student, type);
    navigator.clipboard.writeText(url);
    setCopiedId(`${student.id}-${type}`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const saveResult = (result: QuizResult) => {
    if (!autosave) return;
    const newResults = [...results, result];
    setResults(newResults);
    localStorage.setItem('edueval_results', JSON.stringify(newResults));
  };

  const toggleAutosave = () => {
    const newValue = !autosave;
    setAutosave(newValue);
    localStorage.setItem('edueval_autosave', JSON.stringify(newValue));
  };

  const handleStartQuiz = async (course: Course, type: QuizType, student: Student) => {
    setIsGenerating(true);
    try {
      const questions = await generateQuizQuestions(course.name, type);
      const newQuiz: Quiz = {
        id: Math.random().toString(36).substr(2, 9),
        courseId: course.id,
        type: type,
        title: `Evaluación ${type}: ${course.name}`,
        questions
      };
      setActiveQuiz(newQuiz);
      setCurrentQuestionIndex(0);
      setAnswers([]);
      setShowScore(false);
      setView('quiz');
    } catch (error) {
      alert("Error al generar el examen. Por favor intenta de nuevo.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnswer = (optionIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = optionIndex;
    setAnswers(newAnswers);

    if (currentQuestionIndex < (activeQuiz?.questions.length || 0) - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // Quiz finished
      const score = newAnswers.reduce((acc, curr, idx) => {
        return curr === activeQuiz?.questions[idx].correctAnswer ? acc + 1 : acc;
      }, 0);

      const result: QuizResult = {
        id: Math.random().toString(36).substr(2, 9),
        quizId: activeQuiz!.id,
        studentId: selectedStudent!.id,
        studentName: selectedStudent!.name,
        type: activeQuiz!.type,
        score,
        totalQuestions: activeQuiz!.questions.length,
        date: new Date().toLocaleDateString()
      };

      saveResult(result);
      setShowScore(true);
    }
  };

  const filteredStudents = STUDENTS.filter(s => 
    (selectedCourse ? s.courseId === selectedCourse.id : true) &&
    (s.name.toLowerCase().includes(studentSearch.toLowerCase()) || s.controlNumber.includes(studentSearch))
  );

  const renderDashboard = () => (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Panel de Control</h1>
          <p className="text-slate-500">Bienvenido al sistema de evaluación EduEval AI.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 shadow-sm mr-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Autoguardado</span>
            <button 
              onClick={toggleAutosave}
              className={cn(
                "w-10 h-5 rounded-full relative transition-all duration-200",
                autosave ? "bg-indigo-600" : "bg-slate-200"
              )}
            >
              <div className={cn(
                "absolute top-1 w-3 h-3 rounded-full bg-white transition-all duration-200",
                autosave ? "left-6" : "left-1"
              )} />
            </button>
          </div>
          <button 
            onClick={() => setView('results')}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
          >
            <BarChart3 size={18} />
            Ver Reportes
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {COURSES.map((course) => (
          <motion.div
            key={course.id}
            whileHover={{ y: -4 }}
            className="group bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all cursor-pointer"
            onClick={() => {
              setSelectedCourse(course);
              setSelectedStudent(null);
              setStudentSearch('');
              setView('course');
            }}
          >
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center text-white mb-4 shadow-lg", course.color)}>
              <BookOpen size={24} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">
              {course.name}
            </h3>
            <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
              <Calendar size={14} />
              <span>{course.period}</span>
            </div>
            <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                <Clock size={12} />
                {course.schedule}
              </span>
              <ChevronRight size={18} className="text-slate-300 group-hover:text-indigo-500 transform group-hover:translate-x-1 transition-all" />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  const renderCourseView = () => (
    <div className="space-y-8">
      <button 
        onClick={() => setView('dashboard')}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft size={18} />
        Volver al panel
      </button>

      {selectedCourse && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
              <div className={cn("h-24 w-full", selectedCourse.color)} />
              <div className="p-6 -mt-8">
                <div className="bg-white p-1.5 rounded-xl inline-block shadow-md mb-4">
                  <div className={cn("w-12 h-12 rounded-lg flex items-center justify-center text-white", selectedCourse.color)}>
                    <GraduationCap size={24} />
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-slate-900">{selectedCourse.name}</h2>
                <div className="flex flex-wrap gap-4 mt-2 text-slate-500 text-sm">
                  <div className="flex items-center gap-1.5">
                    <Calendar size={16} />
                    <span>{selectedCourse.period}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock size={16} />
                    <span>{selectedCourse.schedule}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">Seleccionar Alumno</h3>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input 
                    type="text" 
                    placeholder="Buscar por nombre o control..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  />
                </div>
              </div>
              <div className="max-h-[400px] overflow-y-auto">
                <div className="divide-y divide-slate-100">
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map((student) => {
                      const studentResults = results.filter(r => r.studentId === student.id);
                      const diag = studentResults.find(r => r.type === 'DIAGNOSTICA');
                      const inter = studentResults.find(r => r.type === 'INTERMEDIA');
                      const final = studentResults.find(r => r.type === 'FINAL');
                      
                      const scores = studentResults.map(r => (r.score / r.totalQuestions) * 100);
                      const average = scores.length > 0 
                        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) 
                        : null;

                      return (
                        <div
                          key={student.id}
                          className={cn(
                            "w-full flex flex-col md:flex-row md:items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors text-left gap-4",
                            selectedStudent?.id === student.id ? "bg-indigo-50/50" : ""
                          )}
                        >
                          <button
                            onClick={() => setSelectedStudent(student)}
                            className="flex items-center gap-4 flex-1"
                          >
                            <div className={cn(
                              "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0",
                              selectedStudent?.id === student.id ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"
                            )}>
                              {student.name.charAt(0)}
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 truncate">{student.name}</div>
                              <div className="text-xs text-slate-500">No. Control: {student.controlNumber}</div>
                            </div>
                          </button>

                          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
                            <div className="flex flex-col items-center min-w-[60px]">
                              <span className="text-[10px] font-bold text-slate-400 uppercase">Diag</span>
                              <div className={cn(
                                "text-xs font-bold px-2 py-1 rounded-md",
                                diag ? "bg-indigo-50 text-indigo-700" : "bg-slate-100 text-slate-400"
                              )}>
                                {diag ? `${Math.round((diag.score/diag.totalQuestions)*100)}%` : '-'}
                              </div>
                            </div>
                            <div className="flex flex-col items-center min-w-[60px]">
                              <span className="text-[10px] font-bold text-slate-400 uppercase">Inter</span>
                              <div className={cn(
                                "text-xs font-bold px-2 py-1 rounded-md",
                                inter ? "bg-indigo-50 text-indigo-700" : "bg-slate-100 text-slate-400"
                              )}>
                                {inter ? `${Math.round((inter.score/inter.totalQuestions)*100)}%` : '-'}
                              </div>
                            </div>
                            <div className="flex flex-col items-center min-w-[60px]">
                              <span className="text-[10px] font-bold text-slate-400 uppercase">Final</span>
                              <div className={cn(
                                "text-xs font-bold px-2 py-1 rounded-md",
                                final ? "bg-indigo-50 text-indigo-700" : "bg-slate-100 text-slate-400"
                              )}>
                                {final ? `${Math.round((final.score/final.totalQuestions)*100)}%` : '-'}
                              </div>
                            </div>
                            <div className="w-px h-8 bg-slate-100 mx-1" />
                            <div className="flex flex-col items-center min-w-[60px]">
                              <span className="text-[10px] font-bold text-indigo-400 uppercase">Prom</span>
                              <div className={cn(
                                "text-sm font-black px-2 py-1 rounded-md",
                                average !== null ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-400"
                              )}>
                                {average !== null ? `${average}%` : '-'}
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-1 ml-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedStudent(student);
                                  setView('answer-sheet');
                                }}
                                className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:border-indigo-200 hover:text-indigo-600 transition-all"
                                title="Ver Hoja de Respuestas"
                              >
                                <FileText size={14} />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  copyStudentLink(student, quizType);
                                }}
                                className={cn(
                                  "p-2 rounded-lg border transition-all flex items-center gap-1.5 text-xs font-bold",
                                  copiedId === `${student.id}-${quizType}`
                                    ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                                    : "bg-white border-slate-200 text-slate-500 hover:border-indigo-200 hover:text-indigo-600"
                                )}
                                title="Copiar enlace directo"
                              >
                                {copiedId === `${student.id}-${quizType}` ? (
                                  <Check size={14} />
                                ) : (
                                  <LinkIcon size={14} />
                                )}
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  alert(`Enlace para ${student.name}:\n\n${getStudentLink(student, quizType)}`);
                                }}
                                className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:border-indigo-200 hover:text-indigo-600 transition-all"
                                title="Ver enlace completo"
                              >
                                <Search size={14} />
                              </button>
                            </div>
                          </div>

                          {selectedStudent?.id === student.id && (
                            <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-white shrink-0 hidden md:flex">
                              <Check size={14} />
                            </div>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="px-6 py-12 text-center text-slate-400">
                      No se encontraron alumnos para este curso.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Tipo de Evaluación</h3>
              <div className="grid grid-cols-1 gap-3">
                {(['DIAGNOSTICA', 'INTERMEDIA', 'FINAL'] as QuizType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => setQuizType(type)}
                    className={cn(
                      "flex items-center justify-between p-4 rounded-2xl border transition-all text-left",
                      quizType === type 
                        ? "bg-indigo-50 border-indigo-200 ring-1 ring-indigo-200" 
                        : "bg-white border-slate-200 hover:border-slate-300"
                    )}
                  >
                    <div>
                      <div className={cn(
                        "text-sm font-bold mb-0.5",
                        quizType === type ? "text-indigo-600" : "text-slate-900"
                      )}>
                        {type}
                      </div>
                      <div className="text-xs text-slate-500">
                        {type === 'DIAGNOSTICA' ? 'Nivel inicial' : type === 'INTERMEDIA' ? 'Progreso' : 'Nivel avanzado'}
                      </div>
                    </div>
                    {quizType === type && (
                      <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center text-white">
                        <Check size={12} />
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100">
                <button 
                  onClick={() => selectedStudent && handleStartQuiz(selectedCourse, quizType, selectedStudent)}
                  disabled={isGenerating || !selectedStudent}
                  className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-100"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="animate-spin" size={20} />
                      Generando...
                    </>
                  ) : (
                    <>
                      <ClipboardCheck size={20} />
                      Iniciar Evaluación
                    </>
                  )}
                </button>
                {!selectedStudent && (
                  <p className="text-center text-xs text-rose-500 mt-3 font-medium">
                    * Selecciona un alumno para continuar
                  </p>
                )}
              </div>
            </div>

            {selectedStudent && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900 rounded-3xl p-6 text-white shadow-xl"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                    <User size={20} className="text-indigo-400" />
                  </div>
                  <div>
                    <div className="text-xs text-indigo-300 font-bold uppercase tracking-wider">Alumno Seleccionado</div>
                    <div className="font-bold truncate max-w-[180px]">{selectedStudent.name}</div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">No. Control</span>
                    <span className="font-mono text-indigo-300">{selectedStudent.controlNumber}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">Evaluación</span>
                    <span className="font-bold">{quizType}</span>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">Enlace Directo</div>
                    <div className="bg-white/5 p-3 rounded-xl border border-white/10 break-all text-[10px] font-mono text-indigo-200 select-all">
                      {getStudentLink(selectedStudent, quizType)}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden mt-8">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Listado de Enlaces: {quizType}</h3>
              <p className="text-xs text-slate-500">Copia y envía estos enlaces a tus alumnos para que inicien su evaluación directamente.</p>
            </div>
            <button 
              onClick={() => {
                const allLinks = filteredStudents.map(s => `${s.name}: ${getStudentLink(s, quizType)}`).join('\n');
                navigator.clipboard.writeText(allLinks);
                alert('Todos los enlaces han sido copiados al portapapeles.');
              }}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all shadow-md"
            >
              <Copy size={14} />
              Copiar Todo
            </button>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredStudents.map((student) => (
                <div key={student.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm truncate pr-2">{student.name}</span>
                    <button 
                      onClick={() => copyStudentLink(student, quizType)}
                      className="text-indigo-600 hover:text-indigo-800 shrink-0"
                    >
                      <Copy size={14} />
                    </button>
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 break-all bg-white p-2 rounded-lg border border-slate-200 select-all">
                    {getStudentLink(student, quizType)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </>
    )}
  </div>
);

  const renderQuizView = () => {
    if (!activeQuiz) return null;
    
    const currentQuestion = activeQuiz.questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / activeQuiz.questions.length) * 100;

    if (showScore) {
      const lastResult = results[results.length - 1];
      const percentage = (lastResult.score / lastResult.totalQuestions) * 100;
      
      return (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl mx-auto text-center space-y-8 py-12"
        >
          <div className="relative inline-block">
            <div className={cn(
              "w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-6",
              percentage >= 70 ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"
            )}>
              {percentage >= 70 ? <CheckCircle2 size={64} /> : <XCircle size={64} />}
            </div>
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: 'spring' }}
              className="absolute -top-2 -right-2 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg"
            >
              {percentage}%
            </motion.div>
          </div>

          <div>
            <h2 className="text-4xl font-bold text-slate-900 mb-2">¡Evaluación Completada!</h2>
            <p className="text-xl text-slate-600">{selectedStudent?.name}, has obtenido una calificación de:</p>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm inline-block min-w-[300px]">
            <div className="text-6xl font-black text-slate-900 mb-2">
              {lastResult.score} <span className="text-slate-300">/</span> {lastResult.totalQuestions}
            </div>
            <div className="text-slate-500 font-medium">Respuestas Correctas ({lastResult.type})</div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              onClick={() => {
                setView('dashboard');
                setSelectedStudent(null);
              }}
              className="px-8 py-3 bg-slate-900 text-white rounded-xl font-semibold hover:bg-slate-800 transition-all"
            >
              Finalizar y Salir
            </button>
            <button 
              onClick={() => setView('results')}
              className="px-8 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-semibold hover:bg-slate-50 transition-all"
            >
              Ver Estadísticas
            </button>
          </div>
        </motion.div>
      );
    }

    return (
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-indigo-600 uppercase tracking-widest mb-1">
              Pregunta {currentQuestionIndex + 1} de {activeQuiz.questions.length}
            </h2>
            <h1 className="text-2xl font-bold text-slate-900">{activeQuiz.title}</h1>
          </div>
          <div className="text-right">
            <div className="text-xs font-medium text-slate-400 mb-1">PROGRESO</div>
            <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-indigo-600"
              />
            </div>
          </div>
        </div>

        <motion.div 
          key={currentQuestionIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm"
        >
          <p className="text-xl text-slate-800 font-medium mb-8 leading-relaxed">
            {currentQuestion.text}
          </p>

          <div className="grid grid-cols-1 gap-4">
            {currentQuestion.options.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleAnswer(idx)}
                className="group flex items-center p-5 text-left bg-slate-50 border border-slate-200 rounded-2xl hover:bg-indigo-50 hover:border-indigo-200 transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-all mr-4 font-bold">
                  {String.fromCharCode(65 + idx)}
                </div>
                <span className="text-slate-700 font-medium group-hover:text-indigo-900">{option}</span>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    );
  };

  const renderResultsView = () => {
    const courseStats = COURSES.map(course => {
      const courseResults = results.filter(r => r.quizId.includes(course.id) || results.some(res => res.quizId === r.quizId && COURSES.find(c => c.id === course.id)?.name.includes(course.name)));
      return {
        name: course.name.split(' ')[0],
        count: results.filter(r => r.quizId.startsWith(course.id)).length,
        avg: results.filter(r => r.quizId.startsWith(course.id)).reduce((acc, curr) => acc + (curr.score/curr.totalQuestions)*100, 0) / (results.filter(r => r.quizId.startsWith(course.id)).length || 1)
      };
    });

    return (
      <div className="space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <button 
              onClick={() => setView('dashboard')}
              className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors mb-2"
            >
              <ArrowLeft size={18} />
              Volver al panel
            </button>
            <h1 className="text-3xl font-bold text-slate-900">Reportes de Evaluación</h1>
          </div>
          <button 
            onClick={() => {
              if(confirm('¿Estás seguro de borrar todos los resultados?')) {
                setResults([]);
                localStorage.removeItem('edueval_results');
              }
            }}
            className="text-rose-500 text-sm font-medium hover:underline"
          >
            Limpiar Historial
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-6">Promedio por Curso (%)</h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={courseStats}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                    <Tooltip 
                      cursor={{fill: '#f8fafc'}}
                      contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                    />
                    <Bar dataKey="avg" radius={[4, 4, 0, 0]}>
                      {courseStats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COURSES[index % COURSES.length].color.replace('bg-', '').replace('-500', '') === 'emerald' ? '#10b981' : COURSES[index % COURSES.length].color.replace('bg-', '').replace('-500', '') === 'blue' ? '#3b82f6' : COURSES[index % COURSES.length].color.replace('bg-', '').replace('-500', '') === 'purple' ? '#a855f7' : COURSES[index % COURSES.length].color.replace('bg-', '').replace('-500', '') === 'orange' ? '#f97316' : '#f43f5e'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100">
                <h3 className="text-lg font-bold text-slate-900">Historial Reciente</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Alumno</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Tipo</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Calificación</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Fecha</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {results.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-slate-400">No hay resultados registrados aún.</td>
                      </tr>
                    ) : (
                      [...results].reverse().map((result) => {
                        const percentage = (result.score / result.totalQuestions) * 100;
                        return (
                          <tr key={result.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4">
                              <div className="font-semibold text-slate-900">{result.studentName}</div>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md">
                                {result.type}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-slate-700 font-medium">{result.score} / {result.totalQuestions}</div>
                            </td>
                            <td className="px-6 py-4 text-slate-500 text-sm">{result.date}</td>
                            <td className="px-6 py-4">
                              <span className={cn(
                                "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                                percentage >= 70 ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                              )}>
                                {percentage >= 70 ? 'Aprobado' : 'Reprobado'}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-indigo-600 rounded-3xl p-6 text-white shadow-lg shadow-indigo-200">
              <h4 className="text-indigo-100 font-medium mb-1">Total Evaluaciones</h4>
              <div className="text-4xl font-black mb-4">{results.length}</div>
              <div className="h-1 w-full bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-white w-2/3" />
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
              <h4 className="text-slate-900 font-bold mb-4">Resumen de Desempeño</h4>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-sm">Tasa de Aprobación</span>
                  <span className="text-slate-900 font-bold">
                    {results.length > 0 
                      ? Math.round((results.filter(r => (r.score/r.totalQuestions)*100 >= 70).length / results.length) * 100) 
                      : 0}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-sm">Puntaje Promedio</span>
                  <span className="text-slate-900 font-bold">
                    {results.length > 0 
                      ? Math.round(results.reduce((acc, curr) => acc + (curr.score/curr.totalQuestions)*100, 0) / results.length) 
                      : 0}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderAnswerSheet = () => {
    if (!selectedStudent || !selectedCourse) return null;

    const studentResults = results.filter(r => r.studentId === selectedStudent.id);
    const diag = studentResults.find(r => r.type === 'DIAGNOSTICA');
    const inter = studentResults.find(r => r.type === 'INTERMEDIA');
    const final = studentResults.find(r => r.type === 'FINAL');

    const bubbleRow = (num: number, selected?: number) => (
      <div key={num} className="flex items-center gap-1 text-[9px] leading-tight">
        <span className="w-3 text-right font-bold">{num}</span>
        {['a', 'b', 'c', 'd'].map((letter, idx) => (
          <div 
            key={letter} 
            className={cn(
              "w-3.5 h-3.5 rounded-full border border-black flex items-center justify-center font-bold",
              selected === idx ? "bg-black text-white" : "bg-white text-black"
            )}
          >
            {letter}
          </div>
        ))}
      </div>
    );

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center no-print">
          <button 
            onClick={() => setView('course')}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft size={18} />
            Volver al curso
          </button>
          <button 
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl font-bold hover:bg-black transition-all shadow-lg"
          >
            <Printer size={18} />
            Imprimir Hoja
          </button>
        </div>

        <div className="bg-white p-8 border border-slate-200 shadow-sm max-w-[1000px] mx-auto text-black font-sans print:border-0 print:shadow-none print:p-0">
          <style dangerouslySetInnerHTML={{ __html: `
            @media print {
              .no-print { display: none !important; }
              body { background: white !important; }
              main { padding: 0 !important; }
              .md\\:pl-20 { padding-left: 0 !important; }
              nav { display: none !important; }
            }
          `}} />
          
          {/* Header */}
          <div className="flex justify-between items-start mb-4 border-b-2 border-black pb-4">
            <div className="flex gap-4 items-center">
              <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/Logotipo_de_la_Secretar%C3%ADa_de_Educaci%C3%B3n_P%C3%BAblica.svg/1200px-Logotipo_de_la_Secretar%C3%ADa_de_Educaci%C3%B3n_P%C3%BAblica.svg.png" alt="SEP" className="h-12 object-contain" referrerPolicy="no-referrer" />
              <div className="text-[10px] font-bold leading-tight">
                EDUCACIÓN<br/>
                <span className="text-[8px] font-normal">SECRETARÍA DE EDUCACIÓN PÚBLICA</span>
              </div>
            </div>
            <div className="text-center">
              <h1 className="text-sm font-bold uppercase">Centro de Capacitación para el Trabajo Industrial No. 125</h1>
              <h2 className="text-xs font-bold mt-1">Hoja de Respuestas</h2>
            </div>
            <div className="text-right text-[10px]">
              <div className="font-bold">R 8.5.1.3.b Rev. 1</div>
            </div>
          </div>

          {/* Student Info Table */}
          <table className="w-full border-collapse border border-black text-[10px] mb-6">
            <tbody>
              <tr>
                <td className="border border-black p-1 font-bold w-1/4 bg-slate-50">Nombre del alumno:</td>
                <td colSpan={3} className="border border-black p-1 uppercase">{selectedStudent.name}</td>
              </tr>
              <tr>
                <td className="border border-black p-1 font-bold bg-slate-50">Especialidad:</td>
                <td className="border border-black p-1 uppercase">INFORMATICA</td>
                <td className="border border-black p-1 font-bold bg-slate-50 w-1/6">Grupo:</td>
                <td className="border border-black p-1 uppercase">E1</td>
              </tr>
              <tr>
                <td className="border border-black p-1 font-bold bg-slate-50">Nombre del curso:</td>
                <td className="border border-black p-1 uppercase">{selectedCourse.name}</td>
                <td className="border border-black p-1 font-bold bg-slate-50">Fecha de Inicio:</td>
                <td className="border border-black p-1">{selectedCourse.period.split(' - ')[0]}</td>
              </tr>
              <tr>
                <td className="border border-black p-1 font-bold bg-slate-50">Fecha de Término:</td>
                <td className="border border-black p-1">{selectedCourse.period.split(' - ')[1]}</td>
                <td className="border border-black p-1 font-bold bg-slate-50">Instructor:</td>
                <td className="border border-black p-1">ING. DOCENTE</td>
              </tr>
            </tbody>
          </table>

          <div className="grid grid-cols-3 gap-4 mb-6">
            {/* Eval Diagnostica */}
            <div className="border border-black p-2">
              <h3 className="text-[10px] font-bold text-center border-b border-black mb-2 pb-1">Eval. Diagnostica</h3>
              <div className="grid grid-cols-1 gap-1">
                {Array.from({ length: 20 }).map((_, i) => bubbleRow(i + 1))}
              </div>
            </div>

            {/* Evaluacion Continua */}
            <div className="border border-black p-2 col-span-1">
              <h3 className="text-[10px] font-bold text-center border-b border-black mb-2 pb-1">Evaluacion Continua</h3>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                {Array.from({ length: 40 }).map((_, i) => bubbleRow(i + 1))}
              </div>
            </div>

            {/* Examen Final */}
            <div className="border border-black p-2">
              <h3 className="text-[10px] font-bold text-center border-b border-black mb-2 pb-1">Examen Final</h3>
              <div className="grid grid-cols-1 gap-1">
                {Array.from({ length: 20 }).map((_, i) => bubbleRow(i + 1))}
              </div>
            </div>
          </div>

          {/* Results Summary Table */}
          <div className="grid grid-cols-2 gap-8">
            <div>
              <table className="w-full border-collapse border border-black text-[9px]">
                <thead>
                  <tr className="bg-slate-50 font-bold">
                    <td className="border border-black p-1">Resultados de la evaluación</td>
                    <td className="border border-black p-1">Fecha de Aplicación</td>
                    <td className="border border-black p-1">Calificación</td>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-black p-1">Evaluación diagnostica</td>
                    <td className="border border-black p-1 text-center">{diag?.date || ''}</td>
                    <td className="border border-black p-1 text-center font-bold">{diag ? Math.round((diag.score/diag.totalQuestions)*100) : ''}</td>
                  </tr>
                  <tr>
                    <td className="border border-black p-1">Prueba objetiva 1 (Intermedia)</td>
                    <td className="border border-black p-1 text-center">{inter?.date || ''}</td>
                    <td className="border border-black p-1 text-center font-bold">{inter ? Math.round((inter.score/inter.totalQuestions)*100) : ''}</td>
                  </tr>
                  <tr>
                    <td className="border border-black p-1">Examen final</td>
                    <td className="border border-black p-1 text-center">{final?.date || ''}</td>
                    <td className="border border-black p-1 text-center font-bold">{final ? Math.round((final.score/final.totalQuestions)*100) : ''}</td>
                  </tr>
                  <tr className="bg-slate-50 font-bold">
                    <td colSpan={2} className="border border-black p-1 text-right">PROMEDIO</td>
                    <td className="border border-black p-1 text-center">
                      {studentResults.length > 0 
                        ? Math.round(studentResults.reduce((acc, r) => acc + (r.score/r.totalQuestions)*100, 0) / studentResults.length)
                        : ''}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Practical Evaluation Table */}
            <div>
              <table className="w-full border-collapse border border-black text-[9px]">
                <thead>
                  <tr className="bg-slate-50 font-bold">
                    <td className="border border-black p-1 w-12">Practica No.</td>
                    <td className="border border-black p-1">Nombre de la practica</td>
                    <td className="border border-black p-1 w-16">Calificación</td>
                  </tr>
                </thead>
                <tbody>
                  {[1, 2, 3, 4, 5].map(num => (
                    <tr key={num}>
                      <td className="border border-black p-1 text-center">{num}</td>
                      <td className="border border-black p-1 h-5"></td>
                      <td className="border border-black p-1 text-center"></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Signatures */}
          <div className="mt-12 grid grid-cols-2 gap-20">
            <div className="text-center">
              <div className="border-t border-black pt-2 text-[10px] font-bold">Nombre y Firma del Alumno</div>
            </div>
            <div className="text-center">
              <div className="border-t border-black pt-2 text-[10px] font-bold">Nombre y Firma del Instructor</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900">
      {/* Sidebar / Navigation */}
      <nav className="fixed left-0 top-0 bottom-0 w-20 bg-white border-r border-slate-200 flex flex-col items-center py-8 gap-8 z-50 hidden md:flex">
        <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
          <GraduationCap size={28} />
        </div>
        
        <div className="flex flex-col gap-4">
          <button 
            onClick={() => setView('dashboard')}
            className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center transition-all",
              view === 'dashboard' ? "bg-indigo-50 text-indigo-600" : "text-slate-400 hover:bg-slate-50 hover:text-slate-600"
            )}
          >
            <LayoutDashboard size={24} />
          </button>
          <button 
            onClick={() => setView('results')}
            className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center transition-all",
              view === 'results' ? "bg-indigo-50 text-indigo-600" : "text-slate-400 hover:bg-slate-50 hover:text-slate-600"
            )}
          >
            <BarChart3 size={24} />
          </button>
        </div>
        
        <div className="mt-auto">
          <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
            <User size={20} />
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="md:pl-20 min-h-screen">
        <div className="max-w-7xl mx-auto px-6 py-8 md:px-12 md:py-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={view + (selectedCourse?.id || '')}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {view === 'dashboard' && renderDashboard()}
              {view === 'course' && renderCourseView()}
              {view === 'quiz' && renderQuizView()}
              {view === 'results' && renderResultsView()}
              {view === 'answer-sheet' && renderAnswerSheet()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
