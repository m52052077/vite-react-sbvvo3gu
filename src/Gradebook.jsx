import React, { useState, useRef, useEffect } from 'react';
import { 
  BookOpen, Settings, LogOut, Calculator, AlertCircle, 
  FileText, Plus, Trash2, ArrowUp, ArrowDown, Edit2, Download, Zap, UserPlus,
  ArrowLeft, ArrowRight, Database, Upload, Lock, Key, Trophy, Medal, TrendingUp, Globe, Sparkles,
  Cloud, Loader2, CheckCircle2, AlertTriangle
} from 'lucide-react';

// --- Firebase 雲端資料庫整合 ---
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, signInWithCustomToken, signInAnonymously, onAuthStateChanged } from "firebase/auth";
import { getFirestore, doc, setDoc, onSnapshot } from "firebase/firestore";

// 請在未來將這裡替換成你真實的 Firebase 金鑰
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

// --- 初始化資料設定 ---
const INITIAL_CLASSES = ['601班', '602班', '603班'];

const EXPORT_FIELDS = [
  { key: 'midtermExam', label: '期中考' },
  { key: 'midQuiz', label: '期中平時小考' },
  { key: 'midAssign', label: '期中作業' },
  { key: 'midAttitude', label: '期中學習態度' },
  { key: 'midtermTotal', label: '期中總成績' },
  { key: 'finalExam', label: '期末考' },
  { key: 'finQuiz', label: '期末平時小考' },
  { key: 'finAssign', label: '期末作業' },
  { key: 'finAttitude', label: '學習態度' },
  { key: 'semesterTotal', label: '學期總成績' },
];

const INITIAL_SUBJECTS = [
  { 
    id: 'sub_chinese', name: '國語', isExternal: false,
    weights: { 
      midterm: { exam: 40, quiz: 20, assign: 20, attitude: 20 },
      semester: { midExam: 20, finExam: 20, midQuiz: 15, finQuiz: 15, midAssign: 10, finAssign: 10, attitude: 10 }
    },
    exams: [ { colId: 'c_mid', name: '期中考', subType: 'midterm' }, { colId: 'c_fin', name: '期末考', subType: 'final' } ],
    assignments: []
  },
  { 
    id: 'sub_math', name: '數學', isExternal: false,
    weights: { 
      midterm: { exam: 50, quiz: 20, assign: 20, attitude: 10 },
      semester: { midExam: 20, finExam: 20, midQuiz: 15, finQuiz: 15, midAssign: 10, finAssign: 10, attitude: 10 }
    },
    exams: [ { colId: 'm_mid', name: '期中考', subType: 'midterm' }, { colId: 'm_fin', name: '期末考', subType: 'final' } ],
    assignments: []
  },
  { 
    id: 'sub_social', name: '社會', isExternal: false,
    weights: { 
      midterm: { exam: 40, quiz: 20, assign: 30, attitude: 10 },
      semester: { midExam: 20, finExam: 20, midQuiz: 15, finQuiz: 15, midAssign: 10, finAssign: 10, attitude: 10 }
    },
    exams: [ { colId: 's_mid', name: '期中考', subType: 'midterm' }, { colId: 's_fin', name: '期末考', subType: 'final' } ],
    assignments: []
  },
  { id: 'sub_english', name: '英語', isExternal: true },
  { id: 'sub_science', name: '自然', isExternal: true }
];

const INITIAL_STUDENTS = [
  { id: 1, name: '楊傑翔', grades: { '五年級上學期': { 'sub_chinese': { 'c_mid': 75, 'c_fin': 86 }, 'sub_math': { 'm_mid': 58, 'm_fin': 78 }, 'sub_english': { midtermExam: 88, finalExam: 92 }, 'sub_science': { midtermExam: 85, finalExam: 90 } }, '五年級下學期': {}, '六年級上學期': {}, '六年級下學期': {} } },
  { id: 2, name: '黃嘉騰', grades: { '五年級上學期': { 'sub_chinese': { 'c_mid': 90, 'c_fin': 95 }, 'sub_math': { 'm_mid': 65, 'm_fin': 82 }, 'sub_english': { midtermExam: 95, finalExam: 98 }, 'sub_science': { midtermExam: 92, finalExam: 96 } }, '五年級下學期': {}, '六年級上學期': {}, '六年級下學期': {} } },
  { id: 3, name: '蔣晟煜', grades: { '五年級上學期': { 'sub_chinese': { 'c_mid': 75, 'c_fin': 94 }, 'sub_math': { 'm_mid': 70, 'm_fin': 71 }, 'sub_english': { midtermExam: 82, finalExam: 88 }, 'sub_science': { midtermExam: 78, finalExam: 85 } }, '五年級下學期': {}, '六年級上學期': {}, '六年級下學期': {} } },
  { id: 4, name: '何宇恩', grades: { '五年級上學期': { 'sub_chinese': { 'c_mid': 79, 'c_fin': 93 }, 'sub_math': { 'm_mid': 67, 'm_fin': 76 }, 'sub_english': { midtermExam: 80, finalExam: 85 }, 'sub_science': { midtermExam: 75, finalExam: 80 } }, '五年級下學期': {}, '六年級上學期': {}, '六年級下學期': {} } },
  { id: 5, name: '林承叡', grades: { '五年級上學期': { 'sub_chinese': { 'c_mid': 81, 'c_fin': 95 }, 'sub_math': { 'm_mid': 90, 'm_fin': 89 }, 'sub_english': { midtermExam: 96, finalExam: 98 }, 'sub_science': { midtermExam: 94, finalExam: 96 } }, '五年級下學期': {}, '六年級上學期': {}, '六年級下學期': {} } }
];

const Neptune = ({ className }) => (
  <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <radialGradient id="neptuneGrad" cx="30%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#7DD3FC" />
        <stop offset="40%" stopColor="#0284C7" />
        <stop offset="100%" stopColor="#1E3A8A" />
      </radialGradient>
      <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.8" />
        <stop offset="50%" stopColor="#7DD3FC" stopOpacity="0.1" />
        <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0.8" />
      </linearGradient>
    </defs>
    <g transform="rotate(-20 100 100)">
      <path d="M 10 100 A 90 25 0 0 1 190 100" fill="none" stroke="url(#ringGrad)" strokeWidth="4" opacity="0.5" />
      <circle cx="100" cy="100" r="55" fill="url(#neptuneGrad)" />
      <path d="M 48 85 Q 100 110 148 80" fill="none" stroke="#BAE6FD" strokeWidth="6" opacity="0.3" strokeLinecap="round" />
      <path d="M 58 120 Q 100 135 138 115" fill="none" stroke="#BAE6FD" strokeWidth="4" opacity="0.2" strokeLinecap="round" />
      <ellipse cx="120" cy="95" rx="12" ry="6" fill="#1E3A8A" opacity="0.5" transform="rotate(-10 120 95)" />
      <path d="M 190 100 A 90 25 0 0 1 10 100" fill="none" stroke="url(#ringGrad)" strokeWidth="5" opacity="0.9" />
      <path d="M 180 100 A 80 20 0 0 1 20 100" fill="none" stroke="#F0F9FF" strokeWidth="1.5" opacity="0.6" />
    </g>
  </svg>
);

export default function App() {
  const [authState, setAuthState] = useState({ isLoggedIn: false, role: '', classId: '601班', semester: '五年級上學期' });
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isEditingClasses, setIsEditingClasses] = useState(false);
  
  const [credentials, setCredentials] = useState({ admin: '0926', user: '0000' });
  const [classesList, setClassesList] = useState(INITIAL_CLASSES);
  const [subjects, setSubjects] = useState(INITIAL_SUBJECTS);
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  
  const [activeTab, setActiveTab] = useState(INITIAL_SUBJECTS[0].id); 
  const [activeSubTab, setActiveSubTab] = useState('exams'); 
  const [rankingPeriodId, setRankingPeriodId] = useState('51_mid');
  const [dialog, setDialog] = useState({ isOpen: false, title: '', value: '', type: 'text', meta: {}, onConfirm: null });

  const [exportSelections, setExportSelections] = useState({ baseSubjects: INITIAL_SUBJECTS.map(s => s.id) });
  const [exportOptions, setExportOptions] = useState({
    midtermExam: true, midQuiz: true, midAssign: true, midAttitude: true, midtermTotal: true,
    finalExam: true, finQuiz: false, finAssign: false, finAttitude: false, semesterTotal: true,
    showMissingRecords: true 
  });
  const [extraSubjects, setExtraSubjects] = useState([]); 
  const [extraGrades, setExtraGrades] = useState({});
  const [distributionTarget, setDistributionTarget] = useState('none'); 

  const [preview, setPreview] = useState({ isOpen: false, studentId: 'all' });
  const fileInputRef = useRef(null);

  // 雲端同步狀態
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [isCloudLoaded, setIsCloudLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // --- Firebase Auth & 讀取資料 ---
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error("Auth error:", err);
      }
    };
    initAuth();

    const unsubscribeAuth = onAuthStateChanged(auth, user => {
      setFirebaseUser(user);
    });
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!firebaseUser) return;
    const docRef = doc(db, 'artifacts', appId, 'users', firebaseUser.uid, 'appData', 'state');
    
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.classesList) setClassesList(data.classesList);
        if (data.subjects) setSubjects(data.subjects);
        if (data.students) setStudents(data.students);
        if (data.credentials) setCredentials(data.credentials);
        if (data.extraSubjects) setExtraSubjects(data.extraSubjects);
        if (data.extraGrades) setExtraGrades(data.extraGrades);
      }
      setIsCloudLoaded(true);
    }, (err) => {
      console.error("Firebase read error:", err);
      setIsCloudLoaded(true); // 即使出錯也讓使用者進入系統
    });

    return () => unsubscribe();
  }, [firebaseUser]);

  const handleSaveToCloud = async () => {
    if (!firebaseUser) {
      openDialog('連線異常', '無法取得雲端驗證，請檢查網路連線。', 'message');
      return;
    }
    setIsSaving(true);
    try {
      await setDoc(doc(db, 'artifacts', appId, 'users', firebaseUser.uid, 'appData', 'state'), {
        classesList, subjects, students, credentials, extraSubjects, extraGrades,
        lastUpdated: new Date().toISOString()
      });
      openDialog('雲端同步成功', '目前所有成績、學生名單與配分設定已安全儲存至星際雲端！', 'message');
    } catch (err) {
      console.error("Save error:", err);
      openDialog('同步失敗', '上傳至雲端時發生錯誤，請稍後再試。', 'message');
    }
    setIsSaving(false);
  };

  const openDialog = (title, defaultValue, type, meta = {}, onConfirm) => {
    setDialog({ isOpen: true, title, value: defaultValue, type, meta, onConfirm });
  };
  const closeDialog = () => {
    setDialog({ isOpen: false, title: '', value: '', type: 'text', meta: {}, onConfirm: null });
  };
  const handleDialogConfirm = (data = null) => {
    if (dialog.onConfirm) dialog.onConfirm(data !== null ? data : dialog.value);
    closeDialog();
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === credentials.admin) {
      setAuthState({ ...authState, isLoggedIn: true, role: 'admin' });
      setLoginError('');
      if (['settings', 'backup'].includes(activeTab)) setActiveTab(subjects[0]?.id || 'export');
    } else if (password === credentials.user) {
      setAuthState({ ...authState, isLoggedIn: true, role: 'user' });
      setLoginError('');
      if (['settings', 'backup'].includes(activeTab)) setActiveTab(subjects[0]?.id || 'export');
    } else {
      setLoginError('存取碼錯誤，拒絕連線。');
    }
  };

  const handleLogout = () => {
    setAuthState({ ...authState, isLoggedIn: false, role: '' });
    setPassword('');
  };

  const handleAddClass = () => openDialog('建立新星系(班級)', '', 'text', {}, (val) => { const t = String(val).trim(); if (t) setClassesList([...classesList, t]); });
  const handleEditClass = (idx) => openDialog('重命名星系', classesList[idx], 'text', {}, (val) => { const t = String(val).trim(); if (t) { const n = [...classesList]; n[idx] = t; setClassesList(n); if (authState.classId === classesList[idx]) setAuthState({ ...authState, classId: t }); } });
  const handleDeleteClass = (idx) => { if (classesList.length <= 1) return; const n = classesList.filter((_, i) => i !== idx); setClassesList(n); if (authState.classId === classesList[idx]) setAuthState({ ...authState, classId: n[0] }); };

  const handleAddSubject = () => {
    openDialog('新增觀測項目(科目)', '', 'text', {}, (val) => {
      const trimmed = String(val).trim();
      if (trimmed) {
        const newId = `sub_${Date.now()}`;
        setSubjects([...subjects, { 
          id: newId, name: trimmed, isExternal: false,
          weights: { 
            midterm: { exam: 40, quiz: 20, assign: 20, attitude: 20 }, 
            semester: { midExam: 20, finExam: 20, midQuiz: 15, finQuiz: 15, midAssign: 10, finAssign: 10, attitude: 10 } 
          },
          exams: [], assignments: [] 
        }]);
        setExportSelections(prev => ({ ...prev, baseSubjects: [...prev.baseSubjects, newId] }));
      }
    });
  };

  const handleEditSubject = (id, oldName) => openDialog('修改觀測項目名稱', oldName, 'text', {}, (val) => { const t = String(val).trim(); if (t) setSubjects(subjects.map(s => s.id === id ? { ...s, name: t } : s)); });
  const handleDeleteSubject = (id) => { setSubjects(subjects.filter(s => s.id !== id)); if (activeTab === id) setActiveTab('export'); };
  
  const moveSubject = (index, direction) => {
    const mainSubjects = subjects.filter(s => !s.isExternal);
    if (direction === -1 && index === 0) return;
    if (direction === 1 && index === mainSubjects.length - 1) return;
    const newMain = [...mainSubjects];
    const temp = newMain[index];
    newMain[index] = newMain[index + direction];
    newMain[index + direction] = temp;
    setSubjects([...newMain, ...subjects.filter(s => s.isExternal)]);
  };

  const handleSubjectWeightChange = (subjectId, period, category, val) => {
    const numVal = Number(val);
    if (isNaN(numVal) || numVal < 0) return;
    setSubjects(prev => prev.map(s => s.id === subjectId ? { ...s, weights: { ...s.weights, [period]: { ...s.weights[period], [category]: numVal } } } : s));
  };

  const handleImportStudents = () => {
    openDialog('匯入星際航員(學生名單)', '', 'importStudents', {}, (text) => {
      const names = String(text).split(/[\n,，、\t]+/).map(n => n.trim()).filter(n => n);
      if (names.length === 0) return;
      const currentMaxId = students.length > 0 ? Math.max(...students.map(s => s.id)) : 0;
      const newStudents = names.map((name, i) => ({ id: currentMaxId + i + 1, name: name, grades: { '五年級上學期': {}, '五年級下學期': {}, '六年級上學期': {}, '六年級下學期': {} } }));
      setStudents([...students, ...newStudents]);
    });
  };

  const handleGradeChange = (studentId, subjectId, colId, value, forcedSemester = null) => {
    const numValue = value === '' ? '' : Number(value);
    const targetSemester = forcedSemester || authState.semester;
    setStudents(prev => prev.map(student => {
      if (student.id !== studentId) return student;
      const cSem = student.grades[targetSemester] || {};
      const cSub = cSem[subjectId] || {};
      return { ...student, grades: { ...student.grades, [targetSemester]: { ...cSem, [subjectId]: { ...cSub, [colId]: numValue } } } };
    }));
  };

  const handleAddColumn = (subjectId, type) => {
    openDialog(`新增觀測任務(${type === 'exams' ? '考試' : '作業'})`, '', 'addColumn', { subjectId, tabType: type, subType: type === 'exams' ? 'midQuiz' : 'midAssign' }, (data) => {
      if (data && data.name && String(data.name).trim()) {
        const newColId = `c_${Date.now()}`;
        setSubjects(prev => prev.map(s => s.id === subjectId ? { ...s, [type]: [...s[type], { colId: newColId, name: String(data.name).trim(), subType: data.subType }] } : s));
      }
    });
  };

  const handleBulkAddColumns = (subjectId, type) => {
    openDialog(`星雲矩陣(批量生成)`, '', 'bulkAddColumns', { tabType: type, subType: type === 'exams' ? 'midQuiz' : 'midAssign', prefix: '第', suffix: type === 'exams' ? '次觀測' : '次紀錄', startNum: 1, endNum: 5 }, (data) => {
      if (!data) return;
      const colsToAdd = [];
      const sNum = Number(data.startNum) || 1, eNum = Number(data.endNum) || 1;
      for (let i = sNum; i <= eNum; i++) colsToAdd.push({ colId: `c_${Date.now()}_${i}`, name: `${data.prefix || ''}${i}${data.suffix || ''}`, subType: data.subType });
      setSubjects(prev => prev.map(s => s.id === subjectId ? { ...s, [type]: [...s[type], ...colsToAdd] } : s));
    });
  };

  const handleEditColumnName = (subjectId, type, colId, oldName) => openDialog('重命名任務', oldName, 'text', {}, (val) => { const t = String(val).trim(); if (t) setSubjects(prev => prev.map(s => s.id === subjectId ? { ...s, [type]: s[type].map(c => c.colId === colId ? { ...c, name: t } : c) } : s)); });
  const handleChangeColumnSubType = (subjectId, type, colId, newSubType) => setSubjects(prev => prev.map(s => s.id === subjectId ? { ...s, [type]: s[type].map(c => c.colId === colId ? { ...c, subType: newSubType } : c) } : s));
  const handleDeleteColumn = (subjectId, type, colId) => setSubjects(prev => prev.map(s => s.id === subjectId ? { ...s, [type]: s[type].filter(c => c.colId !== colId) } : s));
  const handleMoveColumn = (subjectId, type, index, direction) => {
    setSubjects(prev => prev.map(s => {
      if (s.id !== subjectId) return s;
      const newArr = [...s[type]];
      if (index + direction < 0 || index + direction >= newArr.length) return s;
      const temp = newArr[index]; newArr[index] = newArr[index + direction]; newArr[index + direction] = temp;
      return { ...s, [type]: newArr };
    }));
  };

  const handleExportJSON = () => {
    const data = { classesList, subjects, students, credentials, extraSubjects, extraGrades };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = `星際資料庫備份_${new Date().toISOString().slice(0,10)}.json`; link.click(); URL.revokeObjectURL(url);
    openDialog('系統提示', '深空資料庫備份已成功下載！', 'message');
  };

  const handleImportJSON = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (data.classesList && data.subjects && data.students) {
          setClassesList(data.classesList);
          let migratedSubjects = data.subjects.map(s => { 
            if (s.id === 'sub_english' || s.id === 'sub_science') s.isExternal = true;
            if (!s.isExternal && s.weights && !s.weights.semester) { 
                return { ...s, weights: { 
                    midterm: { exam: 40, quiz: 20, assign: 20, attitude: 20 }, 
                    semester: { midExam: 20, finExam: 20, midQuiz: 15, finQuiz: 15, midAssign: 10, finAssign: 10, attitude: 10 } 
                } }; 
            } 
            if (!s.isExternal && s.weights && s.weights.semester) {
                const w = s.weights;
                if (w.midterm.attitude === undefined) w.midterm.attitude = 0;
                if (w.semester.attitude === undefined) w.semester.attitude = 0;
                return { ...s, weights: w };
            }
            return s; 
          });
          if (!migratedSubjects.find(s => s.id === 'sub_english')) migratedSubjects.push({ id: 'sub_english', name: '英語', isExternal: true });
          if (!migratedSubjects.find(s => s.id === 'sub_science')) migratedSubjects.push({ id: 'sub_science', name: '自然', isExternal: true });
          
          const migratedStudents = data.students.map(st => {
            let mg = st.grades || {};
            if (mg['上學期'] !== undefined) { mg = { '五年級上學期': mg['上學期'] || {}, '五年級下學期': mg['下學期'] || {}, '六年級上學期': {}, '六年級下學期': {} }; }
            return { ...st, grades: { '五年級上學期': mg['五年級上學期'] || {}, '五年級下學期': mg['五年級下學期'] || {}, '六年級上學期': mg['六年級上學期'] || {}, '六年級下學期': mg['六年級下學期'] || {} } };
          });
          setSubjects(migratedSubjects); setStudents(migratedStudents); 
          if (data.credentials) setCredentials(data.credentials);
          if (data.extraSubjects) setExtraSubjects(data.extraSubjects);
          if (data.extraGrades) setExtraGrades(data.extraGrades);
          openDialog('系統提示', '資料核心已成功還原匯入！(建議點擊雲端同步更新)', 'message');
        } else openDialog('錯誤', '資料格式受損，無法解析！', 'message');
      } catch (error) { openDialog('錯誤', '解析 JSON 核心失敗！', 'message'); }
      if(fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const getMissingAssignments = (student, semester) => {
    let missingList = [];
    const semGrades = student.grades[semester] || {};
    subjects.filter(s => !s.isExternal).forEach(sub => {
      const grades = semGrades[sub.id] || {};
      sub.assignments.forEach(a => { if (grades[a.colId] === 0) missingList.push(`${sub.name} (${a.name})`); });
      sub.exams.forEach(e => { if (grades[e.colId] === 0) missingList.push(`${sub.name} (${e.name})`); });
    });
    return missingList;
  };

  const getReportScores = (student, subjectId, forcedSemester = null) => {
    const subject = subjects.find(s => s.id === subjectId);
    if (!subject) return {};
    const semGrades = student.grades[forcedSemester || authState.semester] || {};
    const grades = semGrades[subjectId] || {};

    if (subject.isExternal) {
      return {
        midtermExam: grades.midtermExam !== undefined ? grades.midtermExam : '', midtermTotal: grades.midtermTotal !== undefined ? grades.midtermTotal : '',
        finalExam: grades.finalExam !== undefined ? grades.finalExam : '', semesterTotal: grades.semesterTotal !== undefined ? grades.semesterTotal : '',
        midQuiz: '', finQuiz: '', midAssign: '', finAssign: '', midAttitude: '', finAttitude: ''
      };
    }

    const getAvg = (subType) => {
      const isExamTab = ['midterm', 'final', 'midQuiz', 'finQuiz'].includes(subType);
      const colsArray = subject[isExamTab ? 'exams' : 'assignments'].filter(c => c.subType === subType);
      let sum = 0, count = 0;
      colsArray.forEach(c => { const val = grades[c.colId]; if (val !== undefined && val !== '') { sum += Number(val); count++; } });
      return count > 0 ? sum / count : null;
    };

    const mExam = getAvg('midterm'), fExam = getAvg('final');
    const mQuiz = getAvg('midQuiz'), fQuiz = getAvg('finQuiz');
    const mAssign = getAvg('midAssign'), fAssign = getAvg('finAssign');
    const mAttitude = getAvg('midAttitude'), fAttitude = getAvg('finAttitude');

    const w = subject.weights.semester ? subject.weights : { 
        midterm: { exam: 40, quiz: 20, assign: 20, attitude: 20 }, 
        semester: { midExam: 20, finExam: 20, midQuiz: 15, finQuiz: 15, midAssign: 10, finAssign: 10, attitude: 10 } 
    };

    let midW = 0, midS = 0;
    const addMid = (s, wt) => { if (s !== null && wt) { midS += s * wt; midW += wt; } };
    addMid(mExam, w.midterm.exam); addMid(mQuiz, w.midterm.quiz); addMid(mAssign, w.midterm.assign); addMid(mAttitude, w.midterm.attitude);
    const midtermTotal = midW > 0 ? (midS / midW) : null;

    let semW = 0, semS = 0;
    const addSem = (s, wt) => { if (s !== null && wt) { semS += s * wt; semW += wt; } };
    addSem(mExam, w.semester.midExam); addSem(fExam, w.semester.finExam); 
    addSem(mQuiz, w.semester.midQuiz); addSem(fQuiz, w.semester.finQuiz); 
    addSem(mAssign, w.semester.midAssign); addSem(fAssign, w.semester.finAssign);
    addSem(fAttitude, w.semester.attitude); 
    const semesterTotal = semW > 0 ? (semS / semW) : null;

    return {
      midtermExam: mExam !== null ? Math.round(mExam) : '', 
      midQuiz: mQuiz !== null ? Math.round(mQuiz) : '', 
      midAssign: mAssign !== null ? Math.round(mAssign) : '', 
      midAttitude: mAttitude !== null ? Math.round(mAttitude) : '',
      midtermTotal: midtermTotal !== null ? Math.round(midtermTotal) : '',
      finalExam: fExam !== null ? Math.round(fExam) : '', 
      finQuiz: fQuiz !== null ? Math.round(fQuiz) : '', 
      finAssign: fAssign !== null ? Math.round(fAssign) : '', 
      finAttitude: fAttitude !== null ? Math.round(fAttitude) : '',
      semesterTotal: semesterTotal !== null ? Math.round(semesterTotal) : ''
    };
  };

  const calculateDistribution = (type) => {
    const distData = {};
    exportSelections.baseSubjects.forEach(subId => {
      const sub = subjects.find(s => s.id === subId); if (!sub) return;
      const buckets = { '100': 0, '90-99': 0, '80-89': 0, '70-79': 0, '60-69': 0, 'under60': 0 };
      students.forEach(st => {
        const scoresObj = getReportScores(st, subId);
        const score = scoresObj ? scoresObj[type] : null;
        if (score !== null && score !== '') {
          const s = Number(score);
          if (s >= 100) buckets['100']++; else if (s >= 90) buckets['90-99']++; else if (s >= 80) buckets['80-89']++; else if (s >= 70) buckets['70-79']++; else if (s >= 60) buckets['60-69']++; else buckets['under60']++;
        }
      });
      distData[subId] = { name: sub.name, buckets };
    });
    return distData;
  };

  const calculateRanking = () => {
    const CORE_SUBJECT_IDS = ['sub_chinese', 'sub_math', 'sub_social', 'sub_english', 'sub_science'];
    const PERIODS = [
      { id: '51_mid', name: '五上 第一次觀測', sem: '五年級上學期', type: 'midtermExam', prev: null },
      { id: '51_fin', name: '五上 第二次觀測', sem: '五年級上學期', type: 'finalExam', prev: '51_mid' },
      { id: '52_mid', name: '五下 第一次觀測', sem: '五年級下學期', type: 'midtermExam', prev: '51_fin' },
      { id: '52_fin', name: '五下 第二次觀測', sem: '五年級下學期', type: 'finalExam', prev: '52_mid' },
      { id: '61_mid', name: '六上 第一次觀測', sem: '六年級上學期', type: 'midtermExam', prev: '52_fin' },
      { id: '61_fin', name: '六上 第二次觀測', sem: '六年級上學期', type: 'finalExam', prev: '61_mid' },
      { id: '62_mid', name: '六下 第一次觀測', sem: '六年級下學期', type: 'midtermExam', prev: '61_fin' },
      { id: '62_fin', name: '六下 第二次觀測', sem: '六年級下學期', type: 'finalExam', prev: '62_mid' },
    ];
    const currentPeriod = PERIODS.find(p => p.id === rankingPeriodId);
    const prevPeriod = currentPeriod.prev ? PERIODS.find(p => p.id === currentPeriod.prev) : null;

    const rawData = students.map(st => {
      let curTotal = 0, prevTotal = 0, curValidCount = 0, prevValidCount = 0;
      CORE_SUBJECT_IDS.forEach(subId => {
        const cS = getReportScores(st, subId, currentPeriod.sem)[currentPeriod.type];
        if (cS !== undefined && cS !== '') { curTotal += Number(cS); curValidCount++; }
        if (prevPeriod) { const pS = getReportScores(st, subId, prevPeriod.sem)[prevPeriod.type]; if (pS !== undefined && pS !== '') { prevTotal += Number(pS); prevValidCount++; } }
      });
      return { student: st, total: curValidCount > 0 ? curTotal : null, progress: (curValidCount > 0 && prevValidCount > 0 && prevPeriod) ? (curTotal - prevTotal) : null };
    });

    const getRanked = (arr, key) => {
      const sorted = [...arr].filter(i => i[key] !== null).sort((a, b) => b[key] - a[key]);
      let rank = 1;
      return sorted.map((i, idx) => { if (idx > 0 && i[key] < sorted[idx - 1][key]) rank = idx + 1; return { ...i, rank }; });
    };

    return { rankedTotal: getRanked(rawData, 'total'), rankedProgress: getRanked(rawData, 'progress').filter(d => d.progress > 0 && d.rank <= 6), currentPeriod, prevPeriod, PERIODS };
  };

  const handleAddExtraSubject = () => openDialog('新增訊號來源', '例: 體育', 'text', {}, (val) => { const t = String(val).trim(); if (t) { const id = `ext_${Date.now()}`; setExtraSubjects([...extraSubjects, { id, name: t }]); setExtraGrades({ ...extraGrades, [id]: {} }); } });
  const handleExtraGradeChange = (extId, studentId, value) => setExtraGrades(prev => ({ ...prev, [extId]: { ...prev[extId], [studentId]: value } }));

  const handleExportWord = () => {
    let html = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head><meta charset='utf-8'><style>body{font-family:"Microsoft JhengHei",sans-serif;} table{border-collapse:collapse;width:100%;margin-bottom:20px;font-size:16px;} th,td{border:1px solid #000;padding:10px;text-align:center;} th{background-color:#f0f0f0;} .title{text-align:center;font-size:26px;font-weight:bold;margin-bottom:20px;letter-spacing:2px;}</style></head><body>`;
    const activeFields = EXPORT_FIELDS.filter(f => exportOptions[f.key]);
    const colsCount = activeFields.length;

    students.forEach((student, idx) => {
      html += `<div class="title">${authState.classId} (${authState.semester}) ${student.name} 成績通知單</div><table><tr><th>科目</th>`;
      activeFields.forEach(f => { html += `<th>${f.label}</th>`; }); html += `</tr>`;
      
      exportSelections.baseSubjects.forEach(subId => { 
        const sub = subjects.find(s => s.id === subId); 
        if (sub) { 
          const scores = getReportScores(student, subId); 
          html += `<tr><td>${sub.name}</td>`; 
          activeFields.forEach(f => { html += `<td>${scores[f.key]}</td>`; }); 
          html += `</tr>`; 
        } 
      });
      
      extraSubjects.forEach(ext => { 
        html += `<tr><td>${ext.name}</td><td colspan="${colsCount}">${extraGrades[ext.id]?.[student.id] || ''}</td></tr>`; 
      });
      
      if (exportOptions.showMissingRecords) {
        const missingList = getMissingAssignments(student, authState.semester);
        html += `<tr><td style="color:#e11d48; font-weight:bold;">缺考/缺交紀錄</td><td colspan="${colsCount}" style="color:#e11d48; text-align:left;">${missingList.length > 0 ? missingList.join('、') : '無'}</td></tr>`;
      }
      
      html += `</table>`;

      if (distributionTarget !== 'none') {
        const distData = calculateDistribution(distributionTarget);
        html += `<div style="margin-top:20px;font-weight:bold;font-size:18px;text-align:left;">【班級${distributionTarget === 'midtermTotal' ? '期中' : '學期'}組距表】</div><table><tr><th>科目</th><th>100分</th><th>90-99分</th><th>80-89分</th><th>70-79分</th><th>60-69分</th><th>59分以下</th></tr>`;
        Object.values(distData).forEach(d => { html += `<tr><td>${d.name}</td><td>${d.buckets['100']}</td><td>${d.buckets['90-99']}</td><td>${d.buckets['80-89']}</td><td>${d.buckets['70-79']}</td><td>${d.buckets['60-69']}</td><td>${d.buckets['under60']}</td></tr>`; });
        html += `</table>`;
      }
      html += `<div style="text-align:right;margin-top:30px;">家長簽名：____________________</div>`;
      if (idx < students.length - 1) html += `<br clear=all style='mso-special-character:line-break;page-break-before:always'>`;
    });
    html += `</body></html>`;
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `${authState.classId}_${authState.semester}_成績報告.doc`; link.click(); URL.revokeObjectURL(url);
  };

  const renderPreviewModal = () => {
    if (!preview.isOpen) return null;
    const filteredStudents = preview.studentId === 'all' ? students : students.filter(s => s.id === Number(preview.studentId));
    const activeFields = EXPORT_FIELDS.filter(f => exportOptions[f.key]);
    const colsCount = activeFields.length;
    const distData = distributionTarget !== 'none' ? calculateDistribution(distributionTarget) : null;

    return (
      <div className="fixed inset-0 bg-slate-950/95 z-[200] flex flex-col backdrop-blur-md">
        <div className="bg-slate-900/80 p-4 flex justify-between items-center shadow-[0_4px_30px_rgba(0,0,0,0.5)] border-b border-indigo-500/30">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-bold text-cyan-300 tracking-wider flex items-center"><Sparkles className="w-5 h-5 mr-2" /> 觀測報告預覽</h2>
            <select value={preview.studentId} onChange={(e) => setPreview({ ...preview, studentId: e.target.value })} className="px-3 py-1.5 border border-indigo-500/50 rounded-lg outline-none focus:ring-2 focus:ring-cyan-400 bg-slate-800 text-slate-200">
              <option value="all">全星系 (全班)</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <button onClick={() => setPreview({ isOpen: false, studentId: 'all' })} className="px-6 py-2 bg-gradient-to-r from-pink-600 to-fuchsia-600 hover:from-pink-500 hover:to-fuchsia-500 text-white font-bold rounded-lg transition-colors shadow-[0_0_15px_rgba(236,72,153,0.4)]">關閉預覽</button>
        </div>
        <div className="flex-1 overflow-auto p-8 space-y-8 pb-32">
          {filteredStudents.map((student, idx) => (
            <div key={student.id} className="bg-white w-full max-w-[21cm] mx-auto min-h-[29.7cm] shadow-[0_0_50px_rgba(0,0,0,0.5)] p-16 relative text-slate-900 font-kai">
              <h1 className="text-3xl font-bold text-center text-black mb-8 tracking-widest">{authState.classId} ({authState.semester}) {student.name} 成績通知單</h1>
              <table className="w-full border-collapse border-2 border-black text-center text-lg">
                <thead><tr className="bg-slate-100"><th className="border border-black p-4 font-bold">科目</th>{activeFields.map(f => (<th key={f.key} className="border border-black p-4 font-bold">{f.label}</th>))}</tr></thead>
                <tbody>
                  {exportSelections.baseSubjects.map(subId => {
                    const sub = subjects.find(s => s.id === subId); if (!sub) return null; const scores = getReportScores(student, subId);
                    return (<tr key={subId}><td className="border border-black p-4 font-semibold">{sub.name}</td>{activeFields.map(f => (<td key={f.key} className="border border-black p-4">{scores[f.key]}</td>))}</tr>);
                  })}
                  {extraSubjects.map(ext => (<tr key={ext.id}><td className="border border-black p-4 font-semibold">{ext.name}</td><td className="border border-black p-4" colSpan={colsCount}>{extraGrades[ext.id]?.[student.id] || ''}</td></tr>))}
                  {exportOptions.showMissingRecords && (
                    <tr>
                      <td className="border border-black p-4 font-bold text-rose-600 bg-rose-50">缺考/缺交紀錄</td>
                      <td className="border border-black p-4 text-rose-600 bg-rose-50 text-left font-medium" colSpan={colsCount}>
                        {getMissingAssignments(student, authState.semester).length > 0 ? getMissingAssignments(student, authState.semester).join('、') : '無'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              {distData && (
                <div className="mt-8 w-full">
                  <h3 className="text-left font-bold text-lg mb-2 text-black">【班級{distributionTarget === 'midtermTotal' ? '期中總成績' : '學期總成績'}組距表】</h3>
                  <table className="w-full border-collapse border-2 border-black text-center text-md">
                    <thead><tr className="bg-slate-100"><th className="border border-black p-2 font-bold">科目</th><th className="border border-black p-2 font-bold">100分</th><th className="border border-black p-2 font-bold">90-99分</th><th className="border border-black p-2 font-bold">80-89分</th><th className="border border-black p-2 font-bold">70-79分</th><th className="border border-black p-2 font-bold">60-69分</th><th className="border border-black p-2 font-bold">59分以下</th></tr></thead>
                    <tbody>
                      {Object.values(distData).map((d, i) => (<tr key={i}><td className="border border-black p-2 font-semibold">{d.name}</td><td className="border border-black p-2">{d.buckets['100']}</td><td className="border border-black p-2">{d.buckets['90-99']}</td><td className="border border-black p-2">{d.buckets['80-89']}</td><td className="border border-black p-2">{d.buckets['70-79']}</td><td className="border border-black p-2">{d.buckets['60-69']}</td><td className="border border-black p-2">{d.buckets['under60']}</td></tr>))}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="text-right mt-16 text-xl font-bold text-black">家長簽名：<span className="inline-block w-48 border-b-2 border-black ml-2"></span></div>
              <div className="absolute bottom-4 left-12 text-slate-500 text-sm">第 {idx + 1} 頁</div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderDialog = () => {
    if (!dialog.isOpen) return null;
    const dialogBg = "bg-slate-900/90 backdrop-blur-xl border border-indigo-500/30 shadow-[0_0_50px_rgba(79,70,229,0.3)] text-slate-100";
    const inputBg = "bg-slate-800/80 border-slate-600 focus:border-cyan-400 focus:ring-cyan-400/50 text-cyan-200 placeholder-slate-500";

    if (dialog.type === 'message') {
      return (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center z-[100] p-4 backdrop-blur-sm">
          <div className={`rounded-xl p-6 w-full max-w-sm text-center ${dialogBg}`}>
            {dialog.title.includes('成功') ? <CheckCircle2 className="w-12 h-12 mx-auto mb-4 text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]" /> : null}
            <h3 className="text-xl font-bold text-cyan-300 mb-4">{dialog.title}</h3>
            <p className="text-slate-300 mb-6">{String(dialog.value)}</p>
            <button onClick={closeDialog} className="w-full px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg font-bold hover:from-cyan-500 hover:to-blue-500">確認接收</button>
          </div>
        </div>
      );
    }

    if (dialog.type === 'importStudents') {
      return (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center z-[100] p-4 backdrop-blur-sm">
          <div className={`rounded-xl p-6 w-full max-w-lg ${dialogBg}`}>
            <h3 className="text-lg font-bold text-cyan-300 mb-2 flex items-center"><UserPlus className="w-5 h-5 mr-2" /> 匯入星際航員</h3>
            <p className="text-sm text-slate-400 mb-4">請貼上航員名單，可使用換行或空格分隔。</p>
            <textarea value={dialog.value} onChange={(e) => setDialog({ ...dialog, value: e.target.value })} className={`w-full h-48 p-3 rounded outline-none resize-none ${inputBg}`} placeholder="例如：\n王小明\n陳大山" autoFocus />
            <div className="flex justify-end space-x-3 mt-6">
              <button onClick={closeDialog} className="px-4 py-2 text-slate-400 hover:bg-white/10 rounded">取消</button>
              <button onClick={() => handleDialogConfirm()} className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded hover:from-cyan-500 hover:to-blue-500 shadow-[0_0_15px_rgba(6,182,212,0.4)]">開始躍遷</button>
            </div>
          </div>
        </div>
      );
    }

    if (dialog.type === 'bulkAddColumns') {
      const isExam = dialog.meta.tabType === 'exams';
      return (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center z-[100] p-4 backdrop-blur-sm">
          <div className={`rounded-xl p-6 w-full max-w-md ${dialogBg}`}>
            <h3 className="text-lg font-bold text-cyan-300 mb-4 flex items-center"><Zap className="w-5 h-5 mr-2" /> 星雲矩陣展開 (批量生成)</h3>
            <div className="space-y-4 mb-6">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-slate-300 mb-1">名稱前綴</label><input type="text" value={dialog.meta.prefix || ''} onChange={(e) => setDialog({ ...dialog, meta: { ...dialog.meta, prefix: e.target.value } })} className={`w-full px-3 py-2 rounded outline-none border ${inputBg}`} /></div>
                <div><label className="block text-sm font-medium text-slate-300 mb-1">名稱後綴</label><input type="text" value={dialog.meta.suffix || ''} onChange={(e) => setDialog({ ...dialog, meta: { ...dialog.meta, suffix: e.target.value } })} className={`w-full px-3 py-2 rounded outline-none border ${inputBg}`} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-slate-300 mb-1">起始座標</label><input type="number" min="1" value={dialog.meta.startNum || ''} onChange={(e) => setDialog({ ...dialog, meta: { ...dialog.meta, startNum: e.target.value } })} className={`w-full px-3 py-2 rounded outline-none text-center border ${inputBg}`} /></div>
                <div><label className="block text-sm font-medium text-slate-300 mb-1">結束座標</label><input type="number" min="1" value={dialog.meta.endNum || ''} onChange={(e) => setDialog({ ...dialog, meta: { ...dialog.meta, endNum: e.target.value } })} className={`w-full px-3 py-2 rounded outline-none text-center border ${inputBg}`} /></div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">觀測維度</label>
                <select value={dialog.meta.subType} onChange={(e) => setDialog({ ...dialog, meta: { ...dialog.meta, subType: e.target.value } })} className={`w-full px-4 py-2 rounded outline-none border ${inputBg}`}>
                  {isExam ? 
                    <><option value="midQuiz">期中平時小考</option><option value="finQuiz">期末平時小考</option><option value="midterm">期中考</option><option value="final">期末考</option></> : 
                    <><option value="midAssign">期中作業</option><option value="finAssign">期末作業</option><option value="midAttitude">期中學習態度</option><option value="finAttitude">期末學習態度</option></>
                  }
                </select>
              </div>
            </div>
            <div className="bg-indigo-950/50 p-3 rounded text-sm text-cyan-400 mb-6 border border-indigo-500/30">預覽範例：{dialog.meta.prefix || ''}{dialog.meta.startNum || 1}{dialog.meta.suffix || ''}...</div>
            <div className="flex justify-end space-x-3">
              <button onClick={closeDialog} className="px-4 py-2 text-slate-400 hover:bg-white/10 rounded">取消</button>
              <button onClick={() => handleDialogConfirm(dialog.meta)} className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded hover:from-cyan-500 hover:to-blue-500 shadow-[0_0_15px_rgba(6,182,212,0.4)]">確立</button>
            </div>
          </div>
        </div>
      );
    }

    if (dialog.type === 'addColumn') {
      return (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center z-[100] p-4 backdrop-blur-sm">
          <div className={`rounded-xl p-6 w-full max-w-sm ${dialogBg}`}>
            <h3 className="text-lg font-bold text-cyan-300 mb-4">{dialog.title}</h3>
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">任務名稱</label>
                <input type="text" value={dialog.value} onChange={(e) => setDialog({ ...dialog, value: e.target.value })} className={`w-full px-4 py-2 rounded outline-none border ${inputBg}`} autoFocus />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">維度設定</label>
                <select value={dialog.meta.subType} onChange={(e) => setDialog({ ...dialog, meta: { ...dialog.meta, subType: e.target.value } })} className={`w-full px-4 py-2 rounded outline-none border ${inputBg}`}>
                  {dialog.meta.tabType === 'exams' ? 
                    <><option value="midterm">期中考</option><option value="final">期末考</option><option value="midQuiz">期中平時小考</option><option value="finQuiz">期末平時小考</option></> : 
                    <><option value="midAssign">期中作業</option><option value="finAssign">期末作業</option><option value="midAttitude">期中學習態度</option><option value="finAttitude">期末學習態度</option></>
                  }
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3">
              <button onClick={closeDialog} className="px-4 py-2 text-slate-400 hover:bg-white/10 rounded">取消</button>
              <button onClick={() => { if(String(dialog.value).trim()) handleDialogConfirm({ name: dialog.value, subType: dialog.meta.subType }); }} className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded hover:from-cyan-500 hover:to-blue-500 shadow-[0_0_15px_rgba(6,182,212,0.4)]">增殖</button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center z-[100] p-4 backdrop-blur-sm">
        <div className={`rounded-xl p-6 w-full max-w-sm ${dialogBg}`}>
          <h3 className="text-lg font-bold text-cyan-300 mb-4">{dialog.title}</h3>
          <input type={dialog.type} value={dialog.value} onChange={(e) => setDialog({ ...dialog, value: e.target.value })} className={`w-full px-4 py-2 rounded outline-none border mb-6 ${inputBg}`} autoFocus />
          <div className="flex justify-end space-x-3">
            <button onClick={closeDialog} className="px-4 py-2 text-slate-400 hover:bg-white/10 rounded">取消</button>
            <button onClick={() => handleDialogConfirm()} className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded hover:from-cyan-500 hover:to-blue-500 shadow-[0_0_15px_rgba(6,182,212,0.4)]">確立</button>
          </div>
        </div>
      </div>
    );
  };

  if (!authState.isLoggedIn) {
    return (
      <div className="flex items-center justify-center min-h-screen relative overflow-hidden bg-slate-950 font-kai text-slate-200">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/40 via-purple-950/20 to-black pointer-events-none"></div>
        <Neptune className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] opacity-40 pointer-events-none drop-shadow-[0_0_50px_rgba(2,132,199,0.4)] animate-[pulse_6s_ease-in-out_infinite]" />
        
       
        
        {renderDialog()}
        
        <div className="w-full max-w-lg p-10 bg-slate-900/60 backdrop-blur-xl rounded-[2rem] shadow-[0_0_60px_rgba(139,92,246,0.2)] border border-purple-500/30 relative z-10">
          <div className="flex justify-center mb-8 text-cyan-400">
            <Sparkles className="w-20 h-20 drop-shadow-[0_0_15px_rgba(34,211,238,0.6)]" />
          </div>
          <h1 className="mb-4 text-5xl font-bold text-center text-white tracking-widest text-shadow-glow">銀河數據終端</h1>
          <p className="mb-10 text-center text-indigo-300 text-xl tracking-wider font-semibold">
            {isEditingClasses ? '星系座標管理系統' : '連接並輸入授權密碼'}
          </p>
          
          {isEditingClasses ? (
            <div className="space-y-5">
              <div className="max-h-64 overflow-y-auto space-y-3 mb-6 pr-2">
                {classesList.map((cls, idx) => (
                  <div key={idx} className="flex justify-between items-center p-4 bg-slate-800/60 border border-slate-700 rounded-xl text-slate-200 text-lg">
                    <span className="font-bold tracking-wider">{cls}</span>
                    <div className="flex space-x-3">
                      <button onClick={() => handleEditClass(idx)} className="p-2 text-cyan-400 hover:bg-cyan-900/50 rounded-lg transition-colors"><Edit2 className="w-5 h-5" /></button>
                      <button onClick={() => handleDeleteClass(idx)} className="p-2 text-pink-500 hover:bg-pink-900/50 rounded-lg transition-colors"><Trash2 className="w-5 h-5" /></button>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={handleAddClass} className="w-full py-4 border-2 border-dashed border-slate-500 text-slate-300 rounded-xl hover:border-cyan-400 hover:text-cyan-300 flex items-center justify-center font-bold text-lg transition-colors">
                <Plus className="w-6 h-6 mr-2" /> 新增星系
              </button>
              <button onClick={() => setIsEditingClasses(false)} className="w-full py-4 mt-6 text-white font-bold text-xl bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors border border-slate-600 shadow-lg">
                完成校準，返回登入
              </button>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-8">
              <div>
                <div className="flex justify-between mb-3">
                  <label className="text-lg font-bold text-indigo-200 tracking-wider">目標星系 (班級)</label>
                  <button type="button" onClick={() => setIsEditingClasses(true)} className="text-base font-bold text-cyan-400 hover:text-cyan-300 hover:underline">⚙️ 重新導航</button>
                </div>
                <select 
                  value={authState.classId}
                  onChange={(e) => setAuthState({...authState, classId: e.target.value})}
                  className="w-full px-5 py-4 text-lg bg-slate-800/80 border border-slate-600 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-all text-white appearance-none font-bold tracking-wider shadow-inner"
                >
                  {classesList.map((cls, idx) => <option key={idx} value={cls} className="bg-slate-800">{cls}</option>)}
                </select>
              </div>
              <div>
                <label className="block mb-3 text-lg font-bold text-indigo-200 tracking-wider">授權碼</label>
                <input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-5 py-4 text-xl bg-slate-800/80 border border-slate-600 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-all text-cyan-300 font-mono tracking-[0.3em] shadow-inner"
                />
              </div>
              {loginError && (
                <div className="flex items-center p-4 text-base font-bold text-pink-300 bg-pink-950/40 border border-pink-500/40 rounded-xl">
                  <AlertCircle className="w-6 h-6 mr-3" /> {loginError}
                </div>
              )}
              {isCloudLoaded ? (
                <button type="submit" className="w-full py-4 mt-8 text-white font-bold text-2xl tracking-widest bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl transition-all shadow-[0_0_25px_rgba(99,102,241,0.5)] transform hover:scale-[1.02] active:scale-95">
                  啟動引擎
                </button>
              ) : (
                <div className="text-center text-cyan-400 animate-pulse font-bold tracking-widest mt-8 flex flex-col items-center">
                  <Loader2 className="w-8 h-8 animate-spin mb-2" />
                  正在校準雲端連結...
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    );
  }

  const activeSubject = subjects.find(s => s.id === activeTab && !s.isExternal);
  const activeColumns = activeSubject ? (activeSubTab === 'exams' ? activeSubject.exams : activeSubject.assignments) : [];
  const externalSubjects = subjects.filter(s => s.isExternal);

  return (
    <div className="flex h-screen text-slate-200 font-kai overflow-hidden bg-slate-950 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-indigo-950 to-slate-950 relative">
      
      {/* === 主畫面背景的鯊魚圖案替換處 === */}
      <img src="/shark.webp" className="absolute bottom-5 right-10 w-40 h-40 opacity-20 pointer-events-none transform -rotate-12 drop-shadow-[0_0_15px_rgba(56,189,248,0.4)] z-0" alt="Space Shark" />
      <img src="/shark.webp" className="absolute top-1/3 left-1/3 w-64 h-64 opacity-5 pointer-events-none transform -scale-x-100 rotate-6 drop-shadow-[0_0_20px_rgba(56,189,248,0.2)] z-0" alt="Space Shark" />
      
      {renderPreviewModal()}
      {renderDialog()}
      <input type="file" ref={fileInputRef} onChange={handleImportJSON} accept=".json" className="hidden" />

      <aside className="w-64 flex flex-col z-20 bg-slate-950/60 backdrop-blur-xl border-r border-white/10 shadow-[5px_0_30px_rgba(0,0,0,0.5)]">
        <div className="p-6 border-b border-white/10 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-600/20 rounded-full blur-3xl pointer-events-none"></div>
          <h2 className="text-2xl font-bold text-white tracking-widest flex items-center justify-between relative z-10">
            {authState.classId}
          </h2>
          <select 
            value={authState.semester}
            onChange={(e) => setAuthState({ ...authState, semester: e.target.value })}
            className="mt-3 w-full bg-slate-800/80 text-cyan-300 text-sm font-bold px-3 py-2 rounded-lg outline-none border border-slate-700 focus:ring-2 focus:ring-cyan-500 relative z-10 shadow-inner"
          >
            <option value="五年級上學期">五年級上學期</option>
            <option value="五年級下學期">五年級下學期</option>
            <option value="六年級上學期">六年級上學期</option>
            <option value="六年級下學期">六年級下學期</option>
          </select>
          <div className="flex items-center mt-3 space-x-2 relative z-10">
            <span className={`w-2 h-2 rounded-full shadow-[0_0_8px_currentColor] ${authState.role === 'admin' ? 'bg-emerald-400 text-emerald-400' : 'bg-cyan-400 text-cyan-400'}`}></span>
            <p className="text-xs text-indigo-300">{authState.role === 'admin' ? '主控管理員' : '觀測紀錄員'}</p>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4 custom-scrollbar">
          <div className="px-4 mb-2 text-xs font-semibold text-indigo-400 uppercase tracking-widest">核心學科矩陣</div>
          <nav className="space-y-1 px-2 mb-6">
            {subjects.filter(s => !s.isExternal).map(subject => (
              <button key={subject.id} onClick={() => setActiveTab(subject.id)} className={`w-full flex items-center px-4 py-3 rounded-lg transition-all duration-300 ${activeTab === subject.id ? 'bg-gradient-to-r from-purple-600/80 to-indigo-600/80 text-white shadow-[0_0_15px_rgba(147,51,234,0.4)] border border-purple-400/30' : 'text-slate-400 hover:bg-white/5 hover:text-cyan-200'}`}>
                <BookOpen className={`w-5 h-5 mr-3 ${activeTab === subject.id ? 'text-cyan-200' : ''}`} />
                <span className="font-medium text-left flex-1 tracking-wider">{subject.name}</span>
              </button>
            ))}
          </nav>

          <div className="px-4 mb-2 text-xs font-semibold text-cyan-600/80 uppercase tracking-widest">外圍觀測域</div>
          <nav className="space-y-1 px-2 mb-6">
             <button onClick={() => setActiveTab('external_scores')} className={`w-full flex items-center px-4 py-3 rounded-lg transition-all duration-300 ${activeTab === 'external_scores' ? 'bg-gradient-to-r from-cyan-900/80 to-blue-900/80 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.4)] border border-cyan-500/30' : 'text-slate-400 hover:bg-white/5 hover:text-cyan-200'}`}>
                <Globe className="w-5 h-5 mr-3" />
                <span className="font-bold text-left flex-1 tracking-wider">英/自 大考同步</span>
              </button>
          </nav>

          <div className="px-4 mb-2 text-xs font-semibold text-rose-400/80 uppercase tracking-widest">教務追蹤</div>
          <nav className="space-y-1 px-2 mb-6">
             <button onClick={() => setActiveTab('missing_tracker')} className={`w-full flex items-center px-4 py-3 rounded-lg transition-all duration-300 ${activeTab === 'missing_tracker' ? 'bg-gradient-to-r from-rose-900/80 to-pink-900/80 text-rose-200 shadow-[0_0_15px_rgba(244,63,94,0.4)] border border-rose-500/30' : 'text-slate-400 hover:bg-white/5 hover:text-rose-300'}`}>
                <AlertTriangle className="w-5 h-5 mr-3" />
                <span className="font-bold text-left flex-1 tracking-wider">缺交追蹤雷達</span>
              </button>
          </nav>

          <div className="px-4 mt-2 mb-2 text-xs font-semibold text-fuchsia-400/80 uppercase tracking-widest">系統艦橋</div>
          <nav className="space-y-1 px-2">
            <button onClick={() => setActiveTab('ranking')} className={`w-full flex items-center px-4 py-3 rounded-lg transition-all duration-300 ${activeTab === 'ranking' ? 'bg-white/10 text-amber-300 shadow-inner border border-amber-500/30' : 'text-slate-400 hover:bg-white/5 hover:text-amber-200'}`}>
              <Trophy className="w-5 h-5 mr-3" /> <span className="font-medium tracking-wider">全域排名與躍遷獎</span>
            </button>
            <button onClick={() => setActiveTab('export')} className={`w-full flex items-center px-4 py-3 rounded-lg transition-all duration-300 ${activeTab === 'export' ? 'bg-white/10 text-emerald-300 shadow-inner border border-emerald-500/30' : 'text-slate-400 hover:bg-white/5 hover:text-emerald-200'}`}>
              <FileText className="w-5 h-5 mr-3" /> <span className="font-medium tracking-wider">產出觀測報告</span>
            </button>
            
            {authState.role === 'admin' && (
              <>
                <button onClick={() => setActiveTab('settings')} className={`w-full flex items-center px-4 py-3 rounded-lg transition-all duration-300 ${activeTab === 'settings' ? 'bg-white/10 text-fuchsia-300 shadow-inner border border-fuchsia-500/30' : 'text-slate-400 hover:bg-white/5 hover:text-fuchsia-200'}`}>
                  <Settings className="w-5 h-5 mr-3" /> <span className="font-medium tracking-wider">核心變數配準</span>
                </button>
                <button onClick={() => setActiveTab('backup')} className={`w-full flex items-center px-4 py-3 rounded-lg transition-all duration-300 ${activeTab === 'backup' ? 'bg-white/10 text-blue-300 shadow-inner border border-blue-500/30' : 'text-slate-400 hover:bg-white/5 hover:text-blue-200'}`}>
                  <Database className="w-5 h-5 mr-3" /> <span className="font-medium tracking-wider">安全模組與備份</span>
                </button>
              </>
            )}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 bg-slate-950/50">
          <button onClick={handleLogout} className="w-full flex items-center justify-center px-4 py-2 text-sm text-slate-500 hover:text-pink-400 hover:bg-pink-950/30 rounded-lg transition-colors border border-transparent hover:border-pink-500/30">
            <LogOut className="w-4 h-4 mr-2" /> 中斷連線
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSIvPjwvc3ZnPg==')] opacity-30 mix-blend-overlay pointer-events-none"></div>

        <header className="bg-slate-900/60 backdrop-blur-md border-b border-white/10 px-8 pt-5 pb-0 shadow-sm z-10 flex flex-col justify-between relative">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold text-white flex items-center tracking-widest text-shadow-sm">
              {activeTab === 'settings' ? '⚙️ 核心變數配準' : 
               activeTab === 'export' ? '📄 產出觀測報告 (Word)' : 
               activeTab === 'backup' ? '🔒 安全模組與資料庫' :
               activeTab === 'ranking' ? '🏆 全域排名與躍遷獎' :
               activeTab === 'external_scores' ? '🌍 外圍域大考同步' :
               activeTab === 'missing_tracker' ? '⚠️ 缺交作業追蹤雷達' :
               `${activeSubject?.name} 數據網格`}
              {!['settings', 'export', 'backup', 'ranking', 'missing_tracker'].includes(activeTab) && (
                <span className="ml-4 text-sm bg-purple-900/50 text-purple-200 border border-purple-500/30 px-3 py-1 rounded-full font-normal tracking-wider shadow-[0_0_10px_rgba(147,51,234,0.3)]">
                  {authState.classId} / {authState.semester}
                </span>
              )}
            </h1>
            <div className="flex items-center space-x-4">
              <button 
                onClick={handleSaveToCloud} 
                disabled={isSaving}
                className="flex items-center px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-sm font-bold rounded-lg transition-all shadow-[0_0_15px_rgba(6,182,212,0.4)] disabled:opacity-50"
              >
                {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Cloud className="w-4 h-4 mr-2" />}
                {isSaving ? '同步中...' : '☁️ 雲端同步'}
              </button>

              {!['settings', 'export', 'backup', 'ranking', 'missing_tracker'].includes(activeTab) && (
                <>
                  <span className="text-sm font-bold text-slate-400 bg-slate-900/50 border border-slate-700 px-3 py-1.5 rounded-full shadow-inner">航員總數: {students.length}</span>
                  <button onClick={handleImportStudents} className="flex items-center px-3 py-1.5 bg-cyan-950/50 text-cyan-300 border border-cyan-800 hover:bg-cyan-900 hover:border-cyan-500 text-sm font-bold rounded transition-all shadow-[0_0_10px_rgba(6,182,212,0.2)]">
                    <UserPlus className="w-4 h-4 mr-1" /> 匯入航員
                  </button>
                </>
              )}
            </div>
          </div>
          
          {activeSubject && (
            <div className="flex space-x-6 border-b border-white/10 -mb-px">
              <button onClick={() => setActiveSubTab('exams')} className={`py-3 px-2 font-bold text-sm border-b-2 transition-all duration-300 tracking-wider ${activeSubTab === 'exams' ? 'border-cyan-400 text-cyan-300 text-shadow-glow' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>📝 考試層級</button>
              <button onClick={() => setActiveSubTab('assignments')} className={`py-3 px-2 font-bold text-sm border-b-2 transition-all duration-300 tracking-wider ${activeSubTab === 'assignments' ? 'border-cyan-400 text-cyan-300 text-shadow-glow' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>📚 作業與態度層級</button>
            </div>
          )}
        </header>

        <div className="flex-1 overflow-auto p-8 relative z-0 custom-scrollbar">

          {activeTab === 'missing_tracker' && (() => {
            const trackerData = students.map(student => {
              const missing = getMissingAssignments(student, authState.semester);
              return { student, missingCount: missing.length, missingList: missing };
            });

            return (
              <div className="max-w-5xl mx-auto space-y-8">
                <div className="bg-rose-950/40 border-l-4 border-rose-500 p-4 rounded mb-6 flex items-start shadow-lg backdrop-blur-md border border-t-rose-500/20 border-r-rose-500/20 border-b-rose-500/20">
                  <AlertTriangle className="w-6 h-6 mr-3 mt-0.5 flex-shrink-0 text-rose-400" />
                  <div>
                    <h4 className="font-bold text-rose-200 tracking-wider text-lg">缺交/缺考全域掃描 ({authState.semester})</h4>
                    <p className="text-sm mt-1 text-rose-300/80">系統會自動掃描目前學期所有登記為「0分」的核心科目項目，並彙整為以下報告供教務追蹤。您可以在產出成績單時選擇是否印出此清單。</p>
                  </div>
                </div>

                <div className="bg-slate-900/60 backdrop-blur-xl rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.5)] border border-slate-700/50 overflow-hidden flex flex-col">
                  <div className="overflow-x-auto custom-scrollbar max-h-[600px]">
                    <table className="w-full text-center border-collapse">
                      <thead className="bg-slate-950/90 border-b border-slate-700 text-slate-300 tracking-widest sticky top-0 z-10">
                        <tr>
                          <th className="px-4 py-4 font-normal w-20">座號</th>
                          <th className="px-4 py-4 font-normal w-32">姓名</th>
                          <th className="px-4 py-4 font-bold text-rose-300 w-32">缺交數量</th>
                          <th className="px-4 py-4 font-normal text-left">未完成項目清單</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/50">
                        {trackerData.map(({ student, missingCount, missingList }) => (
                          <tr key={student.id} className={`transition-colors ${missingCount > 0 ? 'bg-rose-900/10 hover:bg-rose-900/20' : 'hover:bg-white/5'}`}>
                            <td className="px-4 py-4 text-slate-500 font-medium">{student.id}</td>
                            <td className="px-4 py-4 font-bold text-slate-200">{student.name}</td>
                            <td className="px-4 py-4">
                              {missingCount > 0 ? (
                                <span className="inline-block px-3 py-1 bg-rose-950/80 text-rose-400 border border-rose-500/50 rounded-full font-bold shadow-[0_0_10px_rgba(244,63,94,0.3)]">
                                  {missingCount} 項
                                </span>
                              ) : (
                                <span className="text-emerald-500/50 text-sm">全數完成</span>
                              )}
                            </td>
                            <td className="px-4 py-4 text-left font-medium text-rose-300/90 tracking-wide">
                              {missingCount > 0 ? missingList.join('、') : <span className="text-emerald-500/30">無缺交紀錄</span>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}

          {activeTab === 'external_scores' && (() => {
             return (
               <div className="bg-slate-900/60 backdrop-blur-xl rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.5)] border border-slate-700/50 overflow-hidden flex flex-col max-w-6xl mx-auto">
                 <div className="bg-fuchsia-950/30 p-4 border-b border-fuchsia-900/50">
                    <p className="text-fuchsia-300 text-sm font-normal tracking-wide">此區專供同步外部觀測站的大考數據。輸入的數值會直接納入全域排名系統與最終報告。</p>
                 </div>
                 <div className="overflow-x-auto custom-scrollbar">
                   <table className="w-full text-center border-collapse whitespace-nowrap">
                     <thead>
                       <tr className="bg-slate-950/90 border-b border-slate-800 text-slate-300 tracking-widest">
                         <th rowSpan="2" className="px-4 py-4 font-normal w-16 sticky left-0 bg-slate-950/90 z-20 shadow-[1px_0_0_0_#334155]">座號</th>
                         <th rowSpan="2" className="px-4 py-4 font-normal w-24 sticky left-[64px] bg-slate-950/90 z-20 shadow-[1px_0_0_0_#334155]">姓名</th>
                         {externalSubjects.map(sub => (
                           <th colSpan="4" key={sub.id} className="px-4 py-3 font-bold text-cyan-300 border-l border-slate-800 bg-slate-900/80">
                             {sub.name}
                           </th>
                         ))}
                       </tr>
                       <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-400 text-sm">
                         {externalSubjects.map(sub => (
                           <React.Fragment key={`${sub.id}_headers`}>
                             <th className="px-2 py-2 font-normal border-l border-slate-800">期中考</th>
                             <th className="px-2 py-2 font-bold text-indigo-300 bg-indigo-950/50 border-l border-slate-800">期中總成績</th>
                             <th className="px-2 py-2 font-normal border-l border-slate-800">期末考</th>
                             <th className="px-2 py-2 font-bold text-emerald-300 bg-emerald-950/50 border-l border-slate-800">學期總成績</th>
                           </React.Fragment>
                         ))}
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-800/50">
                       {students.map(student => (
                         <tr key={student.id} className="hover:bg-white/5 transition-colors">
                           <td className="px-4 py-3 text-slate-500 font-medium sticky left-0 bg-slate-900/90 z-10 shadow-[1px_0_0_0_#334155] backdrop-blur-md">{student.id}</td>
                           <td className="px-4 py-3 font-bold text-slate-200 sticky left-[64px] bg-slate-900/90 z-10 shadow-[1px_0_0_0_#334155] backdrop-blur-md">{student.name}</td>
                           {externalSubjects.map(extSub => {
                             const grades = student.grades[authState.semester]?.[extSub.id] || {};
                             return (
                               <React.Fragment key={`${student.id}_${extSub.id}`}>
                                 <td className="px-2 py-3 border-l border-slate-800">
                                   <input type="number" min="0" max="100" value={grades['midtermExam'] ?? ''} onChange={(e) => handleGradeChange(student.id, extSub.id, 'midtermExam', e.target.value)} className="w-20 px-2 py-1.5 text-center font-bold text-cyan-200 bg-slate-800/50 border border-slate-700 rounded focus:border-cyan-400 focus:ring-1 outline-none mx-auto block transition-all" />
                                 </td>
                                 <td className="px-2 py-3 border-l border-slate-800 bg-indigo-900/20">
                                   <input type="number" min="0" max="100" value={grades['midtermTotal'] ?? ''} onChange={(e) => handleGradeChange(student.id, extSub.id, 'midtermTotal', e.target.value)} className="w-20 px-2 py-1.5 text-center font-bold text-indigo-300 bg-slate-900 border border-indigo-800 rounded focus:border-indigo-400 outline-none mx-auto block shadow-inner" />
                                 </td>
                                 <td className="px-2 py-3 border-l border-slate-800">
                                   <input type="number" min="0" max="100" value={grades['finalExam'] ?? ''} onChange={(e) => handleGradeChange(student.id, extSub.id, 'finalExam', e.target.value)} className="w-20 px-2 py-1.5 text-center font-bold text-cyan-200 bg-slate-800/50 border border-slate-700 rounded focus:border-cyan-400 focus:ring-1 outline-none mx-auto block transition-all" />
                                 </td>
                                 <td className="px-2 py-3 border-l border-slate-800 bg-emerald-900/20">
                                   <input type="number" min="0" max="100" value={grades['semesterTotal'] ?? ''} onChange={(e) => handleGradeChange(student.id, extSub.id, 'semesterTotal', e.target.value)} className="w-20 px-2 py-1.5 text-center font-bold text-emerald-300 bg-slate-900 border border-emerald-800 rounded focus:border-emerald-400 outline-none mx-auto block shadow-inner" />
                                 </td>
                               </React.Fragment>
                             );
                           })}
                         </tr>
                       ))}
                     </tbody>
                   </table>
                 </div>
               </div>
             );
          })()}

          {activeTab === 'ranking' && (() => {
            const { rankedTotal, rankedProgress, currentPeriod, prevPeriod, PERIODS } = calculateRanking();
            return (
              <div className="max-w-6xl mx-auto space-y-8">
                
                <div className="flex flex-wrap gap-3 bg-slate-900/60 backdrop-blur-xl p-4 rounded-xl shadow-lg border border-slate-700/50 justify-center">
                  {PERIODS.map(p => (
                    <button key={p.id} onClick={() => setRankingPeriodId(p.id)} className={`px-4 py-2 rounded-lg font-bold text-sm transition-all duration-300 border ${rankingPeriodId === p.id ? 'border-amber-400 bg-amber-900/40 text-amber-200 shadow-[0_0_15px_rgba(251,191,36,0.4)] transform scale-105' : 'border-slate-700 text-slate-400 hover:border-amber-600/50 hover:bg-slate-800'}`}>
                      {p.name}
                    </button>
                  ))}
                </div>

                <div className="bg-gradient-to-r from-indigo-900/40 to-blue-900/40 border-l-4 border-indigo-400 p-4 rounded flex items-start shadow-sm backdrop-blur-md">
                  <Trophy className="w-6 h-6 mr-3 mt-0.5 text-indigo-300 flex-shrink-0 drop-shadow-[0_0_8px_rgba(165,180,252,0.8)]" />
                  <div>
                    <h4 className="font-bold text-indigo-200 text-lg tracking-wider">目前檢視：{currentPeriod.name} 躍遷狀態</h4>
                    <p className="text-sm mt-1 text-indigo-300/80">自動加總核心+外圍觀測站的【原始卷面分數】進行排序。<br/>躍遷獎判斷：以 {currentPeriod.name} 總量，減去 {prevPeriod ? `【${prevPeriod.name}】` : '【無前次紀錄】'}，取能量提升最多前六名。</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-slate-900/60 backdrop-blur-xl rounded-xl shadow-2xl border border-indigo-500/30 overflow-hidden">
                    <div className="bg-indigo-950/80 p-4 font-bold text-indigo-200 text-center text-lg flex justify-center items-center border-b border-indigo-500/50 tracking-widest">
                      <Sparkles className="w-5 h-5 mr-2 text-indigo-400" /> 全域總分排名
                    </div>
                    <div className="p-0 max-h-[600px] overflow-y-auto custom-scrollbar">
                      <table className="w-full text-center">
                        <thead className="bg-slate-950/90 sticky top-0 text-sm text-indigo-400/80 shadow-[0_1px_0_0_rgba(99,102,241,0.2)] z-10">
                          <tr><th className="py-3 px-4">順位</th><th className="py-3 px-4 text-left">航員識別</th><th className="py-3 px-4">總能量</th></tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                          {rankedTotal.map(r => (
                            <tr key={r.student.id} className="hover:bg-indigo-900/20 transition-colors">
                              <td className="py-3 px-4">
                                {r.rank === 1 ? <span className="inline-block px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/50 rounded-full font-bold shadow-[0_0_10px_rgba(251,191,36,0.3)]">1</span> :
                                 r.rank === 2 ? <span className="inline-block px-3 py-1 bg-slate-300/20 text-slate-300 border border-slate-400/50 rounded-full font-bold">2</span> :
                                 r.rank === 3 ? <span className="inline-block px-3 py-1 bg-orange-500/20 text-orange-300 border border-orange-500/50 rounded-full font-bold">3</span> :
                                 <span className="font-bold text-slate-500">{r.rank}</span>}
                              </td>
                              <td className="py-3 px-4 text-left font-medium text-slate-200">{r.student.id} {r.student.name}</td>
                              <td className="py-3 px-4 font-bold text-cyan-300 text-lg text-shadow-glow">{r.total}</td>
                            </tr>
                          ))}
                          {rankedTotal.length === 0 && <tr><td colSpan="3" className="py-12 text-slate-600">無可用數據</td></tr>}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="bg-slate-900/60 backdrop-blur-xl rounded-xl shadow-2xl border-2 border-amber-500/40 overflow-hidden transform hover:-translate-y-1 transition-transform relative">
                    <div className="bg-gradient-to-r from-amber-900/60 to-orange-900/60 p-4 font-bold text-amber-200 text-center text-lg flex items-center justify-center border-b border-amber-500/50 tracking-widest shadow-inner">
                      <TrendingUp className="w-6 h-6 mr-2 drop-shadow-[0_0_5px_rgba(251,191,36,0.8)]" /> 躍遷突破榜 (進步獎)
                    </div>
                    {prevPeriod ? (
                      <div className="p-0 max-h-[600px] overflow-y-auto custom-scrollbar">
                        <table className="w-full text-center">
                          <thead className="bg-slate-950/90 sticky top-0 text-sm text-amber-500/80 shadow-[0_1px_0_0_rgba(245,158,11,0.2)] z-10">
                            <tr><th className="py-3 px-4">級別</th><th className="py-3 px-4">突破者</th><th className="py-3 px-4 text-right">能量增幅</th></tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/50">
                            {rankedProgress.map(r => (
                              <tr key={r.student.id} className={`hover:bg-amber-900/20 transition-colors ${r.rank === 1 ? 'bg-amber-500/10' : ''}`}>
                                <td className="py-4 px-4">
                                  {r.rank === 1 ? <Medal className="w-8 h-8 mx-auto text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]" /> : 
                                   r.rank === 2 ? <Medal className="w-7 h-7 mx-auto text-slate-300 drop-shadow-[0_0_5px_rgba(203,213,225,0.5)]" /> : 
                                   r.rank === 3 ? <Medal className="w-6 h-6 mx-auto text-orange-400 drop-shadow-[0_0_5px_rgba(251,146,60,0.5)]" /> : 
                                   <span className="font-bold text-slate-500">Lv {r.rank}</span>}
                                </td>
                                <td className="py-4 px-4 font-bold text-lg text-slate-200">{r.student.name}</td>
                                <td className="py-4 px-4 font-bold text-pink-400 text-xl text-right text-shadow-glow">+{r.progress}</td>
                              </tr>
                            ))}
                            {rankedProgress.length === 0 && <tr><td colSpan="3" className="py-16 text-slate-600 flex flex-col items-center"><TrendingUp className="w-12 h-12 mb-3 text-slate-700"/>尚未偵測到躍遷能量</td></tr>}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-64 text-slate-500 p-8 text-center bg-slate-950/50">
                        <AlertCircle className="w-12 h-12 mb-4 text-slate-600" />
                        <p className="font-bold text-lg mb-2 text-slate-400">缺乏對照座標</p>
                        <p className="text-sm text-slate-500">此階段為起始點，無法計算躍遷增幅。</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {activeSubject && !['settings', 'export', 'backup', 'ranking', 'external_scores', 'missing_tracker'].includes(activeTab) && (
            <div className="bg-slate-900/60 backdrop-blur-xl rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.5)] border border-slate-700/50 overflow-hidden flex flex-col">
              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left border-collapse whitespace-nowrap">
                  <thead>
                    <tr className="bg-slate-950/80 border-b border-slate-700 text-indigo-300 tracking-widest">
                      <th className="px-4 py-4 font-normal text-center w-16 sticky left-0 bg-slate-950/90 z-10 shadow-[1px_0_0_0_#334155]">座號</th>
                      <th className="px-4 py-4 font-normal w-24 sticky left-[64px] bg-slate-950/90 z-10 shadow-[1px_0_0_0_#334155]">姓名</th>
                      
                      {activeColumns.map((col, idx) => (
                        <th key={col.colId} className="px-2 py-3 font-normal text-center text-sm border-l border-slate-800 relative group min-w-[120px]">
                          <div className="flex items-center justify-center space-x-1.5 w-full">
                            <button onClick={() => handleMoveColumn(activeSubject.id, activeSubTab, idx, -1)} disabled={idx === 0} className="text-slate-600 hover:text-cyan-400 disabled:opacity-30 disabled:hover:text-slate-600 p-0.5 rounded transition-colors"><ArrowLeft className="w-3 h-3" /></button>
                            <span className="flex-1 text-center font-bold text-slate-200">{col.name}</span>
                            <button onClick={() => handleMoveColumn(activeSubject.id, activeSubTab, idx, 1)} disabled={idx === activeColumns.length - 1} className="text-slate-600 hover:text-cyan-400 disabled:opacity-30 disabled:hover:text-slate-600 p-0.5 rounded transition-colors"><ArrowRight className="w-3 h-3" /></button>
                            <button onClick={() => handleEditColumnName(activeSubject.id, activeSubTab, col.colId, col.name)} className="text-slate-600 hover:text-cyan-400 transition-colors"><Edit2 className="w-3 h-3" /></button>
                          </div>
                          
                          <div className="mt-1 flex justify-center">
                            <select
                              value={col.subType}
                              onChange={(e) => handleChangeColumnSubType(activeSubject.id, activeSubTab, col.colId, e.target.value)}
                              className="bg-indigo-900/40 text-indigo-300 border border-indigo-700/50 px-2 py-0.5 rounded-full text-xs font-bold outline-none cursor-pointer hover:bg-indigo-800/60 hover:text-cyan-200 transition-colors text-center appearance-none shadow-inner"
                              style={{ textAlignLast: 'center' }}
                            >
                              {activeSubTab === 'exams' ? (
                                <><option value="midterm" className="bg-slate-800">期中考</option><option value="final" className="bg-slate-800">期末考</option><option value="midQuiz" className="bg-slate-800">期中平時小考</option><option value="finQuiz" className="bg-slate-800">期末平時小考</option></>
                              ) : (
                                <><option value="midAssign" className="bg-slate-800">期中作業</option><option value="finAssign" className="bg-slate-800">期末作業</option><option value="midAttitude" className="bg-slate-800">期中學習態度</option><option value="finAttitude" className="bg-slate-800">期末學習態度</option></>
                              )}
                            </select>
                          </div>
                          
                          <button onClick={() => handleDeleteColumn(activeSubject.id, activeSubTab, col.colId)} className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-pink-500 hover:text-pink-400 transition-opacity" title="抹除此節點"><Trash2 className="w-3 h-3" /></button>
                        </th>
                      ))}

                      <th className="px-4 py-4 text-center border-l border-slate-800 bg-slate-950/50 min-w-[200px]">
                        <div className="flex flex-col space-y-2 px-2">
                          <button onClick={() => handleAddColumn(activeSubject.id, activeSubTab)} className="text-xs font-bold text-cyan-400 hover:text-cyan-200 flex items-center justify-center w-full bg-cyan-950/30 border border-cyan-800/50 py-1.5 rounded transition-colors shadow-inner">
                            <Plus className="w-3 h-3 mr-1" /> 新增節點
                          </button>
                          <button onClick={() => handleBulkAddColumns(activeSubject.id, activeSubTab)} className="text-xs font-bold text-fuchsia-400 hover:text-fuchsia-200 flex items-center justify-center w-full bg-fuchsia-950/30 border border-fuchsia-800/50 py-1.5 rounded transition-colors shadow-inner">
                            <Zap className="w-3 h-3 mr-1" /> 矩陣展開
                          </button>
                        </div>
                      </th>
                      
                      <th className="px-4 py-4 font-normal text-center text-indigo-300 border-l border-slate-800 bg-indigo-950/40 sticky right-24 shadow-[-1px_0_0_0_#334155] z-10 backdrop-blur-md">期中評估</th>
                      <th className="px-4 py-4 font-normal text-center text-emerald-300 border-l border-slate-800 bg-emerald-950/40 sticky right-0 shadow-[-1px_0_0_0_#334155] z-10 backdrop-blur-md">學期結算</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {students.map(student => {
                      const scores = getReportScores(student, activeSubject.id);
                      const midFailing = Number(scores.midtermTotal) < 60 && scores.midtermTotal !== '';
                      const semFailing = Number(scores.semesterTotal) < 60 && scores.semesterTotal !== '';

                      return (
                        <tr key={student.id} className="hover:bg-white/5 transition-colors">
                          <td className="px-4 py-3 text-center text-slate-500 font-medium sticky left-0 bg-slate-900/90 z-10 shadow-[1px_0_0_0_#334155] backdrop-blur-md">{student.id}</td>
                          <td className="px-4 py-3 font-bold text-slate-200 sticky left-[64px] bg-slate-900/90 z-10 shadow-[1px_0_0_0_#334155] backdrop-blur-md group-hover:bg-slate-800/90">{student.name}</td>
                          
                          {activeColumns.map(col => {
                            const val = student.grades[authState.semester]?.[activeSubject.id]?.[col.colId];
                            const isMissing = val === 0;
                            return (
                              <td key={col.colId} className="px-2 py-3 border-l border-slate-800/50">
                                <input 
                                  type="number" min="0" max="100" 
                                  value={val !== undefined ? val : ''} 
                                  onChange={(e) => handleGradeChange(student.id, activeSubject.id, col.colId, e.target.value)} 
                                  className={`w-20 px-2 py-2 text-center font-bold bg-slate-800/50 border border-slate-700 rounded focus:ring-1 outline-none block mx-auto transition-all ${isMissing ? 'text-rose-400 focus:border-rose-400 focus:ring-rose-400' : 'text-cyan-200 focus:border-cyan-400 focus:ring-cyan-400'}`} 
                                />
                              </td>
                            );
                          })}

                          <td className="border-l border-slate-800/50 bg-slate-950/30"></td>

                          <td className={`px-4 py-3 text-center font-bold text-lg border-l border-slate-800 sticky right-24 shadow-[-1px_0_0_0_#334155] z-10 backdrop-blur-md ${midFailing ? 'text-pink-400 bg-pink-950/20' : 'text-indigo-300 bg-indigo-900/10'}`}>{scores.midtermTotal}</td>
                          <td className={`px-4 py-3 text-center font-bold text-lg border-l border-slate-800 sticky right-0 shadow-[-1px_0_0_0_#334155] z-10 backdrop-blur-md ${semFailing ? 'text-pink-400 bg-pink-950/20' : 'text-emerald-300 bg-emerald-900/10'}`}>{scores.semesterTotal}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'export' && (
            <div className="max-w-5xl mx-auto">
              <div className="bg-indigo-950/50 border-l-4 border-indigo-400 p-4 rounded mb-6 flex items-start shadow-lg backdrop-blur-md border border-t-indigo-500/20 border-r-indigo-500/20 border-b-indigo-500/20">
                <FileText className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0 text-indigo-300" />
                <div>
                  <h4 className="font-bold text-indigo-200 tracking-wider">星際通訊列印模組</h4>
                  <p className="text-sm mt-1 text-indigo-300/80">精確勾選需包含在實體報告中的數據節點。設定完成後可啟動全息預覽，或直接產生實體 Word 檔案陣列。</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-1 space-y-4">
                  <div className="bg-slate-900/60 p-5 rounded-xl shadow-lg border border-slate-700/50 backdrop-blur-md">
                    <h3 className="font-bold text-cyan-300 mb-3 border-b border-slate-700 pb-2 tracking-widest text-sm">1. 核心觀測域</h3>
                    <div className="space-y-2">
                      {subjects.filter(s => !s.isExternal).map(sub => (
                        <label key={sub.id} className="flex items-center space-x-3 cursor-pointer group">
                          <input type="checkbox" checked={exportSelections.baseSubjects.includes(sub.id)} onChange={(e) => { if (e.target.checked) setExportSelections(prev => ({ ...prev, baseSubjects: [...prev.baseSubjects, sub.id] })); else setExportSelections(prev => ({ ...prev, baseSubjects: prev.baseSubjects.filter(id => id !== sub.id) })); }} className="w-4 h-4 text-cyan-500 bg-slate-800 border-slate-600 rounded focus:ring-cyan-500 focus:ring-offset-slate-900" />
                          <span className="text-slate-300 group-hover:text-cyan-300 transition-colors">{sub.name}</span>
                        </label>
                      ))}
                    </div>
                    <h3 className="font-bold text-cyan-300 mb-3 mt-5 border-b border-slate-700 pb-2 tracking-widest text-sm">外圍觀測域 (英/自)</h3>
                    <div className="space-y-2">
                      {subjects.filter(s => s.isExternal).map(sub => (
                        <label key={sub.id} className="flex items-center space-x-3 cursor-pointer group">
                          <input type="checkbox" checked={exportSelections.baseSubjects.includes(sub.id)} onChange={(e) => { if (e.target.checked) setExportSelections(prev => ({ ...prev, baseSubjects: [...prev.baseSubjects, sub.id] })); else setExportSelections(prev => ({ ...prev, baseSubjects: prev.baseSubjects.filter(id => id !== sub.id) })); }} className="w-4 h-4 text-cyan-500 bg-slate-800 border-slate-600 rounded focus:ring-cyan-500 focus:ring-offset-slate-900" />
                          <span className="text-slate-300 group-hover:text-cyan-300 transition-colors">{sub.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-900/60 p-5 rounded-xl shadow-lg border border-slate-700/50 backdrop-blur-md">
                    <h3 className="font-bold text-cyan-300 mb-3 border-b border-slate-700 pb-2 tracking-widest text-sm">2. 顯示節點</h3>
                    <div className="space-y-2">
                      {EXPORT_FIELDS.map(opt => (
                        <label key={opt.key} className="flex items-center space-x-3 cursor-pointer group">
                          <input type="checkbox" checked={exportOptions[opt.key] || false} onChange={(e) => setExportOptions(prev => ({ ...prev, [opt.key]: e.target.checked }))} className="w-4 h-4 text-cyan-500 bg-slate-800 border-slate-600 rounded focus:ring-cyan-500 focus:ring-offset-slate-900" />
                          <span className={`text-slate-300 group-hover:text-cyan-300 transition-colors ${['midtermTotal', 'semesterTotal'].includes(opt.key) ? 'font-bold text-indigo-300' : ''}`}>{opt.label}</span>
                        </label>
                      ))}
                    </div>
                    <h3 className="font-bold text-rose-300 mb-3 mt-5 border-b border-slate-700 pb-2 tracking-widest text-sm">特別標註</h3>
                    <label className="flex items-center space-x-3 cursor-pointer group">
                      <input type="checkbox" checked={exportOptions.showMissingRecords || false} onChange={(e) => setExportOptions(prev => ({ ...prev, showMissingRecords: e.target.checked }))} className="w-4 h-4 text-rose-500 bg-slate-800 border-slate-600 rounded focus:ring-rose-500 focus:ring-offset-slate-900" />
                      <span className="text-slate-300 group-hover:text-rose-300 transition-colors">附加缺交/缺考紀錄</span>
                    </label>
                  </div>

                  <div className="bg-slate-900/60 p-5 rounded-xl shadow-lg border border-slate-700/50 backdrop-blur-md">
                    <h3 className="font-bold text-cyan-300 mb-3 border-b border-slate-700 pb-2 tracking-widest text-sm">3. 全域雷達(組距表)</h3>
                    <select value={distributionTarget} onChange={(e) => setDistributionTarget(e.target.value)} className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded focus:ring-2 focus:ring-cyan-500 outline-none text-slate-200 font-medium">
                      <option value="none">關閉雷達</option>
                      <option value="midtermTotal">附上「期中」組距圖</option>
                      <option value="semesterTotal">附上「學期」組距圖</option>
                    </select>
                  </div>

                  <button onClick={handleAddExtraSubject} className="w-full py-3 bg-slate-800/50 hover:bg-slate-800 border border-dashed border-slate-600 text-cyan-400 rounded-lg flex items-center justify-center font-bold transition-colors shadow-inner">
                    <Plus className="w-5 h-5 mr-1" /> 新增外接訊號源
                  </button>

                  <div className="pt-4 flex flex-col space-y-3">
                    <button onClick={() => setPreview({ isOpen: true, studentId: 'all' })} className="w-full py-3 bg-indigo-900/50 border border-indigo-500/50 hover:bg-indigo-800/80 text-indigo-200 rounded-lg flex items-center justify-center font-bold transition-colors shadow-[0_0_15px_rgba(99,102,241,0.2)]">
                      <FileText className="w-5 h-5 mr-2" /> 全息報告預覽
                    </button>
                    <button onClick={handleExportWord} className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-lg flex items-center justify-center font-bold shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-transform active:scale-95">
                      <Download className="w-5 h-5 mr-2" /> 實體化匯出 (Word)
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-3">
                  <div className="bg-slate-900/60 p-6 rounded-xl shadow-lg border border-slate-700/50 min-h-[400px] backdrop-blur-md">
                    <h3 className="font-bold text-lg text-cyan-300 mb-4 flex items-center tracking-widest">
                      <Edit2 className="w-5 h-5 mr-2 text-cyan-500" /> 外接訊號手動輸入區
                    </h3>
                    
                    {extraSubjects.length === 0 ? (
                      <div className="text-center py-20 text-slate-500 bg-slate-950/30 rounded-lg border border-slate-800/50 border-dashed">
                        <p className="tracking-widest mb-2">未偵測到外接訊號。</p>
                        <p className="text-sm">若僅需匯出核心系統數據，請直接啟動左下角匯出程序。</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto custom-scrollbar">
                        <table className="w-full text-left border-collapse whitespace-nowrap">
                          <thead>
                            <tr className="bg-slate-950/80 border-b border-slate-700 text-slate-300">
                              <th className="px-4 py-3 font-normal text-center w-16 sticky left-0 bg-slate-950/90 shadow-[1px_0_0_0_#334155]">座號</th>
                              <th className="px-4 py-3 font-normal w-24 sticky left-[64px] bg-slate-950/90 shadow-[1px_0_0_0_#334155]">姓名</th>
                              {extraSubjects.map(ext => (
                                <th key={ext.id} className="px-4 py-3 font-normal text-center bg-indigo-950/50 border-l border-slate-800 text-indigo-300">
                                  {ext.name}
                                  <button onClick={() => { setExtraSubjects(prev => prev.filter(e => e.id !== ext.id)); const newGrades = {...extraGrades}; delete newGrades[ext.id]; setExtraGrades(newGrades); }} className="ml-2 text-pink-500 hover:text-pink-400 align-middle"><Trash2 className="w-4 h-4 inline"/></button>
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/50">
                            {students.map(student => (
                              <tr key={student.id} className="hover:bg-white/5 transition-colors">
                                <td className="px-4 py-2 text-center text-slate-500 sticky left-0 bg-slate-900/90 shadow-[1px_0_0_0_#334155] backdrop-blur-md">{student.id}</td>
                                <td className="px-4 py-2 font-bold text-slate-200 sticky left-[64px] bg-slate-900/90 shadow-[1px_0_0_0_#334155] backdrop-blur-md">{student.name}</td>
                                {extraSubjects.map(ext => (
                                  <td key={ext.id} className="px-2 py-2 border-l border-slate-800/50">
                                    <input type="number" min="0" max="100" value={extraGrades[ext.id]?.[student.id] || ''} onChange={(e) => handleExtraGradeChange(ext.id, student.id, e.target.value)} className="w-24 px-2 py-1.5 text-center font-bold text-cyan-200 bg-slate-800/50 border border-indigo-100 rounded focus:ring-1 focus:ring-cyan-400 outline-none mx-auto block transition-all" placeholder="分數" />
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* == 3. 系統與科目設定視圖 (僅限 Admin) == */}
          {activeTab === 'settings' && authState.role === 'admin' && (
            <div className="max-w-5xl mx-auto space-y-6">
              <div className="flex justify-between items-center bg-slate-900/60 backdrop-blur-md p-4 rounded-xl shadow-lg border border-slate-700/50">
                <h2 className="text-xl font-bold text-cyan-300 flex items-center tracking-widest text-shadow-glow">
                  <BookOpen className="w-6 h-6 mr-3 text-cyan-500" />
                  矩陣變數配置
                </h2>
                <button onClick={handleAddSubject} className="flex items-center px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-sm font-bold rounded-lg transition-colors shadow-[0_0_15px_rgba(6,182,212,0.4)]">
                  <Plus className="w-4 h-4 mr-1" /> 初始化新觀測區
                </button>
              </div>

              {subjects.filter(s => !s.isExternal).map((subject, index) => {
                const wMid = subject.weights?.midterm || { exam: 0, quiz: 0, assign: 0, attitude: 0 };
                const wSem = subject.weights?.semester || { midExam: 0, finExam: 0, midQuiz: 0, finQuiz: 0, midAssign: 0, finAssign: 0, attitude: 0 };
                const totalMidW = Number(wMid.exam || 0) + Number(wMid.quiz || 0) + Number(wMid.assign || 0) + Number(wMid.attitude || 0);
                const totalSemW = Number(wSem.midExam || 0) + Number(wSem.finExam || 0) + Number(wSem.midQuiz || 0) + Number(wSem.finQuiz || 0) + Number(wSem.midAssign || 0) + Number(wSem.finAssign || 0) + Number(wSem.attitude || 0);

                return (
                  <div key={subject.id} className="bg-slate-900/60 backdrop-blur-md rounded-xl shadow-xl border border-slate-700/50 overflow-hidden group">
                    <div className="px-6 py-4 bg-slate-950/80 border-b border-slate-800 flex justify-between items-center relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-full bg-gradient-to-l from-indigo-900/20 to-transparent pointer-events-none"></div>
                      <div className="flex items-center space-x-4 relative z-10">
                        <div className="flex flex-col space-y-1">
                          <button onClick={() => moveSubject(index, -1)} disabled={index === 0} className="p-1 rounded text-slate-500 hover:bg-slate-700 hover:text-cyan-400 disabled:opacity-30 transition-colors"><ArrowUp className="w-4 h-4" /></button>
                          <button onClick={() => moveSubject(index, 1)} disabled={index === subjects.filter(s => !s.isExternal).length - 1} className="p-1 rounded text-slate-500 hover:bg-slate-700 hover:text-cyan-400 disabled:opacity-30 transition-colors"><ArrowDown className="w-4 h-4" /></button>
                        </div>
                        <h3 className="text-xl font-bold text-white tracking-wider">{subject.name}</h3>
                      </div>
                      <div className="flex space-x-2 relative z-10">
                        <button onClick={() => handleEditSubject(subject.id, subject.name)} className="flex items-center px-3 py-1.5 border border-slate-600 text-slate-300 rounded hover:bg-slate-800 hover:border-cyan-500/50 font-medium text-sm transition-all"><Edit2 className="w-4 h-4 mr-1" /> 重命名</button>
                        <button onClick={() => handleDeleteSubject(subject.id)} className="flex items-center px-3 py-1.5 border border-pink-900/50 text-pink-400 bg-pink-950/20 rounded hover:bg-pink-900/40 font-medium text-sm transition-all"><Trash2 className="w-4 h-4 mr-1" /> 解構模組</button>
                      </div>
                    </div>
                    
                    <div className="p-6 relative">
                      <div className="mb-8">
                        <div className="flex items-center justify-between mb-4 border-b border-slate-700/50 pb-2">
                          <h4 className="font-bold text-cyan-300 text-sm tracking-widest text-shadow-glow">【期中引擎】能量配比</h4>
                          <span className={`px-3 py-1 text-sm font-bold rounded-full shadow-inner ${totalMidW === 100 ? 'bg-emerald-900/40 text-emerald-400 border border-emerald-500/30' : 'bg-amber-900/40 text-amber-400 border border-amber-500/30'}`}>
                            期中輸出: {totalMidW}% {totalMidW === 100 ? '' : '⚠️異常'}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {[ { key: 'exam', label: '期中考' }, { key: 'quiz', label: '期中平時小考' }, { key: 'assign', label: '期中作業' }, { key: 'attitude', label: '期中學習態度' } ].map(cat => (
                            <div key={cat.key} className="bg-slate-950/50 p-4 rounded-lg border border-slate-700/50 flex flex-col items-center hover:border-cyan-500/50 transition-colors">
                              <label className="text-xs font-semibold text-slate-400 mb-3 tracking-wider">{cat.label}</label>
                              <div className="flex items-center">
                                <input type="number" min="0" max="100" value={wMid[cat.key] || 0} onChange={(e) => handleSubjectWeightChange(subject.id, 'midterm', cat.key, e.target.value)} className="w-20 px-2 py-1.5 text-center font-bold text-cyan-300 bg-slate-800/80 border border-slate-600 rounded focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-all shadow-inner" />
                                <span className="ml-2 text-slate-500 font-medium">%</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-4 border-b border-slate-700/50 pb-2">
                          <h4 className="font-bold text-fuchsia-300 text-sm tracking-widest text-shadow-glow">【期末 / 學期引擎】能量配比</h4>
                          <span className={`px-3 py-1 text-sm font-bold rounded-full shadow-inner ${totalSemW === 100 ? 'bg-emerald-900/40 text-emerald-400 border border-emerald-500/30' : 'bg-amber-900/40 text-amber-400 border border-amber-500/30'}`}>
                            學期輸出: {totalSemW}% {totalSemW === 100 ? '' : '⚠️異常'}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-7 gap-3">
                          {[ { key: 'midExam', label: '期中考' }, { key: 'finExam', label: '期末考' }, { key: 'midQuiz', label: '期中平時小考' }, { key: 'finQuiz', label: '期末平時小考' }, { key: 'midAssign', label: '期中作業' }, { key: 'finAssign', label: '期末作業' }, { key: 'attitude', label: '學習態度' } ].map(cat => (
                            <div key={cat.key} className="bg-slate-950/50 p-2 rounded-lg border border-slate-700/50 flex flex-col items-center hover:border-fuchsia-500/50 transition-colors">
                              <label className="text-xs font-semibold text-slate-400 mb-2 whitespace-nowrap tracking-wider">{cat.label}</label>
                              <div className="flex items-center">
                                <input type="number" min="0" max="100" value={wSem[cat.key] || 0} onChange={(e) => handleSubjectWeightChange(subject.id, 'semester', cat.key, e.target.value)} className="w-14 px-1 py-1.5 text-center font-bold text-fuchsia-300 bg-slate-800/80 border border-slate-600 rounded focus:ring-1 focus:ring-fuchsia-500 focus:border-fuchsia-500 outline-none transition-all shadow-inner" />
                                <span className="ml-1 text-slate-500 font-medium text-xs">%</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'backup' && authState.role === 'admin' && (
            <div className="max-w-3xl mx-auto space-y-8">
              <div className="bg-slate-900/60 backdrop-blur-md rounded-xl shadow-lg border border-slate-700/50 overflow-hidden">
                <div className="px-6 py-4 bg-slate-950/80 border-b border-slate-800 flex items-center">
                  <Database className="w-6 h-6 mr-3 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                  <h2 className="text-xl font-bold text-white tracking-widest">黑盒子：實體化備份</h2>
                </div>
                <div className="p-6 space-y-6">
                  <p className="text-slate-400 text-sm tracking-wide leading-relaxed">下載星系內所有航員參數、觀測值與環境變數至本地終端。在發生時空亂流時，可隨時將備份資料反向注入以恢復原狀。</p>
                  <div className="grid grid-cols-2 gap-6">
                    <button onClick={handleExportJSON} className="flex flex-col items-center justify-center p-8 bg-slate-800/40 border border-slate-600 border-dashed rounded-xl hover:bg-slate-800 hover:border-cyan-500/50 transition-all group">
                      <Download className="w-10 h-10 text-cyan-500 mb-3 group-hover:scale-110 group-hover:drop-shadow-[0_0_10px_rgba(6,182,212,0.8)] transition-all" />
                      <span className="font-bold text-cyan-200 text-lg tracking-wider">輸出黑盒子 (JSON)</span>
                    </button>
                    <button onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center justify-center p-8 bg-slate-800/40 border border-slate-600 border-dashed rounded-xl hover:bg-slate-800 hover:border-fuchsia-500/50 transition-all group">
                      <Upload className="w-10 h-10 text-fuchsia-500 mb-3 group-hover:scale-110 group-hover:drop-shadow-[0_0_10px_rgba(217,70,239,0.8)] transition-all" />
                      <span className="font-bold text-fuchsia-200 text-lg tracking-wider">載入黑盒子 (JSON)</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/60 backdrop-blur-md rounded-xl shadow-lg border border-slate-700/50 overflow-hidden">
                <div className="px-6 py-4 bg-slate-950/80 border-b border-slate-800 flex items-center">
                  <Lock className="w-6 h-6 mr-3 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                  <h2 className="text-xl font-bold text-white tracking-widest">安全防護牆協議</h2>
                </div>
                <div className="p-6">
                  <p className="text-slate-400 text-sm tracking-wide leading-relaxed mb-6">修改連線此終端機所需的密鑰。請注意，修改後點擊上方「雲端同步」即可儲存。</p>
                  <div className="space-y-6">
                    <div className="flex items-center p-4 bg-slate-950/50 rounded-lg border border-slate-800/80">
                      <div className="w-12 h-12 rounded-full bg-emerald-900/40 flex items-center justify-center flex-shrink-0 mr-5 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                        <Key className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div className="flex-1">
                        <label className="block text-sm font-bold text-emerald-200 mb-2 tracking-widest">主控管理員密鑰 (Level 1)</label>
                        <input type="text" value={credentials.admin || ''} onChange={(e) => setCredentials({ ...credentials, admin: e.target.value })} className="w-full px-4 py-2 bg-slate-800/80 border border-slate-600 rounded focus:ring-1 focus:ring-emerald-400 focus:border-emerald-400 outline-none text-emerald-300 font-mono tracking-[0.2em] transition-all shadow-inner" />
                      </div>
                    </div>
                    <div className="flex items-center p-4 bg-slate-950/50 rounded-lg border border-slate-800/80">
                      <div className="w-12 h-12 rounded-full bg-cyan-900/40 flex items-center justify-center flex-shrink-0 mr-5 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
                        <Key className="w-5 h-5 text-cyan-400" />
                      </div>
                      <div className="flex-1">
                        <label className="block text-sm font-bold text-cyan-200 mb-2 tracking-widest">觀測紀錄員密鑰 (Level 2)</label>
                        <input type="text" value={credentials.user || ''} onChange={(e) => setCredentials({ ...credentials, user: e.target.value })} className="w-full px-4 py-2 bg-slate-800/80 border border-slate-600 rounded focus:ring-1 focus:ring-cyan-400 focus:border-cyan-400 outline-none text-cyan-300 font-mono tracking-[0.2em] transition-all shadow-inner" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
      
      <style dangerouslySetInnerHTML={{__html: `
        .font-kai { font-family: 'BiauKai', 'DFKai-SB', 'Kaiti TC', 'KaiTi', '標楷體', serif; letter-spacing: 0.05em; }
        .custom-scrollbar::-webkit-scrollbar { width: 8px; height: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.5); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(51, 65, 85, 0.8); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(99, 102, 241, 0.8); }
        .text-shadow-glow { text-shadow: 0 0 10px currentColor; }
        .text-shadow-sm { text-shadow: 0 0 5px rgba(255,255,255,0.5); }
      `}} />
    </div>
  );
}