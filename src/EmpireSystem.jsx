import React, { useState, useMemo, useEffect, useRef } from 'react';
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, signInWithCustomToken, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot } from 'firebase/firestore';
import { 
  Users, Settings, Calendar as CalendarIcon, ClipboardList, Crown, 
  Brush, ChevronLeft, ChevronRight, UserPlus, ArrowRight, CheckCircle, 
  Clock, AlertCircle, Plus, Trash2, Shield, Map, UserCheck, UserX, 
  LogOut, Building2, Zap, Star, Lock, UserCircle, ShoppingBag, 
  TrendingUp, Sword, History, RotateCcw, Download, Upload,
  Shuffle, GripVertical, Send, RefreshCw, BookOpen, Target, Flame, Grid3X3, X,
  Smile, Ban, Skull, Sparkles, Cloud, CloudOff, KeyRound, Eye, EyeOff, XCircle, Palette
} from 'lucide-react';

// --- Firebase 初始化 ---
let app, auth, db, appId;
try {
  // 這是你專屬的 Firebase 金鑰設定
  const firebaseConfig = {
    apiKey: "AIzaSyBfAkqWN6O3JB95shGDrYv4rsw8FQufMZo",
    authDomain: "empire-system-kim.firebaseapp.com",
    projectId: "empire-system-kim",
    storageBucket: "empire-system-kim.firebasestorage.app",
    messagingSenderId: "939096357669",
    appId: "1:939096357669:web:9632537a419848f3a5b8cc",
    measurementId: "G-BE4NM908F4"
  };

  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  appId = 'empire-system-kim'; // 系統識別碼
  
} catch (e) {
  console.warn("Firebase 雲端初始化失敗:", e);
}

// --- 日期推算 Helper ---
const getNextWorkdayStr = (dateStr) => {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split('-');
  const dateObj = new Date(y, m - 1, d);
  const day = dateObj.getDay();
  if (day === 5) dateObj.setDate(dateObj.getDate() + 3); 
  else if (day === 6) dateObj.setDate(dateObj.getDate() + 2); 
  else dateObj.setDate(dateObj.getDate() + 1); 
  return `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;
};

// --- 固定的職業分支字典 ---
const JOB_GRAPH = {
  "初心者": { reqLv: 10, next: ["劍士", "服事", "魔法師", "弓箭手", "商人"] },
  "劍士": { reqLv: 20, next: ["騎士", "十字軍"] },
  "騎士": { reqLv: 30, next: ["騎士領主"] }, "騎士領主": { reqLv: 40, next: ["龍騎士"] }, "龍騎士": { reqLv: 50, next: ["龍騎爵士"] }, "龍騎爵士": { reqLv: 60, next: ["聖龍騎士"] }, "聖龍騎士": { reqLv: 70, next: ["神龍王騎士"] },
  "十字軍": { reqLv: 30, next: ["聖殿十字軍"] }, "聖殿十字軍": { reqLv: 40, next: ["皇家禁衛隊"] }, "皇家禁衛隊": { reqLv: 50, next: ["皇家聖衛隊"] }, "皇家聖衛隊": { reqLv: 60, next: ["帝國禁衛軍"] }, "帝國禁衛軍": { reqLv: 70, next: ["帝國總司令"] },
  "服事": { reqLv: 20, next: ["祭司", "武道家"] },
  "祭司": { reqLv: 30, next: ["神官"] }, "神官": { reqLv: 40, next: ["大主教"] }, "大主教": { reqLv: 50, next: ["樞機主教"] }, "樞機主教": { reqLv: 60, next: ["教宗"] }, "教宗": { reqLv: 70, next: ["教皇"] },
  "武道家": { reqLv: 30, next: ["武術宗師"] }, "武術宗師": { reqLv: 40, next: ["修羅"] }, "修羅": { reqLv: 50, next: ["聖裁者"] }, "聖裁者": { reqLv: 60, next: ["神裁者"] }, "神裁者": { reqLv: 70, next: ["神聖制裁者"] },
  "魔法師": { reqLv: 20, next: ["巫師", "賢者"] },
  "巫師": { reqLv: 30, next: ["魔導師"] }, "魔導師": { reqLv: 40, next: ["咒術師"] }, "咒術師": { reqLv: 50, next: ["禁咒魔導士"] }, "禁咒魔導士": { reqLv: 60, next: ["禁咒魔導王"] }, "禁咒魔導王": { reqLv: 70, next: ["神聖禁術師"] },
  "賢者": { reqLv: 30, next: ["智者"] }, "智者": { reqLv: 40, next: ["妖術師"] }, "妖術師": { reqLv: 50, next: ["元素支配者"] }, "元素支配者": { reqLv: 60, next: ["元素創造者"] }, "元素創造者": { reqLv: 70, next: ["神術師"] },
  "弓箭手": { reqLv: 20, next: ["獵人", "吟遊詩人"] },
  "獵人": { reqLv: 30, next: ["神射手"] }, "神射手": { reqLv: 40, next: ["遊俠"] }, "遊俠": { reqLv: 50, next: ["狩獵者"] }, "狩獵者": { reqLv: 60, next: ["風鷹狩獵者"] }, "風鷹狩獵者": { reqLv: 70, next: ["鵟鷹獵者"] },
  "吟遊詩人": { reqLv: 30, next: ["宮廷樂師"] }, "宮廷樂師": { reqLv: 40, next: ["天籟頌者"] }, "天籟頌者": { reqLv: 50, next: ["樂之精靈"] }, "樂之精靈": { reqLv: 60, next: ["皇舞者"] }, "皇舞者": { reqLv: 70, next: ["樂之舞靈"] },
  "商人": { reqLv: 20, next: ["鐵匠", "煉金術師"] },
  "鐵匠": { reqLv: 30, next: ["機械工匠"] }, "機械工匠": { reqLv: 40, next: ["機甲工匠"] }, "機甲工匠": { reqLv: 50, next: ["神工匠"] }, "神工匠": { reqLv: 60, next: ["創世工匠"] }, "創世工匠": { reqLv: 70, next: ["創世神"] },
  "煉金術師": { reqLv: 30, next: ["創造者"] }, "創造者": { reqLv: 40, next: ["基因學者"] }, "基因學者": { reqLv: 50, next: ["締造者"] }, "締造者": { reqLv: 60, next: ["生命締造者"] }, "生命締造者": { reqLv: 70, next: ["創造神"] }
};

const JOB_BRANCH_MAP = {
  "神皇": "神族",
  "初心者": "初心者",
  "劍士": "劍士系", "騎士": "劍士系", "騎士領主": "劍士系", "龍騎士": "劍士系", "龍騎爵士": "劍士系", "聖龍騎士": "劍士系", "神龍王騎士": "劍士系", "十字軍": "劍士系", "聖殿十字軍": "劍士系", "皇家禁衛隊": "劍士系", "皇家聖衛隊": "劍士系", "帝國禁衛軍": "劍士系", "帝國總司令": "劍士系",
  "服事": "服事系", "祭司": "服事系", "神官": "服事系", "大主教": "服事系", "樞機主教": "服事系", "教宗": "服事系", "教皇": "服事系", "武道家": "服事系", "武術宗師": "服事系", "修羅": "服事系", "聖裁者": "服事系", "神裁者": "服事系", "神聖制裁者": "服事系",
  "魔法師": "魔法師系", "巫師": "魔法師系", "魔導師": "魔法師系", "咒術師": "魔法師系", "禁咒魔導士": "魔法師系", "禁咒魔導王": "魔法師系", "神聖禁術師": "魔法師系", "賢者": "魔法師系", "智者": "魔法師系", "妖術師": "魔法師系", "元素支配者": "魔法師系", "元素創造者": "魔法師系", "神術師": "魔法師系",
  "弓箭手": "弓箭手系", "獵人": "弓箭手系", "神射手": "弓箭手系", "遊俠": "弓箭手系", "狩獵者": "弓箭手系", "風鷹狩獵者": "弓箭手系", "鵟鷹獵者": "弓箭手系", "吟遊詩人": "弓箭手系", "宮廷樂師": "弓箭手系", "天籟頌者": "弓箭手系", "樂之精靈": "弓箭手系", "皇舞者": "弓箭手系", "樂之舞靈": "弓箭手系",
  "商人": "商人系", "鐵匠": "商人系", "機械工匠": "商人系", "機甲工匠": "商人系", "神工匠": "商人系", "創世工匠": "商人系", "創世神": "商人系", "煉金術師": "商人系", "創造者": "商人系", "基因學者": "商人系", "締造者": "商人系", "生命締造者": "商人系", "創造神": "商人系"
};

const ALL_JOBS_LIST = Array.from(new Set(Object.keys(JOB_GRAPH).concat(Object.values(JOB_GRAPH).flatMap(v => v.next))));

const INITIAL_STUDENTS = [
  { id: 999, name: "神", points: 9999999, level: 999, exp: 0, totalExp: 0, job: "神皇", customAvatar: "神", rank: "SSS", duty: "創世", area: "天界", isDeprived: false, depriveEndDate: null, isOnLeave: false, amulets: 999, hwMedals: 999, claimedHwMedalLevels: [], lastHwMedalUseDate: null },
  { id: 1, name: "阿爾法", points: 1200, level: 1, exp: 45, totalExp: 45, job: "初心者", customAvatar: null, rank: "F", duty: "衛生總管", area: "走廊", isDeprived: false, depriveEndDate: null, isOnLeave: false, amulets: 0, hwMedals: 0, claimedHwMedalLevels: [], lastHwMedalUseDate: null },
];

const INITIAL_RULES = [
  { id: 1, label: "準時交作業", value: 10 },
  { id: 2, label: "打掃優良", value: 15 },
  { id: 3, label: "課堂表現優異", value: 20 },
];

const INITIAL_SHOP = [
  { id: 1, label: "免死金牌", price: 500 },
  { id: 2, label: "提早下課券", price: 300 },
];

const INITIAL_DUTIES = ["無職務", "衛生總管", "文書行政", "風紀委員", "聖殿維護", "班長"];
const INITIAL_AREAS = ["無區域", "走廊", "辦公室", "教室", "公共洗手間", "外操場"];

const INITIAL_JOB_NODES = [
  { id: 'j_god', name: '神皇', reqLv: 999, parentId: null },
  { id: 'j_0', name: '初心者', reqLv: 1, parentId: null },
  { id: 'j_1', name: '劍士', reqLv: 10, parentId: 'j_0' },
  { id: 'j_1_1', name: '騎士', reqLv: 20, parentId: 'j_1' },
  { id: 'j_1_1_1', name: '騎士領主', reqLv: 30, parentId: 'j_1_1' },
  { id: 'j_1_1_2', name: '龍騎士', reqLv: 40, parentId: 'j_1_1_1' },
  { id: 'j_1_1_3', name: '龍騎爵士', reqLv: 50, parentId: 'j_1_1_2' },
  { id: 'j_1_1_4', name: '聖龍騎士', reqLv: 60, parentId: 'j_1_1_3' },
  { id: 'j_1_1_5', name: '神龍王騎士', reqLv: 70, parentId: 'j_1_1_4' },
  { id: 'j_1_2', name: '十字軍', reqLv: 20, parentId: 'j_1' },
  { id: 'j_1_2_1', name: '聖殿十字軍', reqLv: 30, parentId: 'j_1_2' },
  { id: 'j_1_2_2', name: '皇家禁衛隊', reqLv: 40, parentId: 'j_1_2_1' },
  { id: 'j_1_2_3', name: '皇家聖衛隊', reqLv: 50, parentId: 'j_1_2_2' },
  { id: 'j_1_2_4', name: '帝國禁衛軍', reqLv: 60, parentId: 'j_1_2_3' },
  { id: 'j_1_2_5', name: '帝國總司令', reqLv: 70, parentId: 'j_1_2_4' },

  { id: 'j_2', name: '服事', reqLv: 10, parentId: 'j_0' },
  { id: 'j_2_1', name: '祭司', reqLv: 20, parentId: 'j_2' },
  { id: 'j_2_1_1', name: '神官', reqLv: 30, parentId: 'j_2_1' },
  { id: 'j_2_1_2', name: '大主教', reqLv: 40, parentId: 'j_2_1_1' },
  { id: 'j_2_1_3', name: '樞機主教', reqLv: 50, parentId: 'j_2_1_2' },
  { id: 'j_2_1_4', name: '教宗', reqLv: 60, parentId: 'j_2_1_3' },
  { id: 'j_2_1_5', name: '教皇', reqLv: 70, parentId: 'j_2_1_4' },
  { id: 'j_2_2', name: '武道家', reqLv: 20, parentId: 'j_2' },
  { id: 'j_2_2_1', name: '武術宗師', reqLv: 30, parentId: 'j_2_2' },
  { id: 'j_2_2_2', name: '修羅', reqLv: 40, parentId: 'j_2_2_1' },
  { id: 'j_2_2_3', name: '聖裁者', reqLv: 50, parentId: 'j_2_2_2' },
  { id: 'j_2_2_4', name: '神裁者', reqLv: 60, parentId: 'j_2_2_3' },
  { id: 'j_2_2_5', name: '神聖制裁者', reqLv: 70, parentId: 'j_2_2_4' },

  { id: 'j_3', name: '魔法師', reqLv: 10, parentId: 'j_0' },
  { id: 'j_3_1', name: '巫師', reqLv: 20, parentId: 'j_3' },
  { id: 'j_3_1_1', name: '魔導師', reqLv: 30, parentId: 'j_3_1' },
  { id: 'j_3_1_2', name: '咒術師', reqLv: 40, parentId: 'j_3_1_1' },
  { id: 'j_3_1_3', name: '禁咒魔導士', reqLv: 50, parentId: 'j_3_1_2' },
  { id: 'j_3_1_4', name: '禁咒魔導王', reqLv: 60, parentId: 'j_3_1_3' },
  { id: 'j_3_1_5', name: '神聖禁術師', reqLv: 70, parentId: 'j_3_1_4' },
  { id: 'j_3_2', name: '賢者', reqLv: 20, parentId: 'j_3' },
  { id: 'j_3_2_1', name: '智者', reqLv: 30, parentId: 'j_3_2' },
  { id: 'j_3_2_2', name: '妖術師', reqLv: 40, parentId: 'j_3_2_1' },
  { id: 'j_3_2_3', name: '元素支配者', reqLv: 50, parentId: 'j_3_2_2' },
  { id: 'j_3_2_4', name: '元素創造者', reqLv: 60, parentId: 'j_3_2_3' },
  { id: 'j_3_2_5', name: '神術師', reqLv: 70, parentId: 'j_3_2_4' },

  { id: 'j_4', name: '弓箭手', reqLv: 10, parentId: 'j_0' },
  { id: 'j_4_1', name: '獵人', reqLv: 20, parentId: 'j_4' },
  { id: 'j_4_1_1', name: '神射手', reqLv: 30, parentId: 'j_4_1' },
  { id: 'j_4_1_2', name: '遊俠', reqLv: 40, parentId: 'j_4_1_1' },
  { id: 'j_4_1_3', name: '狩獵者', reqLv: 50, parentId: 'j_4_1_2' },
  { id: 'j_4_1_4', name: '風鷹狩獵者', reqLv: 60, parentId: 'j_4_1_3' },
  { id: 'j_4_1_5', name: '鵟鷹獵者', reqLv: 70, parentId: 'j_4_1_4' },
  { id: 'j_4_2', name: '吟遊詩人', reqLv: 20, parentId: 'j_4' },
  { id: 'j_4_2_1', name: '宮廷樂師', reqLv: 30, parentId: 'j_4_2' },
  { id: 'j_4_2_2', name: '天籟頌者', reqLv: 40, parentId: 'j_4_2_1' },
  { id: 'j_4_2_3', name: '樂之精靈', reqLv: 50, parentId: 'j_4_2_2' },
  { id: 'j_4_2_4', name: '皇舞者', reqLv: 60, parentId: 'j_4_2_3' },
  { id: 'j_4_2_5', name: '樂之舞靈', reqLv: 70, parentId: 'j_4_2_4' },

  { id: 'j_5', name: '商人', reqLv: 10, parentId: 'j_0' },
  { id: 'j_5_1', name: '鐵匠', reqLv: 20, parentId: 'j_5' },
  { id: 'j_5_1_1', name: '機械工匠', reqLv: 30, parentId: 'j_5_1' },
  { id: 'j_5_1_2', name: '機甲工匠', reqLv: 40, parentId: 'j_5_1_1' },
  { id: 'j_5_1_3', name: '神工匠', reqLv: 50, parentId: 'j_5_1_2' },
  { id: 'j_5_1_4', name: '創世工匠', reqLv: 60, parentId: 'j_5_1_3' },
  { id: 'j_5_1_5', name: '創世神', reqLv: 70, parentId: 'j_5_1_4' },
  { id: 'j_5_2', name: '煉金術師', reqLv: 20, parentId: 'j_5' },
  { id: 'j_5_2_1', name: '創造者', reqLv: 30, parentId: 'j_5_2' },
  { id: 'j_5_2_2', name: '基因學者', reqLv: 40, parentId: 'j_5_2_1' },
  { id: 'j_5_2_3', name: '締造者', reqLv: 50, parentId: 'j_5_2_2' },
  { id: 'j_5_2_4', name: '生命締造者', reqLv: 60, parentId: 'j_5_2_3' },
  { id: 'j_5_2_5', name: '創造神', reqLv: 70, parentId: 'j_5_2_4' },
];

const INITIAL_JOB_ICONS = {
  "神皇": "神",
  "初心者": "🍄", "劍士": "🗡️", "服事": "✝️", "魔法師": "🪄", "弓箭手": "🏹", "商人": "💰",
  "騎士": "🛡️", "十字軍": "🛡️", "巫師": "🔮", "賢者": "📖", "獵人": "🦅", "吟遊詩人": "🎵", "鐵匠": "🛠️", "煉金術師": "🧪"
};

const AVAILABLE_ICONS = [
  '🍄', '🗡️', '🪄', '🏹', '🛡️', '🔮', '🎯', '⚔️', '👑', '🦅', 
  '🔥', '💧', '🌿', '⚡', '🌟', '🌙', '☀️', '🐾', '🐉', '💀', 
  '✝️', '🎵', '🛠️', '🧬', '⚙️', '⚓', '💎', '🩸', '👁️', '🦇', '💰', '📖', '🧪', '👻', '🤖', '👽',
  '🦊', '🐺', '🦄', '🐍', '🦋', '🌹', '❄️', '🪓', '🗝️', '📜',
  '🐱', '🐰', '🧝', '🧙', '🥷', '🤴', '👸', '神'
];

const INITIAL_PASSWORDS = {
  admin: '760926',
  monitor: '88224466',
  hygiene: '60130',
  boss: '01234'
};

const App = () => {
  // --- Firebase 狀態 ---
  const [user, setUser] = useState(null);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [pendingSave, setPendingSave] = useState(false); 

  // --- 防連點機制 ---
  const actionLocks = useRef({});

  // --- UI 與應用程式狀態管理 ---
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userMode, setUserMode] = useState(''); 
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [activeSystem, setActiveSystem] = useState('empire'); 
  const [activeSubPage, setActiveSubPage] = useState('roster'); 

  // --- 日期推算 Helper ---
  const todayObj = new Date();
  const todayStr = `${todayObj.getFullYear()}-${String(todayObj.getMonth() + 1).padStart(2, '0')}-${String(todayObj.getDate()).padStart(2, '0')}`;
  
  // --- 需持久化的核心數據 ---
  const [passwords, setPasswords] = useState(INITIAL_PASSWORDS);
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [rules, setRules] = useState(INITIAL_RULES);
  const [shopItems, setShopItems] = useState(INITIAL_SHOP);
  const [dutyList, setDutyList] = useState(INITIAL_DUTIES);
  const [areaList, setAreaList] = useState(INITIAL_AREAS);
  const [history, setHistory] = useState([]);
  
  const [holidays, setHolidays] = useState([]);
  
  const getNextWorkdayStrLocal = useMemo(() => (dateStr) => {
    if (!dateStr) return "";
    let dObj = new Date(dateStr);
    while (true) {
      dObj.setDate(dObj.getDate() + 1);
      const day = dObj.getDay();
      const localStr = `${dObj.getFullYear()}-${String(dObj.getMonth() + 1).padStart(2, '0')}-${String(dObj.getDate()).padStart(2, '0')}`;
      if (day !== 0 && day !== 6 && !holidays.includes(localStr)) {
        return localStr;
      }
    }
  }, [holidays]);

  const getPrevWorkdayStrLocal = useMemo(() => (dateStr) => {
    if (!dateStr) return "";
    let dObj = new Date(dateStr);
    while (true) {
      dObj.setDate(dObj.getDate() - 1);
      const day = dObj.getDay();
      const localStr = `${dObj.getFullYear()}-${String(dObj.getMonth() + 1).padStart(2, '0')}-${String(dObj.getDate()).padStart(2, '0')}`;
      if (day !== 0 && day !== 6 && !holidays.includes(localStr)) {
        return localStr;
      }
    }
  }, [holidays]);

  const prevWorkdayStr = useMemo(() => {
    let d = new Date(); 
    while (true) {
      d.setDate(d.getDate() - 1);
      const dayOfWeek = d.getDay();
      const str = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (dayOfWeek !== 0 && dayOfWeek !== 6 && !holidays.includes(str)) {
        return str;
      }
    }
  }, [holidays]);

  const [commissions, setCommissions] = useState([
    { id: 301, title: "魔法數學習題 P.10", date: prevWorkdayStr, exp: 50, points: 20, submissions: [], lateSubmissions: [], missingSubmissions: [], exemptSubmissions: [], submissionTimes: {}, settledStates: {}, corrections: [] }
  ]);
  const [subjugations, setSubjugations] = useState([]);
  const [specialQuests, setSpecialQuests] = useState([]); 
  const [deletedDerived, setDeletedDerived] = useState([]); 
  
  const [expRatio, setExpRatio] = useState(1.0);
  const [allClearBonus, setAllClearBonus] = useState(100);
  const [baseExpRequired, setBaseExpRequired] = useState(100); 
  const [expInflation, setExpInflation] = useState(1.2); 
  const [jobNodes, setJobNodes] = useState(INITIAL_JOB_NODES);
  const [jobIcons, setJobIcons] = useState(INITIAL_JOB_ICONS);
  const [identityConfig, setIdentityConfig] = useState({ hellThreshold: 0, vmaxThreshold: -500, depriveDays: 3 });
  const [skillConfig, setSkillConfig] = useState({ discountLv10: 5, expBoostLv20: 5 }); 
  
  const [commExpReward, setCommExpReward] = useState(50);
  const [commPointsReward, setCommPointsReward] = useState(20);
  const [commLateExpReward, setCommLateExpReward] = useState(30);
  const [commLatePointsReward, setCommLatePointsReward] = useState(10);
  const [commMissedPointsPenalty, setCommMissedPointsPenalty] = useState(10);
  const [subExpReward, setSubExpReward] = useState(30);
  const [subPointsReward, setSubPointsReward] = useState(10);
  const [specialExpReward, setSpecialExpReward] = useState(200);
  const [specialPointsReward, setSpecialPointsReward] = useState(100);
  
  const [hygieneConfig, setHygieneConfig] = useState({ cleanReward: 10, cleanPenalty: 10, brushReward: 5, brushPenalty: 5 });
  const [dailyHygiene, setDailyHygiene] = useState({});
  const [settledHygieneStates, setSettledHygieneStates] = useState({}); 
  const [hygieneDate, setHygieneDate] = useState(todayStr); 
  const [seatConfig, setSeatConfig] = useState({ rows: 5, cols: 6 });
  const [seatLayout, setSeatLayout] = useState({}); 

  // --- 暫存 UI 狀態 (不持久化) ---
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [bulkInput, setBulkInput] = useState("");
  const [bulkRuleInput, setBulkRuleInput] = useState("");
  const [bulkShopInput, setBulkShopInput] = useState("");
  const [bulkCommInput, setBulkCommInput] = useState("");
  const [bulkSubInput, setBulkSubInput] = useState("");
  const [bulkSpecialInput, setBulkSpecialInput] = useState("");
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [draggedIcon, setDraggedIcon] = useState(null);
  const [tempBonus, setTempBonus] = useState({}); 
  const [transfer, setTransfer] = useState({ from: '', to: '', amount: 0 });
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateDetails, setSelectedDateDetails] = useState(null);
  const [targetDate, setTargetDate] = useState(todayStr);
  const [filterDate, setFilterDate] = useState(todayStr); 
  const [rosterDate, setRosterDate] = useState(todayStr);
  const [ruleSelection, setRuleSelection] = useState([{ ruleId: '', count: 1 }, { ruleId: '', count: 1 }, { ruleId: '', count: 1 }]);
  const [shopSelection, setShopSelection] = useState([{ itemId: '', count: 1 }, { itemId: '', count: 1 }, { itemId: '', count: 1 }]);
  
  const [hwView, setHwView] = useState('daily'); 
  const [missingQueryStudent, setMissingQueryStudent] = useState('all');
  const [selectedLogs, setSelectedLogs] = useState([]); 

  const [hwSettleFeedback, setHwSettleFeedback] = useState({});
  const [modalConfig, setModalConfig] = useState({ isOpen: false, type: 'info', message: '', onConfirm: null });
  const [jobModalConfig, setJobModalConfig] = useState({ isOpen: false, studentId: null, availableJobs: [] });
  const [avatarModalConfig, setAvatarModalConfig] = useState({ isOpen: false, studentId: null });

  // 推算指定天數後的工作日
  const addWorkdaysLocal = useMemo(() => (startDateStr, days) => {
    let current = startDateStr;
    for(let i=0; i<days; i++) {
       current = getNextWorkdayStrLocal(current);
    }
    return current;
  }, [getNextWorkdayStrLocal]);

  // --- Firebase 載入與儲存 ---
  useEffect(() => {
    if (!auth) { setIsDataLoaded(true); return; }
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) await signInWithCustomToken(auth, __initial_auth_token);
        else await signInAnonymously(auth);
      } catch (e) {
        console.error("Firebase 登入失敗:", e);
        setIsDataLoaded(true);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !db) return;
    const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'classroomState', 'main');
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if(data.passwords) setPasswords({ admin: data.passwords.admin || '760926', monitor: data.passwords.monitor || '88224466', hygiene: data.passwords.hygiene || '60130', boss: data.passwords.boss || data.passwords.student || '01234' });
        
        setStudents((data.students || INITIAL_STUDENTS).map(s => ({
          ...s,
          claimedHwMedalLevels: s.claimedHwMedalLevels || (s.hasClaimedLv40Medal ? [40] : []),
          lastHwMedalUseDate: s.lastHwMedalUseDate || null,
          hwMedals: s.hwMedals || 0
        })));

        setRules(data.rules || INITIAL_RULES);
        setShopItems(data.shopItems || INITIAL_SHOP);
        setDutyList(data.dutyList || INITIAL_DUTIES);
        setAreaList(data.areaList || INITIAL_AREAS);
        setHistory(data.history || []);
        setCommissions(data.commissions || []);
        setSubjugations(data.subjugations || []);
        setSpecialQuests(data.specialQuests || []);
        if(data.deletedDerived) setDeletedDerived(data.deletedDerived);
        setHolidays(data.holidays || []);
        setExpRatio(data.expRatio ?? 1.0);
        setAllClearBonus(data.allClearBonus ?? 100);
        setBaseExpRequired(data.baseExpRequired ?? 100);
        setExpInflation(data.expInflation ?? 1.2);
        setJobNodes(data.jobNodes || INITIAL_JOB_NODES);
        setJobIcons(data.jobIcons || INITIAL_JOB_ICONS);
        
        setIdentityConfig({
           hellThreshold: data.identityConfig?.hellThreshold ?? 0,
           vmaxThreshold: data.identityConfig?.vmaxThreshold ?? -500,
           depriveDays: data.identityConfig?.depriveDays ?? 3
        });

        setSkillConfig(data.skillConfig || { discountLv10: 5, expBoostLv20: 5 });
        setCommExpReward(data.commExpReward ?? 50);
        setCommPointsReward(data.commPointsReward ?? 20);
        setCommLateExpReward(data.commLateExpReward ?? 30);
        setCommLatePointsReward(data.commLatePointsReward ?? 10);
        setCommMissedPointsPenalty(data.commMissedPointsPenalty ?? 10);
        setSubExpReward(data.subExpReward ?? 30);
        setSubPointsReward(data.subPointsReward ?? 10);
        setSpecialExpReward(data.specialExpReward ?? 200);
        setSpecialPointsReward(data.specialPointsReward ?? 100);
        setHygieneConfig(data.hygieneConfig || { cleanReward: 10, cleanPenalty: 10, brushReward: 5, brushPenalty: 5 });
        
        if (data.hygieneDate && data.hygieneDate !== todayStr) {
           setDailyHygiene({}); setSettledHygieneStates({}); setHygieneDate(todayStr);
        } else {
           setDailyHygiene(data.dailyHygiene || {}); setSettledHygieneStates(data.settledHygieneStates || {}); setHygieneDate(data.hygieneDate || todayStr);
        }
        setSeatConfig(data.seatConfig || { rows: 5, cols: 6 });
        setSeatLayout(data.seatLayout || {});
      }
      setIsDataLoaded(true);
    }, (error) => {
      console.error("雲端同步錯誤:", error);
      setIsDataLoaded(true);
    });
    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!user || !db || !isDataLoaded) return;
    setPendingSave(true);
    const saveData = async () => {
      setIsSaving(true);
      try {
        const rawData = {
          passwords, students, rules, shopItems, dutyList, areaList, 
          history: history.slice(0, 500), // 強制截斷以避免檔案過大
          commissions, subjugations, specialQuests, 
          deletedDerived: deletedDerived.slice(-500), 
          holidays,
          expRatio, allClearBonus, baseExpRequired, expInflation, jobNodes, jobIcons, identityConfig, skillConfig,
          commExpReward, commPointsReward, commLateExpReward, commLatePointsReward, commMissedPointsPenalty, subExpReward, subPointsReward, specialExpReward, specialPointsReward,
          hygieneConfig, dailyHygiene, settledHygieneStates, hygieneDate, seatConfig, seatLayout
        };
        const cleanData = JSON.parse(JSON.stringify(rawData, (k, v) => (v === undefined ? null : (typeof v === 'number' && Number.isNaN(v) ? 0 : v))));
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'classroomState', 'main'), cleanData);
      } finally { setIsSaving(false); setPendingSave(false); }
    };
    const timer = setTimeout(saveData, 300);
    return () => clearTimeout(timer);
  }, [
    user, isDataLoaded, passwords, students, rules, shopItems, dutyList, areaList, history, commissions, subjugations, specialQuests, deletedDerived, holidays,
    expRatio, allClearBonus, baseExpRequired, expInflation, jobNodes, jobIcons, identityConfig, skillConfig,
    commExpReward, commPointsReward, commLateExpReward, commLatePointsReward, commMissedPointsPenalty, subExpReward, subPointsReward, specialExpReward, specialPointsReward,
    hygieneConfig, dailyHygiene, settledHygieneStates, hygieneDate, seatConfig, seatLayout
  ]);

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (pendingSave || isSaving) { e.preventDefault(); e.returnValue = ''; }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [pendingSave, isSaving]);

  useEffect(() => {
    const interval = setInterval(() => {
      const currentStr = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`;
      if (isDataLoaded && hygieneDate && hygieneDate !== currentStr) {
        setDailyHygiene({}); 
        setSettledHygieneStates({}); 
        setHygieneDate(currentStr);
        // 神皇特權：每日原石補滿 9999999
        setStudents(prev => prev.map(st => st.job === '神皇' ? { ...st, points: 9999999 } : st));
      }
    }, 60000); 
    return () => clearInterval(interval);
  }, [hygieneDate, isDataLoaded]);

  const allSubjugations = useMemo(() => {
    const derived = commissions.filter(c => !deletedDerived.includes(c.id)).map(c => ({
      id: `derived_${c.id}`, title: `訂正 ${c.title}`, date: getNextWorkdayStrLocal(c.date), exp: subExpReward, points: subPointsReward, completedBy: c.corrections || [], isDerived: true, originalCommId: c.id
    }));
    return [...subjugations, ...derived];
  }, [commissions, subjugations, subExpReward, subPointsReward, deletedDerived, getNextWorkdayStrLocal]);

  const ALL_JOBS_LIST = useMemo(() => jobNodes.map(n => n.name), [jobNodes]);

  const getAvailableNextJobs = (jobName, currentLevel) => {
    const currentNode = jobNodes.find(n => n.name === jobName);
    if (!currentNode) return [];
    return jobNodes.filter(n => n.parentId === currentNode.id && currentLevel >= n.reqLv).map(n => n.name);
  };

  const getJobBranch = (jobName) => {
    let current = jobNodes.find(n => n.name === jobName);
    if (!current) return "未知";
    while (current.parentId) {
        const parent = jobNodes.find(n => n.id === current.parentId);
        if (!parent) break;
        if (parent.name === "初心者") return current.name;
        current = parent;
    }
    return current.name;
  };

  // --- 邏輯操作 ---

  const handleExportJSON = () => {
    const data = { passwords, students, rules, shopItems, dutyList, areaList, history, commissions, subjugations, specialQuests, deletedDerived, holidays, expRatio, allClearBonus, baseExpRequired, expInflation, jobNodes, jobIcons, identityConfig, skillConfig, commExpReward, commPointsReward, commLateExpReward, commLatePointsReward, commMissedPointsPenalty, subExpReward, subPointsReward, specialExpReward, specialPointsReward, hygieneConfig, dailyHygiene, settledHygieneStates, hygieneDate, seatConfig, seatLayout };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `empire_guild_backup_${todayStr}.json`; a.click();
  };

  const handleImportJSON = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target.result;
        if (!text) throw new Error("檔案內容為空");
        const d = JSON.parse(text);
        if (typeof d !== 'object' || d === null) throw new Error("非有效的資料格式");

        if(d.passwords) setPasswords(d.passwords);
        if(Array.isArray(d.students)) {
            setStudents(d.students.map(s => ({
                ...s,
                claimedHwMedalLevels: s.claimedHwMedalLevels || (s.hasClaimedLv40Medal ? [40] : []),
                lastHwMedalUseDate: s.lastHwMedalUseDate || null,
                hwMedals: s.hwMedals || 0
            })));
        }
        if(Array.isArray(d.rules)) setRules(d.rules);
        if(Array.isArray(d.shopItems)) setShopItems(d.shopItems);
        if(Array.isArray(d.dutyList)) setDutyList(d.dutyList);
        if(Array.isArray(d.areaList)) setAreaList(d.areaList);
        if(Array.isArray(d.history)) setHistory(d.history.slice(0, 500)); // 強制截斷以防超過 1MB
        if(Array.isArray(d.commissions)) setCommissions(d.commissions);
        if(Array.isArray(d.subjugations)) setSubjugations(d.subjugations);
        if(Array.isArray(d.specialQuests)) setSpecialQuests(d.specialQuests);
        if(Array.isArray(d.deletedDerived)) setDeletedDerived(d.deletedDerived.slice(-500));
        if(Array.isArray(d.holidays)) setHolidays(d.holidays);
        if(d.expRatio !== undefined) setExpRatio(Number(d.expRatio) || 1);
        if(d.allClearBonus !== undefined) setAllClearBonus(Number(d.allClearBonus) || 0);
        if(d.baseExpRequired !== undefined) setBaseExpRequired(Number(d.baseExpRequired) || 100);
        if(d.expInflation !== undefined) setExpInflation(Number(d.expInflation) || 1.2);
        if(Array.isArray(d.jobNodes)) setJobNodes(d.jobNodes);
        if(d.jobIcons && typeof d.jobIcons === 'object') setJobIcons(d.jobIcons);
        if(d.identityConfig && typeof d.identityConfig === 'object') {
            setIdentityConfig({
                hellThreshold: d.identityConfig.hellThreshold ?? 0,
                vmaxThreshold: d.identityConfig.vmaxThreshold ?? -500,
                depriveDays: d.identityConfig.depriveDays ?? 3
            });
        }
        if(d.skillConfig && typeof d.skillConfig === 'object') setSkillConfig(d.skillConfig);
        if(d.commExpReward !== undefined) setCommExpReward(Number(d.commExpReward) || 0);
        if(d.commPointsReward !== undefined) setCommPointsReward(Number(d.commPointsReward) || 0);
        if(d.commLateExpReward !== undefined) setCommLateExpReward(Number(d.commLateExpReward) || 0);
        if(d.commLatePointsReward !== undefined) setCommLatePointsReward(Number(d.commLatePointsReward) || 0);
        if(d.commMissedPointsPenalty !== undefined) setCommMissedPointsPenalty(Number(d.commMissedPointsPenalty) || 0);
        if(d.subExpReward !== undefined) setSubExpReward(Number(d.subExpReward) || 0);
        if(d.subPointsReward !== undefined) setSubPointsReward(Number(d.subPointsReward) || 0);
        if(d.specialExpReward !== undefined) setSpecialExpReward(Number(d.specialExpReward) || 0);
        if(d.specialPointsReward !== undefined) setSpecialPointsReward(Number(d.specialPointsReward) || 0);
        if(d.hygieneConfig && typeof d.hygieneConfig === 'object') setHygieneConfig(d.hygieneConfig);
        if(d.dailyHygiene && typeof d.dailyHygiene === 'object') setDailyHygiene(d.dailyHygiene);
        if(d.settledHygieneStates && typeof d.settledHygieneStates === 'object') setSettledHygieneStates(d.settledHygieneStates);
        if(d.hygieneDate) setHygieneDate(d.hygieneDate);
        if(d.seatConfig && typeof d.seatConfig === 'object') setSeatConfig(d.seatConfig);
        if(d.seatLayout && typeof d.seatLayout === 'object') setSeatLayout(d.seatLayout);

        if (db && appId) {
          if (user) {
            setIsSaving(true);
            
            // 寫入前再次確保歷史陣列已瘦身，防止 1MB Firestore 錯誤
            d.history = Array.isArray(d.history) ? d.history.slice(0, 500) : [];
            d.deletedDerived = Array.isArray(d.deletedDerived) ? d.deletedDerived.slice(-500) : [];
            
            const cleanData = JSON.parse(JSON.stringify(d, (k, v) => (v === undefined ? null : (typeof v === 'number' && Number.isNaN(v) ? 0 : v))));
            await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'classroomState', 'main'), cleanData);
            setIsSaving(false);
          } else {
             console.warn("未偵測到雲端登入狀態，僅在本地還原。");
          }
        }
        setModalConfig({ isOpen: true, type: 'info', message: '資料還原成功！系統已自動為過多歷史紀錄瘦身以確保雲端運作。' });
      } catch (err) { 
        console.error("還原失敗:", err);
        setModalConfig({ isOpen: true, type: 'info', message: `還原失敗: ${err.message}。請確認這是一份正確的系統備份 JSON 檔案。` }); 
      }
    };
    reader.readAsText(file); 
    e.target.value = null; 
  };

  const getIdentity = (s) => {
    if (s.isDeprived) return { name: "褫奪公權", color: "text-slate-500 bg-slate-200 border-slate-300", canBuy: false, expMult: 0, canGainPoints: false, icon: <Ban size={14}/> };
    if (s.points < identityConfig.vmaxThreshold) return { name: "地獄組 VMax", color: "text-white bg-purple-900 border-purple-950", canBuy: false, expMult: 0.5, canGainPoints: true, icon: <Skull size={14}/> };
    if (s.points < identityConfig.hellThreshold) return { name: "地獄組", color: "text-white bg-rose-700 border-rose-800", canBuy: false, expMult: 1, canGainPoints: true, icon: <Flame size={14}/> };
    return { name: "一般成員", color: "text-emerald-700 bg-emerald-100 border-emerald-200", canBuy: true, expMult: 1, canGainPoints: true, icon: <UserCheck size={14}/> };
  };

  const getJobIcon = (s) => (s.level >= 30 && s.customAvatar) ? s.customAvatar : (jobIcons[s.job] || "👤");
  const getRequiredExp = (level) => Math.floor(baseExpRequired * Math.pow(expInflation, level - 1));

  const calculateLevelData = (totalExp) => {
    let level = 1; let expRemaining = totalExp;
    while (true) { const req = getRequiredExp(level); if (expRemaining >= req) { expRemaining -= req; level++; } else break; }
    return { level, currentExp: expRemaining };
  };

  const checkHwMedals = (currentLevel, claimedLevels, currentMedals) => {
    const milestones = [15, 25, 35, 45];
    let newClaimed = [...(claimedLevels || [])];
    let newMedals = currentMedals || 0;
    milestones.forEach(m => {
        if (currentLevel >= m && !newClaimed.includes(m)) {
            newClaimed.push(m);
            newMedals++;
        }
    });
    return { newClaimed, newMedals };
  };

  const logAction = (studentId, amount, reason, expDelta = 0, amuletDelta = 0, hwMedalDelta = 0) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;
    setHistory(prev => [{ id: Date.now() + Math.random(), studentId, studentName: student.name, amount, reason, expDelta, amuletDelta, hwMedalDelta, timestamp: new Date().toLocaleString() }, ...prev].slice(0, 500));
  };

  const updateStudentData = (studentId, pointsDelta, expDelta, reason, amuletDelta = 0, hwMedalDelta = 0) => {
    let logFinalPoints = pointsDelta;
    let logFinalExp = expDelta;

    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        const identity = getIdentity(s);
        let finalPointsDelta = pointsDelta;
        if (!identity.canGainPoints && pointsDelta > 0) finalPointsDelta = 0;
        
        let finalExpDelta = expDelta * identity.expMult * expRatio;
        if (!identity.canGainPoints) finalExpDelta = 0;
        if (finalExpDelta > 0 && s.level >= 20) {
           finalExpDelta = finalExpDelta * (1 + skillConfig.expBoostLv20 / 100);
        }

        logFinalPoints = finalPointsDelta;
        logFinalExp = finalExpDelta;

        const newTotalExp = Math.max(0, (s.totalExp || 0) + finalExpDelta);
        let { level, currentExp } = calculateLevelData(newTotalExp);
        
        const { newClaimed, newMedals } = checkHwMedals(level, s.claimedHwMedalLevels, (s.hwMedals || 0) + hwMedalDelta);

        return { 
          ...s, points: s.points + finalPointsDelta, totalExp: newTotalExp, exp: currentExp, level: level, amulets: Math.max(0, (s.amulets || 0) + amuletDelta),
          hwMedals: Math.max(0, newMedals), claimedHwMedalLevels: newClaimed
        };
      }
      return s;
    }));
    
    if (pointsDelta !== 0 || expDelta !== 0 || amuletDelta !== 0 || hwMedalDelta !== 0) {
        logAction(studentId, logFinalPoints, reason, logFinalExp, amuletDelta, hwMedalDelta);
    }
  };

  const forceSetStudentExp = (studentId, newTotalExp) => {
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        const { level, currentExp } = calculateLevelData(newTotalExp);
        const { newClaimed, newMedals } = checkHwMedals(level, s.claimedHwMedalLevels, s.hwMedals);
        return { ...s, totalExp: newTotalExp, exp: currentExp, level: level, hwMedals: newMedals, claimedHwMedalLevels: newClaimed };
      }
      return s;
    }));
  };

  const adminUpdateStudentJob = (studentId, oldJob, newJob, currentTotalExp) => {
      if (oldJob === newJob) return;
      const oldBranch = getJobBranch(oldJob);
      const newBranch = getJobBranch(newJob);
      let newTotalExp = currentTotalExp;
      let penalized = false;

      if (oldBranch !== newBranch && oldBranch !== "初心者" && newBranch !== "未知" && newJob !== "初心者") {
          newTotalExp = Math.max(0, Math.floor(currentTotalExp * 0.85));
          penalized = true;
      }

      setStudents(prev => prev.map(s => {
          if (s.id === studentId) {
              const { level, currentExp } = calculateLevelData(newTotalExp);
              return { ...s, totalExp: newTotalExp, exp: currentExp, level: level, job: newJob };
          }
          return s;
      }));

      logAction(studentId, 0, `管理員更改職業: ${oldJob} ➔ ${newJob}${penalized ? ' (跨系扣除15%經驗)' : ''}`);
      if (penalized) {
          setModalConfig({ isOpen: true, type: 'info', message: `已將職業由 ${oldJob} 更改為 ${newJob}。由於跨系轉職，已扣除 15% 總經驗值！` });
      }
  };

  const rollbackLogs = (logsToRevert) => {
    if (userMode !== 'admin' || !logsToRevert || logsToRevert.length === 0) return;

    setStudents(prev => {
        let updatedStudents = [...prev];
        logsToRevert.forEach(log => {
            const sIdx = updatedStudents.findIndex(s => s.id === log.studentId);
            if (sIdx !== -1) {
                let s = { ...updatedStudents[sIdx] };
                let newPoints = s.points - (log.amount || 0);
                let newAmulets = Math.max(0, (s.amulets || 0) - (log.amuletDelta || 0));
                let newHwMedals = Math.max(0, (s.hwMedals || 0) - (log.hwMedalDelta || 0));
                
                if (log.amuletDelta === undefined && log.reason.includes('使用免死金牌')) newAmulets += 1;
                if (log.hwMedalDelta === undefined && (log.reason.includes('手動扣除免寫券') || log.reason.includes('使用免寫券'))) newHwMedals += 1;

                let newTotalExp = Math.max(0, (s.totalExp || 0) - (log.expDelta || 0));
                let { level, currentExp } = calculateLevelData(newTotalExp);

                let newLastUseDate = s.lastHwMedalUseDate;
                if (((log.hwMedalDelta !== undefined && log.hwMedalDelta < 0) || log.reason.includes('使用免寫券')) && s.lastHwMedalUseDate) {
                    newLastUseDate = null; 
                }

                updatedStudents[sIdx] = { 
                    ...s, points: newPoints, totalExp: newTotalExp, exp: currentExp, level: level, amulets: newAmulets, hwMedals: newHwMedals, lastHwMedalUseDate: newLastUseDate
                };
            }
        });
        return updatedStudents;
    });

    setCommissions(prev => {
        let updatedComms = [...prev];
        logsToRevert.forEach(log => {
            if (log.reason.includes('使用免寫券免除作業:')) {
                const commTitle = log.reason.split('使用免寫券免除作業: ')[1]?.trim();
                if (commTitle) {
                    const cIdx = updatedComms.findIndex(c => c.title === commTitle && c.exemptSubmissions?.includes(log.studentId));
                    if (cIdx !== -1) {
                        updatedComms[cIdx] = { ...updatedComms[cIdx], exemptSubmissions: updatedComms[cIdx].exemptSubmissions.filter(id => id !== log.studentId) };
                    }
                }
            }
        });
        return updatedComms;
    });

    const idsToRemove = logsToRevert.map(l => l.id);
    setHistory(prev => prev.filter(h => !idsToRemove.includes(h.id)));
    setSelectedLogs([]);
  };

  const rollbackLog = (log) => rollbackLogs([log]);

  const applyRuleSelection = () => {
    selectedStudents.forEach(sid => { 
      ruleSelection.forEach(sel => { 
        if (sel.ruleId) { 
          const rule = rules.find(r => String(r.id) === String(sel.ruleId)); 
          if (rule) updateStudentData(sid, rule.value * sel.count, 0, `規則加扣分: ${rule.label} x${sel.count}`); 
        } 
      }); 
    });
    setRuleSelection([{ ruleId: '', count: 1 }, { ruleId: '', count: 1 }, { ruleId: '', count: 1 }]);
    setSelectedStudents([]);
  };

  const applyShopSelection = () => {
    selectedStudents.forEach(sid => { 
      const s = students.find(x => x.id === sid); 
      const identity = getIdentity(s); 
      if (!identity.canBuy) return; 
      shopSelection.forEach(sel => { 
        if (sel.itemId) { 
          const item = shopItems.find(i => String(i.id) === String(sel.itemId)); 
          if (item) { 
            const isAmulet = item.label.includes("免死金牌"); 
            let finalPrice = item.price;
            if (s.level >= 10) finalPrice = Math.round(finalPrice * (1 - skillConfig.discountLv10 / 100));
            updateStudentData(sid, -finalPrice * sel.count, 0, `商店購買: ${item.label} x${sel.count}${s.level >= 10 ? ' (技能減免)' : ''}`, isAmulet ? sel.count : 0); 
          } 
        } 
      }); 
    });
    setShopSelection([{ itemId: '', count: 1 }, { itemId: '', count: 1 }, { itemId: '', count: 1 }]);
    setSelectedStudents([]);
  };

  const toggleCommissionState = (studentId, commId) => {
    const student = students.find(st => st.id === studentId);
    if (student?.job === '神皇') return;

    setCommissions(prev => prev.map(c => {
      if (c.id === commId) {
        if (c.exemptSubmissions?.includes(studentId)) return c;

        const isSub = c.submissions?.includes(studentId);
        const isLate = c.lateSubmissions?.includes(studentId);
        const isMiss = c.missingSubmissions?.includes(studentId);
        const times = c.submissionTimes || {};
        
        let newC = { ...c, submissions: c.submissions || [], lateSubmissions: c.lateSubmissions || [], missingSubmissions: c.missingSubmissions || [], submissionTimes: times };
        
        if (isSub) {
            newC.submissions = newC.submissions.filter(id => id !== studentId);
            newC.lateSubmissions.push(studentId);
            newC.submissionTimes[studentId] = new Date().toLocaleString() + ' (補交)';
        } else if (isLate) {
            newC.lateSubmissions = newC.lateSubmissions.filter(id => id !== studentId);
            newC.missingSubmissions.push(studentId);
            newC.submissionTimes[studentId] = new Date().toLocaleString() + ' (缺交)';
        } else if (isMiss) {
            newC.missingSubmissions = newC.missingSubmissions.filter(id => id !== studentId);
            delete newC.submissionTimes[studentId];
        } else {
            newC.submissions.push(studentId);
            newC.submissionTimes[studentId] = new Date().toLocaleString() + ' (準時)';
        }
        return newC;
      }
      return c;
    }));
  };

  const handleUseHwMedal = (studentId, commId) => {
     const student = students.find(s => s.id === studentId);
     if (!student || student.lastHwMedalUseDate === todayStr || student.hwMedals <= 0 || student.job === '神皇') return;

     const c = commissions.find(x => x.id === commId);
     setStudents(prev => prev.map(s => s.id === studentId ? { ...s, hwMedals: Math.max(0, s.hwMedals - 1), lastHwMedalUseDate: todayStr } : s));
     setCommissions(prev => prev.map(c => {
        if (c.id === commId) {
            return {
               ...c,
               exemptSubmissions: [...(c.exemptSubmissions || []), studentId],
               submissions: c.submissions?.filter(id => id !== studentId) || [],
               lateSubmissions: c.lateSubmissions?.filter(id => id !== studentId) || [],
               missingSubmissions: c.missingSubmissions?.filter(id => id !== studentId) || [],
            }
        }
        return c;
     }));
     logAction(studentId, 0, `使用免寫券免除作業: ${c?.title || '未知'}`, 0, 0, -1);
  };

  const markRemaining = (commId, targetState) => {
    setCommissions(prev => prev.map(c => {
      if (c.id === commId) {
         let newC = { ...c, submissions: [...(c.submissions||[])], lateSubmissions: [...(c.lateSubmissions||[])], missingSubmissions: [...(c.missingSubmissions||[])], exemptSubmissions: [...(c.exemptSubmissions||[])], submissionTimes: {...(c.submissionTimes||{})} };
         students.forEach(s => {
            if (s.isOnLeave || s.job === '神皇') return; 
            const isGraded = newC.submissions.includes(s.id) || newC.lateSubmissions.includes(s.id) || newC.missingSubmissions.includes(s.id) || newC.exemptSubmissions.includes(s.id);
            if (!isGraded) {
               if (targetState === 'on_time') { newC.submissions.push(s.id); newC.submissionTimes[s.id] = new Date().toLocaleString() + ' (準時)'; } 
               else if (targetState === 'missing') { newC.missingSubmissions.push(s.id); newC.submissionTimes[s.id] = new Date().toLocaleString() + ' (缺交)'; }
            }
         });
         return newC;
      }
      return c;
    }));
  };

  const handleConfirmCommission = (commId) => {
    const comm = commissions.find(c => c.id === commId);
    if (!comm) return;
    let newSettled = { ...(comm.settledStates || {}) };
    let totalChanges = 0;
    const isFirstTime = Object.keys(newSettled).length === 0;

    students.forEach(s => {
       if (s.isOnLeave || s.job === '神皇') return;
       const currentState = comm.exemptSubmissions?.includes(s.id) ? 'exempt' 
                          : comm.submissions?.includes(s.id) ? 'on_time' 
                          : comm.lateSubmissions?.includes(s.id) ? 'late' 
                          : comm.missingSubmissions?.includes(s.id) ? 'missing' : 'ungraded';
       const previousState = newSettled[s.id] || 'ungraded';

       if (currentState !== previousState) {
          let revertPoints = 0, revertExp = 0;
          if (previousState === 'on_time') { revertPoints = -(comm.points || 0); revertExp = -(comm.exp || 0); } 
          else if (previousState === 'late') { revertPoints = -commLatePointsReward; revertExp = -commLateExpReward; } 
          else if (previousState === 'missing') revertPoints = commMissedPointsPenalty; 

          let addPoints = 0, addExp = 0;
          if (currentState === 'on_time') { addPoints = comm.points || 0; addExp = comm.exp || 0; } 
          else if (currentState === 'late') { addPoints = commLatePointsReward; addExp = commLateExpReward; } 
          else if (currentState === 'missing') addPoints = -commMissedPointsPenalty;

          const netPoints = revertPoints + addPoints;
          const netExp = revertExp + addExp;

          if (netPoints !== 0 || netExp !== 0) {
             const reason = `作業結算: ${comm.title} (${currentState === 'on_time' ? '準時' : currentState === 'late' ? '補交' : currentState === 'missing' ? '缺交' : currentState === 'exempt' ? '免交' : '狀態重置'})`;
             updateStudentData(s.id, netPoints, netExp, reason);
             totalChanges++;
          }
          newSettled[s.id] = currentState;
       }
    });

    setCommissions(prev => prev.map(c => c.id === commId ? { ...c, settledStates: newSettled } : c));
    setHwSettleFeedback(prev => ({ ...prev, [commId]: isFirstTime ? "成功紀錄" : "已更新資料" }));
    setTimeout(() => { setHwSettleFeedback(prev => ({ ...prev, [commId]: null })); }, 3000);
  };

  const handleDirectLateSubmission = (studentId, commId) => {
    const comm = commissions.find(c => c.id === commId);
    if (!comm) return;

    let newSettled = { ...(comm.settledStates || {}) };
    const previousState = newSettled[studentId] || 'ungraded';

    let revertPoints = 0, revertExp = 0;
    if (previousState === 'on_time') { revertPoints = -(comm.points || 0); revertExp = -(comm.exp || 0); } 
    else if (previousState === 'late') { revertPoints = -commLatePointsReward; revertExp = -commLateExpReward; } 
    else if (previousState === 'missing') { revertPoints = commMissedPointsPenalty; }

    let addPoints = commLatePointsReward; 
    let addExp = commLateExpReward;

    const netPoints = revertPoints + addPoints;
    const netExp = revertExp + addExp;

    if (netPoints !== 0 || netExp !== 0) {
       const reason = `作業結算: ${comm.title} (補交)`;
       updateStudentData(studentId, netPoints, netExp, reason);
    }
    newSettled[studentId] = 'late';

    setCommissions(prev => prev.map(c => {
       if (c.id === commId) {
          return {
             ...c,
             submissions: c.submissions?.filter(id => id !== studentId) || [],
             missingSubmissions: c.missingSubmissions?.filter(id => id !== studentId) || [],
             lateSubmissions: [...(c.lateSubmissions?.filter(id => id !== studentId) || []), studentId],
             submissionTimes: { ...(c.submissionTimes || {}), [studentId]: new Date().toLocaleString() + ' (補交)' },
             settledStates: newSettled
          };
       }
       return c;
    }));
    
    setModalConfig({ isOpen: true, type: 'info', message: `已成功將「${comm.title}」設為補交！` });
  };

  const toggleSubjugation = (studentId, subId) => {
    const lockKey = `sub_${studentId}_${subId}`;
    const now = Date.now();
    if (actionLocks.current[lockKey] && now - actionLocks.current[lockKey] < 3000) {
      setModalConfig({ isOpen: true, type: 'info', message: '禁止重複操作！請避免短時間內反覆點選，以免產生過多無意義的歷史紀錄。' });
      return;
    }
    actionLocks.current[lockKey] = now;

    if (typeof subId === 'string' && subId.startsWith('derived_')) {
      const commId = parseInt(subId.replace('derived_', ''));
      setCommissions(prev => prev.map(c => {
        if (c.id === commId) {
          const corrections = c.corrections || [];
          const isDone = corrections.includes(studentId);
          const activeStudents = students.filter(s => !s.isOnLeave).map(s => s.id);
          if (isDone) {
            updateStudentData(studentId, -subPointsReward, -subExpReward, `取消討伐: 訂正 ${c.title}`);
            return { ...c, corrections: corrections.filter(id => id !== studentId) };
          } else {
            updateStudentData(studentId, subPointsReward, subExpReward, `完成討伐: 訂正 ${c.title}`);
            const newList = [...corrections, studentId];
            if (activeStudents.length > 0 && activeStudents.every(id => newList.includes(id))) {
              activeStudents.forEach(id => updateStudentData(id, allClearBonus, 0, `全員討伐達成獎勵 (訂正 ${c.title})`));
            }
            return { ...c, corrections: newList };
          }
        }
        return c;
      }));
      return;
    }
    setSubjugations(prev => prev.map(sub => { 
      if (sub.id === subId) { 
        const isDone = sub.completedBy.includes(studentId); 
        const activeStudents = students.filter(s => !s.isOnLeave).map(s => s.id);
        if (isDone) { 
          updateStudentData(studentId, -sub.points, -sub.exp, `取消討伐: ${sub.title}`); 
          return { ...sub, completedBy: sub.completedBy.filter(id => id !== studentId) }; 
        } else { 
          updateStudentData(studentId, sub.points, sub.exp, `完成討伐: ${sub.title}`); 
          const newList = [...sub.completedBy, studentId]; 
          if (activeStudents.length > 0 && activeStudents.every(id => newList.includes(id))) activeStudents.forEach(id => updateStudentData(id, allClearBonus, 0, `全員討伐達成獎勵`)); 
          return { ...sub, completedBy: newList }; 
        } 
      } 
      return sub; 
    }));
  };

  const toggleSpecialQuest = (studentId, qId) => {
    const lockKey = `sq_${studentId}_${qId}`;
    const now = Date.now();
    if (actionLocks.current[lockKey] && now - actionLocks.current[lockKey] < 3000) {
      setModalConfig({ isOpen: true, type: 'info', message: '禁止重複操作！請避免短時間內反覆點選，以免產生過多無意義的歷史紀錄。' });
      return;
    }
    actionLocks.current[lockKey] = now;

    setSpecialQuests(prev => prev.map(q => {
      if (q.id === qId) {
        const isDone = q.completedBy?.includes(studentId);
        const times = q.completionTimes || {};
        let newQ = { ...q, completedBy: q.completedBy || [], completionTimes: times };
        if (isDone) {
          updateStudentData(studentId, -q.points, -q.exp, `取消特殊任務: ${q.title}`);
          newQ.completedBy = newQ.completedBy.filter(id => id !== studentId);
          delete newQ.completionTimes[studentId];
        } else {
          updateStudentData(studentId, q.points, q.exp, `完成特殊任務: ${q.title}`);
          newQ.completedBy.push(studentId);
          newQ.completionTimes[studentId] = new Date().toLocaleString();
        }
        return newQ;
      }
      return q;
    }));
  };

  const toggleHygiene = (studentId, type, action) => {
    setDailyHygiene(prev => { const current = prev[studentId]?.[type]; return { ...prev, [studentId]: { ...(prev[studentId] || {}), [type]: current === action ? null : action } }; });
  };

  const handleConfirmHygiene = () => {
    let newSettled = { ...settledHygieneStates };
    let totalChanges = 0;
    students.forEach(s => {
       if (s.isOnLeave) return;
       const currentClean = dailyHygiene[s.id]?.clean || null; const prevClean = newSettled[s.id]?.clean || null;
       const currentBrush = dailyHygiene[s.id]?.brush || null; const prevBrush = newSettled[s.id]?.brush || null;
       let pointsDelta = 0; let reasonParts = [];

       if (currentClean !== prevClean) {
          if (prevClean === 'pass') pointsDelta -= hygieneConfig.cleanReward; else if (prevClean === 'fail') pointsDelta += hygieneConfig.cleanPenalty; 
          if (currentClean === 'pass') { pointsDelta += hygieneConfig.cleanReward; reasonParts.push('打掃+'); } else if (currentClean === 'fail') { pointsDelta -= hygieneConfig.cleanPenalty; reasonParts.push('打掃-'); } else reasonParts.push('打掃重置');
       }
       if (currentBrush !== prevBrush) {
          if (prevBrush === 'pass') pointsDelta -= hygieneConfig.brushReward; else if (prevBrush === 'fail') pointsDelta += hygieneConfig.brushPenalty;
          if (currentBrush === 'pass') { pointsDelta += hygieneConfig.brushReward; reasonParts.push('潔牙+'); } else if (currentBrush === 'fail') { pointsDelta -= hygieneConfig.brushPenalty; reasonParts.push('潔牙-'); } else reasonParts.push('潔牙重置');
       }

       if (currentClean !== prevClean || currentBrush !== prevBrush) {
          newSettled[s.id] = { clean: currentClean, brush: currentBrush };
          if (pointsDelta !== 0) { updateStudentData(s.id, pointsDelta, 0, `衛生結算: ${reasonParts.join(', ')}`); totalChanges++; }
       }
    });
    setSettledHygieneStates(newSettled);
    setModalConfig({ isOpen: true, type: 'info', message: `結算完成！共有 ${totalChanges} 筆衛生變更已寫入歷史紀錄。` });
  };

  const handleJobChange = (jobName) => {
    setStudents(prev => prev.map(s => s.id === jobModalConfig.studentId ? { ...s, job: jobName } : s));
    setJobModalConfig({ isOpen: false, studentId: null, availableJobs: [] });
    setModalConfig({ isOpen: true, type: 'info', message: `轉職成功！恭喜轉職為「${jobName}」` });
  };

  const handleAvatarChange = (icon) => {
    setStudents(prev => prev.map(s => s.id === avatarModalConfig.studentId ? { ...s, customAvatar: icon } : s));
    setAvatarModalConfig({ isOpen: false, studentId: null });
    setModalConfig({ isOpen: true, type: 'info', message: '專屬頭像更換成功！' });
  };

  // --- 樹狀節點操作 ---
  const handleTreeUpdate = (id, field, value) => setJobNodes(prev => prev.map(n => n.id === id ? { ...n, [field]: value } : n));
  const handleTreeAdd = (parentId) => setJobNodes(prev => [...prev, { id: `j_${Date.now()}`, name: "新職業", reqLv: 99, parentId }]);
  const handleTreeDelete = (id) => {
     let toDelete = [id];
     let currentNodes = [...jobNodes];
     let searching = true;
     while(searching) {
        let added = false;
        currentNodes.forEach(n => {
           if (toDelete.includes(n.parentId) && !toDelete.includes(n.id)) { toDelete.push(n.id); added = true; }
        });
        searching = added;
     }
     setJobNodes(prev => prev.filter(n => !toDelete.includes(n.id)));
  };
  const handleTreeDragStart = (e, id) => { e.stopPropagation(); e.dataTransfer.setData('jobNodeId', id); };
  const handleTreeDrop = (e, newParentId) => {
    e.preventDefault(); e.stopPropagation();
    const id = e.dataTransfer.getData('jobNodeId');
    if (!id || id === newParentId) return;
    let curr = jobNodes.find(n => n.id === newParentId);
    let isDescendant = false;
    while(curr) { if (curr.id === id) { isDescendant = true; break; } curr = jobNodes.find(n => n.id === curr.parentId); }
    if (isDescendant) {
      setModalConfig({ isOpen: true, type: 'info', message: '操作無效：無法將職業移動到自己的下級分支中！' });
      return;
    }
    setJobNodes(prev => prev.map(n => n.id === id ? { ...n, parentId: newParentId } : n));
  };

  const renderJobTree = (parentId) => {
    const children = jobNodes.filter(n => n.parentId === parentId).sort((a,b) => a.reqLv - b.reqLv);
    if (children.length === 0) return null;
    return (
      <div className="ml-6 border-l-2 border-slate-600 pl-4 py-2 space-y-3">
        {children.map(node => (
          <div key={node.id} className="relative">
            <div 
              draggable 
              onDragStart={(e) => handleTreeDragStart(e, node.id)} 
              onDragOver={e => e.preventDefault()} 
              onDrop={(e) => {
                e.preventDefault(); e.stopPropagation();
                if (draggedIcon) {
                  setJobIcons(prev => ({...prev, [node.name]: draggedIcon}));
                  setDraggedIcon(null);
                } else {
                  handleTreeDrop(e, node.id);
                }
              }} 
              className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200 shadow-sm w-fit hover:border-sky-400 hover:ring-2 hover:ring-sky-200 transition cursor-move"
            >
               <GripVertical size={14} className="text-slate-400 cursor-move" />
               
               <div className="w-8 h-8 flex items-center justify-center bg-white border border-slate-200 rounded-lg text-lg shadow-inner overflow-hidden shrink-0 cursor-pointer" title="直接拖曳圖示到此處，或直接輸入Emoji">
                 <input type="text" value={jobIcons[node.name] || ''} onChange={(e) => setJobIcons({...jobIcons, [node.name]: e.target.value})} className="w-full text-center bg-transparent border-none outline-none font-black text-lg" />
               </div>

               <input value={node.name} onChange={e => handleTreeUpdate(node.id, 'name', e.target.value)} className="w-32 font-black text-slate-800 bg-transparent outline-none" />
               <span className="text-[10px] text-slate-500 font-bold">Lv.</span>
               <input type="number" value={node.reqLv} onChange={e => handleTreeUpdate(node.id, 'reqLv', parseInt(e.target.value)||0)} className="w-12 bg-white border border-slate-200 rounded text-center font-bold text-sky-600" />
               <button onClick={() => handleTreeAdd(node.id)} className="text-emerald-500 hover:scale-110 ml-2" title="新增下級分支"><Plus size={14}/></button>
               <button onClick={() => handleTreeDelete(node.id)} className="text-rose-500 hover:scale-110" title="刪除此節點與其所有分支"><Trash2 size={14}/></button>
            </div>
            {renderJobTree(node.id)}
          </div>
        ))}
      </div>
    )
  };

  const shuffleSeats = () => { 
    const sIds = students.map(s => s.id).sort(() => Math.random() - 0.5); 
    const nl = {}; let idx = 0; 
    for(let r=0; r<seatConfig.rows; r++) { for(let c=0; c<seatConfig.cols; c++) { if(idx < sIds.length) nl[`${r}-${c}`] = sIds[idx++]; } } 
    setSeatLayout(nl); 
  };
  const handleDropSort = (index, type) => { 
    if (draggedIndex === null || draggedIndex === index) return; 
    if (type === 'rules') { const i = [...rules]; const [m] = i.splice(draggedIndex, 1); i.splice(index, 0, m); setRules(i); } 
    else if (type === 'shop') { const i = [...shopItems]; const [m] = i.splice(draggedIndex, 1); i.splice(index, 0, m); setShopItems(i); } 
    setDraggedIndex(null); 
  };
  const handleDragStart = (index) => setDraggedIndex(index);
  const handleDragOver = (e) => e.preventDefault();

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginPassword === passwords.admin) { setUserMode('admin'); setIsLoggedIn(true); setLoginError(''); }
    else if (loginPassword === passwords.monitor) { setUserMode('monitor'); setIsLoggedIn(true); setLoginError(''); }
    else if (loginPassword === passwords.hygiene) { setUserMode('hygiene'); setIsLoggedIn(true); setLoginError(''); }
    else if (loginPassword === passwords.boss) { setUserMode('boss'); setIsLoggedIn(true); setLoginError(''); setActiveSystem('empire'); setActiveSubPage('shop'); }
    else setLoginError('密碼錯誤');
  };

  const handleLogout = async () => { 
    if (pendingSave && db && appId) {
      setIsSaving(true);
      try {
        const rawData = { passwords, students, rules, shopItems, dutyList, areaList, history: history.slice(0, 500), commissions, subjugations, specialQuests, deletedDerived: deletedDerived.slice(-500), holidays, expRatio, allClearBonus, baseExpRequired, expInflation, jobNodes, jobIcons, identityConfig, skillConfig, commExpReward, commPointsReward, commLateExpReward, commLatePointsReward, commMissedPointsPenalty, subExpReward, subPointsReward, specialExpReward, specialPointsReward, hygieneConfig, dailyHygiene, settledHygieneStates, hygieneDate, seatConfig, seatLayout };
        const cleanData = JSON.parse(JSON.stringify(rawData, (k, v) => (v === undefined ? null : (typeof v === 'number' && Number.isNaN(v) ? 0 : v))));
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'classroomState', 'main'), cleanData);
      } catch (e) {
        console.error("登出前強制同步失敗:", e);
      } finally {
        setIsSaving(false);
        setPendingSave(false);
      }
    }
    setIsLoggedIn(false); 
    setUserMode(''); 
    setLoginPassword(''); 
  };

  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear(); const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay(); const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  }, [currentDate]);

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl p-10 space-y-8 animate-in fade-in zoom-in duration-500">
          <div className="text-center">
            <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-indigo-100 shadow-inner">
              <Shield className="text-indigo-600" size={40} />
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">帝國管理中心</h1>
            <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em] mt-2">Administrator / Boss Access Terminal</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-6 text-left">
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
              <input type="password" placeholder="存取密碼..." className="w-full pl-12 pr-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-indigo-500 outline-none transition-all font-bold" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} />
            </div>
            {loginError && <p className="text-rose-500 text-xs font-bold text-center">{loginError}</p>}
            <button type="submit" disabled={!isDataLoaded} className={`w-full py-4 rounded-2xl font-black shadow-xl transition-all ${isDataLoaded ? 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}>
              {isDataLoaded ? "連線登入" : "☁️ 雲端資料同步中..."}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-800 font-sans text-left">
      <aside className="w-72 bg-[#0f172a] text-white flex flex-col fixed h-full shadow-2xl z-50 overflow-y-auto">
        <div className="p-8">
          <div className="flex items-center gap-4 mb-10">
            <Shield className="text-indigo-500" size={32} />
            <div>
              <span className="text-lg font-black block tracking-tight text-white leading-tight">帝國協作系統</span>
              <div className="text-[10px] text-sky-400 font-black uppercase tracking-widest mt-1 border border-sky-800 px-2 py-0.5 rounded bg-sky-900/30 inline-block">
                {userMode === 'admin' ? '管理者' : userMode === 'monitor' ? '班長' : userMode === 'hygiene' ? '衛生股長' : '老闆'}
              </div>
            </div>
          </div>
          <nav className="space-y-6">
            {userMode !== 'boss' && (
              <div>
                <button onClick={() => { setActiveSystem('empire'); setActiveSubPage('roster'); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeSystem === 'empire' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' : 'text-slate-400 hover:bg-slate-800'}`}>
                  <Crown size={20} /> <span className="font-bold">帝國核心管理</span>
                </button>
                {activeSystem === 'empire' && (
                  <div className="pl-11 mt-2 space-y-1 text-left">
                    {['roster', 'labor', 'shop', 'seats', 'bonus', 'history', 'hell_list', ...(['admin', 'monitor'].includes(userMode) ? ['transfer'] : []), ...(userMode === 'admin' ? ['god'] : [])].map(p => {
                      return (
                        <button key={p} onClick={() => setActiveSubPage(p)} className={`block w-full text-left py-1.5 text-xs font-bold ${activeSubPage === p ? 'text-sky-400' : 'text-slate-500 hover:text-slate-300'}`}>
                          {p === 'roster' && '• 成員名冊'}
                          {p === 'labor' && '• 分工職責'}
                          {p === 'shop' && '• 積分/商店'}
                          {p === 'seats' && '• 班級座位'}
                          {p === 'bonus' && '• 課堂加分'}
                          {p === 'history' && '• 歷史紀錄'}
                          {p === 'hell_list' && '• 懲戒名單'}
                          {p === 'transfer' && '• 點數轉移'}
                          {p === 'god' && '• 神之領域'}
                        </button>
                      ); 
                    })}
                  </div>
                )}
              </div>
            )}
            
            {userMode === 'boss' && (
              <div>
                <button onClick={() => { setActiveSystem('empire'); setActiveSubPage('shop'); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeSystem === 'empire' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' : 'text-slate-400 hover:bg-slate-800'}`}>
                  <Crown size={20} /> <span className="font-bold">老闆專區</span>
                </button>
                {activeSystem === 'empire' && (
                  <div className="pl-11 mt-2 space-y-1 text-left">
                    <button onClick={() => setActiveSubPage('shop')} className={`block w-full text-left py-1.5 text-xs font-bold ${activeSubPage === 'shop' ? 'text-sky-400' : 'text-slate-500 hover:text-slate-300'}`}>
                      • 積分/商店
                    </button>
                  </div>
                )}
              </div>
            )}
            
            {userMode !== 'boss' && (
              <button onClick={() => { setActiveSystem('homework'); setActiveSubPage('tracking'); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeSystem === 'homework' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}>
                <ClipboardList size={20} /> <span className="font-bold">作業登記中心</span>
              </button>
            )}
            
            {userMode !== 'boss' && (
              <div>
                <button onClick={() => { setActiveSystem('guild'); setActiveSubPage('calendar'); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeSystem === 'guild' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}>
                  <Sword size={20} /> <span className="font-bold">冒險者工會</span>
                </button>
                {activeSystem === 'guild' && (
                  <div className="pl-11 mt-2 space-y-1 text-left">
                    {['calendar', 'roster', 'quests', 'settings'].map(p => { 
                      if (p === 'settings' && userMode !== 'admin') return null; 
                      return (
                        <button key={p} onClick={() => setActiveSubPage(p)} className={`block w-full text-left py-1.5 text-xs font-bold ${activeSubPage === p ? 'text-sky-300' : 'text-slate-500 hover:text-slate-300'}`}>
                          {p === 'calendar' && '• 全域日曆'}
                          {p === 'roster' && '• 冒險者名冊'}
                          {p === 'quests' && '• 任務發布設定'}
                          {p === 'settings' && '• 工會設定'}
                        </button>
                      ); 
                    })}
                  </div>
                )}
              </div>
            )}
            
            {(userMode === 'hygiene' || userMode === 'admin') && (
              <div>
                <button onClick={() => { setActiveSystem('hygiene'); setActiveSubPage('daily'); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeSystem === 'hygiene' ? 'bg-rose-500 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}>
                  <Sparkles size={20} /> <span className="font-bold">打掃/潔牙登記</span>
                </button>
                {activeSystem === 'hygiene' && (
                  <div className="pl-11 mt-2 space-y-1 text-left">
                    {['daily', 'config'].map(p => (
                      <button key={p} onClick={() => setActiveSubPage(p)} className={`block w-full text-left py-1.5 text-xs font-bold ${activeSubPage === p ? 'text-rose-300' : 'text-slate-500 hover:text-slate-300'}`}>
                        {p === 'daily' && '• 每日登記'}
                        {p === 'config' && '• 獎懲設定'}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </nav>
        </div>
        <div className="mt-auto p-8 border-t border-slate-800/50">
           <div className="flex items-center gap-2 mb-6 text-[10px] font-bold text-slate-400">
             {db ? (
               <>
                 <div className={`w-2 h-2 rounded-full ${isSaving ? 'bg-amber-400 animate-pulse' : pendingSave ? 'bg-sky-400' : 'bg-emerald-400'}`}></div>
                 <span className="flex-1">{isSaving ? '雲端同步中...' : pendingSave ? '等待同步...' : '已連線雲端 (即時儲存)'}</span>
               </>
             ) : (
               <>
                 <CloudOff size={12} className="text-rose-400" />
                 <span>離線模式 (無雲端環境)</span>
               </>
             )}
           </div>
           <button onClick={handleLogout} className="flex items-center gap-3 text-slate-500 hover:text-rose-400 transition-colors font-bold w-full">
             <LogOut size={18} /> <span>退出系統</span>
           </button>
        </div>
      </aside>

      <main className="ml-72 flex-1 p-12 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in duration-500 text-left">
          
          {/* --- 帝國核心管理 --- */}
          {activeSystem === 'empire' && (
            <div className="space-y-10">
              <header className="flex justify-between items-end">
                <div>
                  <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase">
                    {activeSubPage === 'roster' && "成員名冊"}
                    {activeSubPage === 'labor' && "職責分工"}
                    {activeSubPage === 'shop' && "積分商店"}
                    {activeSubPage === 'seats' && "座位配置"}
                    {activeSubPage === 'bonus' && "課堂加分"}
                    {activeSubPage === 'history' && "變動日誌"}
                    {activeSubPage === 'hell_list' && "懲戒名單"}
                    {activeSubPage === 'transfer' && "點數轉移"}
                    {activeSubPage === 'god' && "神之領域"}
                  </h2>
                </div>
                {activeSubPage !== 'shop' && activeSubPage !== 'hell_list' && activeSubPage !== 'transfer' && (
                  <div className="bg-white p-4 rounded-3xl border shadow-sm flex items-center gap-4 overflow-x-auto max-w-xl">
                    <div className="text-[10px] font-black uppercase text-slate-400 whitespace-nowrap">Class Summary</div>
                    <div className="flex gap-3">
                      {students.map(s => { 
                        const iden = getIdentity(s); 
                        return (
                          <div key={s.id} className={`px-3 py-1 rounded-xl text-xs font-bold border flex items-center gap-2 whitespace-nowrap ${iden.color.replace('bg-', 'border-').replace('text-', 'bg-').replace('700', '50').replace('900', '100')}`}>
                            <span>{s.name}</span>
                            <span className={`${s.points < 0 ? 'text-rose-500' : 'text-amber-500'} font-black`}>{s.points}</span>
                          </div>
                        ); 
                      })}
                    </div>
                  </div>
                )}
              </header>

              {activeSubPage === 'roster' && (
                <div className="space-y-8 animate-in slide-in-from-top-4">
                  {userMode === 'admin' && (
                    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200">
                      <h4 className="text-lg font-black mb-4">批次管理名單</h4>
                      <textarea value={bulkInput} onChange={(e) => setBulkInput(e.target.value)} placeholder="換行隔開姓名..." className="w-full h-32 bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold text-sm outline-none focus:border-indigo-500" />
                      <button onClick={() => { 
                        const ns = bulkInput.split('\n').filter(n => n.trim()); 
                        setStudents([...students, ...ns.map((n, i) => ({ id: Date.now()+i, name: n, points: 0, level: 1, exp: 0, totalExp: 0, job: "初心者", customAvatar: null, rank: "F", duty: "無職務", area: "無區域", isDeprived: false, depriveEndDate: null, isOnLeave: false, amulets: 0, hwMedals: 0, claimedHwMedalLevels: [], lastHwMedalUseDate: null }))]); 
                        setBulkInput(""); 
                      }} className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-black shadow-lg mt-4">確認新增</button>
                    </div>
                  )}
                  <div className="bg-white rounded-[2rem] border overflow-hidden shadow-sm">
                    <table className="w-full text-left font-bold">
                      <thead className="bg-slate-50 border-b text-xs font-black uppercase text-slate-400">
                        <tr>
                          <th className="px-8 py-5">成員姓名</th>
                          <th className="px-8 py-5">積分</th>
                          <th className="px-8 py-5">身分</th>
                          <th className="px-8 py-5 text-right">操作</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {students.map(s => { 
                          const identity = getIdentity(s); 
                          const availableNextJobs = getAvailableNextJobs(s.job, s.level);
                          const canChangeJob = availableNextJobs.length > 0;
                          const isGod = s.job === '神皇';

                          return (
                            <tr key={s.id} className="hover:bg-slate-50 transition">
                              <td className="px-8 py-5">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-xl shadow-sm border border-slate-200 relative group">
                                    {getJobIcon(s)}
                                    {s.level >= 30 && (userMode === 'admin' || userMode === 'monitor') && (
                                      <button onClick={() => setAvatarModalConfig({ isOpen: true, studentId: s.id })} className="absolute -top-2 -right-2 bg-pink-500 text-white p-1 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110" title="更換自訂頭像"><Palette size={10}/></button>
                                    )}
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span 
                                        onClick={() => { if(canChangeJob && userMode !== 'boss') setJobModalConfig({ isOpen: true, studentId: s.id, availableJobs: availableNextJobs }); }}
                                        className={`text-slate-800 font-black transition-all ${canChangeJob && userMode !== 'boss' ? 'cursor-pointer text-indigo-600 hover:text-amber-500 underline decoration-wavy decoration-amber-400' : ''}`}
                                        title={canChangeJob && userMode !== 'boss' ? "點擊選擇進階職業" : ""}
                                      >
                                        {s.name}
                                      </span>
                                      
                                      <div className="flex gap-1 ml-1">
                                        {/* 免死金牌圖示 */}
                                        {s.amulets > 0 && Array.from({ length: s.amulets }).map((_, i) => (
                                          <button key={`amulet-${i}`} onClick={() => userMode !== 'boss' && updateStudentData(s.id, 0, 0, "使用免死金牌", -1)} className={`text-amber-500 transition drop-shadow-sm text-base ${userMode !== 'boss' ? 'hover:scale-125 cursor-pointer' : 'cursor-default'}`} title={userMode !== 'boss' ? "點擊消耗免死金牌" : "免死金牌"}>🏅</button>
                                        ))}
                                        
                                        {/* 免寫作業券圖示 */}
                                        {s.hwMedals > 0 && !isGod && Array.from({ length: s.hwMedals }).map((_, i) => (
                                          <button key={`hwMedal-${i}`} onClick={() => userMode !== 'boss' && updateStudentData(s.id, 0, 0, "管理員手動扣除免寫券", 0, -1)} className={`text-sky-500 transition drop-shadow-sm text-base ${userMode !== 'boss' ? 'hover:scale-125 cursor-pointer' : 'cursor-default'}`} title={userMode !== 'boss' ? "點擊扣除免寫作業券" : "免寫作業券"}>🎫</button>
                                        ))}
                                      </div>
                                      
                                    </div>
                                    <div className="flex items-center gap-2 mt-1">
                                      <span className="text-[10px] text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded font-bold border border-indigo-100">{s.job} {isGod ? '' : `Lv.${s.level}`}</span>
                                      {canChangeJob && <span className="text-[10px] bg-gradient-to-r from-amber-400 to-orange-500 text-white px-2 py-0.5 rounded font-black shadow-sm animate-pulse pointer-events-none">✨ 可轉職</span>}
                                      {isGod && <span className="text-[10px] bg-gradient-to-r from-yellow-400 to-amber-500 text-white px-2 py-0.5 rounded font-black shadow-sm pointer-events-none">✨ 無上神權</span>}
                                    </div>
                                    {/* 被動技能顯示 */}
                                    <div className="flex gap-1 mt-1">
                                      {s.level >= 10 && !isGod && <span className="text-[8px] bg-slate-100 text-slate-500 px-1.5 rounded border border-slate-200" title={`商店購買減少 ${skillConfig.discountLv10}% 原石消耗`}>🛍️ -{skillConfig.discountLv10}%</span>}
                                      {s.level >= 20 && !isGod && <span className="text-[8px] bg-slate-100 text-slate-500 px-1.5 rounded border border-slate-200" title={`獲取任何經驗值時增加 ${skillConfig.expBoostLv20}%`}>📈 +{skillConfig.expBoostLv20}%</span>}
                                      {s.level >= 30 && !isGod && <span className="text-[8px] bg-slate-100 text-slate-500 px-1.5 rounded border border-slate-200" title="可自訂專屬頭像">🎨 頭像</span>}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className={`px-8 py-5 font-black ${s.points < 0 ? 'text-rose-500' : 'text-amber-500'}`}>{s.points}</td>
                              <td className="px-8 py-5">
                                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black border border-white/20 shadow-sm ${identity.color}`}>
                                  {identity.icon}
                                  <span>{identity.name}</span>
                                </div>
                              </td>
                              <td className="px-8 py-5 text-right flex items-center justify-end gap-2 h-full pt-8">
                                {userMode === 'admin' && (
                                  <>
                                    <button onClick={() => {
                                        const willDeprive = !s.isDeprived;
                                        setStudents(students.map(x => x.id === s.id ? {
                                            ...x, 
                                            isDeprived: willDeprive,
                                            depriveEndDate: willDeprive ? addWorkdaysLocal(todayStr, identityConfig.depriveDays ?? 3) : null
                                        } : x));
                                    }} className={`p-2 rounded-xl transition ${s.isDeprived ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-400'}`} title="切換褫奪公權">
                                      <Ban size={16}/>
                                    </button>
                                    <button onClick={() => setStudents(students.filter(x => x.id !== s.id))} className="text-slate-300 hover:text-rose-500 p-2">
                                      <Trash2 size={18}/>
                                    </button>
                                  </>
                                )}
                              </td>
                            </tr>
                          ); 
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeSubPage === 'labor' && (
                <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
                  <div className="p-8 border-b flex justify-between items-center bg-slate-50/50">
                    <h3 className="text-xl font-bold flex items-center gap-2"><Brush className="text-emerald-500"/> 分工職責表</h3>
                    <button onClick={() => { 
                      let t = "分工表\n" + students.map(s => `${s.name} | ${s.duty} | ${s.area}`).join('\n'); 
                      const b = new Blob([t], {type:"text/plain"}); 
                      const a = document.createElement('a'); 
                      a.href = URL.createObjectURL(b); 
                      a.download = "labor.txt"; 
                      a.click(); 
                    }} className="bg-slate-900 text-white px-5 py-2 rounded-xl text-xs font-bold hover:bg-slate-800 transition flex items-center gap-2">
                      <Download size={16}/> 導出文件
                    </button>
                  </div>
                  <table className="w-full text-left font-bold">
                    <thead className="bg-slate-50 border-b text-xs text-slate-400 uppercase">
                      <tr>
                        <th className="px-8 py-4">姓名</th>
                        <th className="px-8 py-4">身分</th>
                        <th className="px-8 py-4">職務</th>
                        <th className="px-8 py-4">區域</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {students.map(s => { 
                        const iden = getIdentity(s); 
                        return (
                          <tr key={s.id}>
                            <td className="px-8 py-4">{s.name}</td>
                            <td className="px-8 py-4">
                              {userMode === 'admin' ? (
                                <select value={s.isDeprived ? 'deprived' : 'normal'} onChange={(e) => {
                                  const willDeprive = e.target.value === 'deprived';
                                  setStudents(students.map(x => x.id === s.id ? {
                                      ...x, 
                                      isDeprived: willDeprive,
                                      depriveEndDate: willDeprive ? addWorkdaysLocal(todayStr, identityConfig.depriveDays ?? 3) : null
                                  } : x));
                                }} className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 text-sm text-slate-600">
                                  <option value="normal">一般成員 / 地獄組</option>
                                  <option value="deprived">褫奪公權</option>
                                </select>
                              ) : (
                                <span className={`text-[10px] px-2 py-0.5 rounded border ${iden.color.replace('bg-', 'border-').replace('text-', 'text-opacity-80 text-')}`}>{iden.name}</span>
                              )}
                            </td>
                            <td className="px-8 py-4">
                              {userMode === 'admin' ? (
                                <select value={s.duty} onChange={(e) => setStudents(students.map(x => x.id === s.id ? {...x, duty: e.target.value} : x))} className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 text-sm">
                                  {dutyList.map(d => <option key={d}>{d}</option>)}
                                </select>
                              ) : <span className="text-indigo-600">{s.duty}</span>}
                            </td>
                            <td className="px-8 py-4">
                              {userMode === 'admin' ? (
                                <select value={s.area} onChange={(e) => setStudents(students.map(x => x.id === s.id ? {...x, area: e.target.value} : x))} className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 text-sm">
                                  {areaList.map(a => <option key={a}>{a}</option>)}
                                </select>
                              ) : <span className="text-emerald-600">{s.area}</span>}
                            </td>
                          </tr>
                        ); 
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {activeSubPage === 'shop' && (
                <div className="space-y-8 text-left">
                  <div className="bg-white p-6 rounded-3xl border flex flex-wrap items-center gap-3 shadow-sm">
                    <button onClick={() => setSelectedStudents(selectedStudents.length === students.length ? [] : students.map(s => s.id))} className="px-4 py-2 bg-indigo-50 text-indigo-600 font-black rounded-xl text-sm hover:bg-indigo-100 transition mr-2">
                      {selectedStudents.length === students.length ? "取消全選" : "全數選擇"}
                    </button>
                    <div className="w-px h-6 bg-slate-200 mx-1"></div>
                    {students.map(s => { 
                      const iden = getIdentity(s); 
                      return (
                        <label key={s.id} className={`flex items-center gap-2 cursor-pointer p-2 rounded-xl hover:bg-slate-50 border ${iden.canBuy ? 'border-transparent' : 'border-rose-100 bg-rose-50 opacity-60'}`}>
                          <input type="checkbox" checked={selectedStudents.includes(s.id)} onChange={(e) => e.target.checked ? setSelectedStudents([...selectedStudents, s.id]) : setSelectedStudents(selectedStudents.filter(i => i !== s.id))} className="w-4 h-4 accent-indigo-600" />
                          <span className="font-bold text-sm">{s.name}</span>
                          {!iden.canBuy && <Ban size={12} className="text-rose-500"/>}
                        </label>
                      ); 
                    })}
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    <div className="bg-white p-10 rounded-[2.5rem] border shadow-sm space-y-6">
                      <h3 className="text-xl font-black flex items-center gap-3"><Zap className="text-amber-500"/> 加扣分</h3>
                      <div className="space-y-4">
                        {ruleSelection.map((sel, idx) => (
                          <div key={idx} className="flex gap-2">
                            <select value={sel.ruleId} onChange={(e) => { const n = [...ruleSelection]; n[idx] = { ...n[idx], ruleId: e.target.value }; setRuleSelection(n); }} className="flex-1 bg-slate-50 border p-3 rounded-xl font-bold text-sm">
                              <option value="">選擇規則...</option>
                              {rules.map(r => <option key={r.id} value={r.id}>{r.label} ({r.value})</option>)}
                            </select>
                            <select value={sel.count} onChange={(e) => { const n = [...ruleSelection]; n[idx] = { ...n[idx], count: parseInt(e.target.value) || 1 }; setRuleSelection(n); }} className="w-20 bg-slate-50 border p-3 rounded-xl font-bold text-sm">
                              {[1,2,3,4,5].map(c => <option key={c} value={c}>x{c}</option>)}
                            </select>
                          </div>
                        ))}
                        <button onClick={() => setModalConfig({ isOpen: true, type: 'confirm', message: '確定要對選取學生執行「批次加扣分」嗎？', onConfirm: applyRuleSelection })} disabled={selectedStudents.length === 0} className="w-full mt-4 bg-indigo-600 text-white py-4 rounded-2xl font-black shadow-lg disabled:opacity-50 hover:bg-indigo-700 transition">
                          執行批次套用
                        </button>
                      </div>
                    </div>
                    <div className="bg-white p-10 rounded-[2.5rem] border shadow-sm space-y-6">
                      <h3 className="text-xl font-black flex items-center gap-3">
                        <ShoppingBag className="text-indigo-600"/> 商店購買 
                        <span className="ml-auto text-[10px] text-amber-500 font-bold bg-amber-50 px-2 py-1 rounded">※ Lv.10以上自動享技能折扣</span>
                      </h3>
                      <div className="space-y-4">
                        {shopSelection.map((sel, idx) => (
                          <div key={idx} className="flex gap-2">
                            <select value={sel.itemId} onChange={(e) => { const n = [...shopSelection]; n[idx] = { ...n[idx], itemId: e.target.value }; setShopSelection(n); }} className="flex-1 bg-slate-50 border p-3 rounded-xl font-bold text-sm">
                              <option value="">選擇商品...</option>
                              {shopItems.map(i => <option key={i.id} value={i.id}>{i.label} ({i.price})</option>)}
                            </select>
                            <select value={sel.count} onChange={(e) => { const n = [...shopSelection]; n[idx] = { ...n[idx], count: parseInt(e.target.value) || 1 }; setShopSelection(n); }} className="w-20 bg-slate-50 border p-3 rounded-xl font-bold text-sm">
                              {[1,2,3,4,5].map(c => <option key={c} value={c}>x{c}</option>)}
                            </select>
                          </div>
                        ))}
                        <button onClick={() => setModalConfig({ isOpen: true, type: 'confirm', message: '確定要對選取學生執行「商店購買扣款」嗎？', onConfirm: applyShopSelection })} disabled={selectedStudents.length === 0} className="w-full mt-4 bg-rose-500 text-white py-4 rounded-2xl font-black shadow-lg disabled:opacity-50 hover:bg-rose-600 transition">
                          執行購買扣款
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white mt-8">
                    <h4 className="text-sm font-black text-slate-400 uppercase mb-4 tracking-widest border-b border-slate-700 pb-2">全員原石資產總覽</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                      {students.map(s => (
                        <div key={s.id} className="bg-slate-800/50 p-3 rounded-xl border border-slate-700 flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-300">{s.name}</span>
                          <span className={`text-sm font-black ${s.points < 0 ? 'text-rose-400' : 'text-amber-400'}`}>{s.points}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 老闆模式專屬：商品價格設定區 */}
                  {userMode === 'boss' && (
                    <div className="bg-white p-10 rounded-[3rem] border shadow-sm space-y-6 mt-8 animate-in fade-in">
                      <h3 className="text-xl font-black flex items-center gap-2"><Settings className="text-indigo-600"/> 商品管理與價格設定 (可拖曳排序)</h3>
                      <div className="space-y-2 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                        {shopItems.map((item, i) => (
                          <div key={item.id} draggable onDragStart={(e) => handleDragStart(e, i)} onDragOver={handleDragOver} onDrop={() => handleDropSort(i, 'shop')} className={`flex items-center gap-3 p-3 bg-slate-50 rounded-2xl cursor-move border ${draggedIndex === i ? 'opacity-40' : ''}`}>
                            <GripVertical className="text-slate-300" size={16}/>
                            <input value={item.label} onChange={(e) => setShopItems(shopItems.map(x => x.id === item.id ? {...x, label: e.target.value} : x))} className="flex-1 bg-transparent font-bold outline-none"/>
                            <input type="number" value={item.price} onChange={(e) => setShopItems(shopItems.map(x => x.id === item.id ? {...x, price: parseInt(e.target.value) || 0} : x))} className="w-20 bg-white border rounded-lg text-center font-black text-amber-600"/>
                            <button onClick={() => setShopItems(shopItems.filter(x => x.id !== item.id))}><Trash2 size={16} className="text-slate-300 hover:text-rose-500"/></button>
                          </div>
                        ))}
                      </div>
                      <textarea value={bulkShopInput} onChange={(e) => setBulkShopInput(e.target.value)} placeholder="名稱,原石 (換行)" className="w-full h-24 bg-slate-50 border rounded-2xl p-4 font-bold text-sm outline-none mt-4" />
                      <button onClick={() => { const ls = bulkShopInput.split('\n').filter(l => l.includes(',')); setShopItems([...shopItems, ...ls.map(l => ({ id: Date.now()+Math.random(), label: l.split(',')[0].trim(), price: parseInt(l.split(',')[1]) || 0 }))]); setBulkShopInput(""); }} className="bg-indigo-600 text-white px-6 py-2 rounded-xl font-black shadow-lg hover:bg-indigo-700 transition">批次新增</button>
                    </div>
                  )}

                </div>
              )}

              {activeSubPage === 'seats' && (
                <div className="space-y-10 animate-in fade-in">
                  {userMode !== 'boss' && (
                    <div className="bg-white p-8 rounded-3xl border flex flex-wrap gap-8 items-end shadow-sm">
                      <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase">Rows</label>
                        <input type="number" value={seatConfig.rows} onChange={(e) => setSeatConfig({...seatConfig, rows: parseInt(e.target.value) || 1})} className="w-24 bg-slate-50 border p-3 rounded-xl font-bold" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase">Cols</label>
                        <input type="number" value={seatConfig.cols} onChange={(e) => setSeatConfig({...seatConfig, cols: parseInt(e.target.value) || 1})} className="w-24 bg-slate-50 border p-3 rounded-xl font-bold" />
                      </div>
                      <button onClick={shuffleSeats} className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-black flex items-center gap-2 hover:bg-indigo-700 transition shadow-lg">
                        <Shuffle size={18}/> 隨機填入
                      </button>
                    </div>
                  )}
                  <div className="bg-white p-12 rounded-[3.5rem] border shadow-sm text-center relative overflow-x-auto min-h-[500px]">
                    <div className="bg-slate-100 h-10 w-64 mx-auto rounded-b-3xl mb-16 flex items-center justify-center text-[10px] font-black text-slate-400 uppercase tracking-widest shadow-inner">PLATFORM 講台</div>
                    <div className="grid gap-4 mx-auto inline-grid" style={{ gridTemplateColumns: `repeat(${seatConfig.cols}, minmax(80px, 1fr))` }}>
                      {Array.from({ length: seatConfig.rows }).map((_, r) => 
                        Array.from({ length: seatConfig.cols }).map((_, c) => { 
                          const pos = `${r}-${c}`; 
                          const student = students.find(s => s.id === seatLayout[pos]); 
                          return (
                            <div 
                              key={pos} 
                              draggable={userMode !== 'boss' && !!student} 
                              onDragStart={(e) => { e.dataTransfer.setData('seatPos', pos); setDraggedIndex(pos); }} 
                              onDragOver={handleDragOver} 
                              onDrop={(e) => { 
                                if (userMode === 'boss') return; 
                                const sourcePos = e.dataTransfer.getData('seatPos');
                                const nl = {...seatLayout}; 
                                const fS = nl[sourcePos]; 
                                nl[sourcePos] = nl[pos]; 
                                nl[pos] = fS; 
                                setSeatLayout(nl); 
                                setDraggedIndex(null); 
                              }} 
                              className={`aspect-square rounded-2xl border-2 flex flex-col items-center justify-center p-2 transition-all ${student ? 'bg-indigo-50 border-indigo-200 shadow-sm cursor-move' : 'bg-slate-50 border-dashed opacity-30'}`}
                            >
                              {student ? (
                                <>
                                  <span className="text-2xl">{getJobIcon(student)}</span>
                                  <span className="text-[10px] font-black text-indigo-700 mt-1">{student.name}</span>
                                </>
                              ) : (
                                <span className="text-[8px] font-bold text-slate-300">空位</span>
                              )}
                            </div>
                          ); 
                        })
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeSubPage === 'bonus' && (
                <div className="space-y-8 text-left">
                  <div className="bg-indigo-900 p-8 rounded-3xl text-white flex justify-between items-center shadow-xl">
                    <div className="text-left">
                      <h3 className="text-2xl font-black">加分面板</h3>
                      <p className="text-sky-300 text-xs font-bold uppercase tracking-widest mt-1">Left Click +10 | Right Click -10</p>
                    </div>
                    <button onClick={() => { Object.entries(tempBonus).forEach(([id, val]) => { if(val !== 0) updateStudentData(parseInt(id), val, 0, "課堂結算"); }); setTempBonus({}); }} className="bg-white text-indigo-900 px-8 py-3 rounded-xl font-black hover:bg-sky-50 transition shadow-lg">確認結算</button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                    {students.map(s => { 
                      const bonus = tempBonus[s.id] || 0; 
                      const iden = getIdentity(s); 
                      return (
                        <div 
                          key={s.id} 
                          onClick={() => userMode !== 'boss' && setTempBonus({...tempBonus, [s.id]: bonus + 10})} 
                          onContextMenu={(e) => { e.preventDefault(); userMode !== 'boss' && setTempBonus({...tempBonus, [s.id]: bonus - 10}); }} 
                          className={`p-6 rounded-[2rem] border-2 transition-all cursor-pointer select-none text-center relative ${bonus > 0 ? 'bg-emerald-50 border-emerald-500 shadow-lg' : bonus < 0 ? 'bg-rose-50 border-rose-500 shadow-lg' : 'bg-white border-slate-100 hover:border-indigo-400'} ${!iden.canGainPoints ? 'opacity-50 grayscale' : ''}`}
                        >
                          <div className="text-3xl mb-2">{getJobIcon(s)}</div>
                          <div className="font-black text-slate-800">{s.name}</div>
                          {!iden.canGainPoints && <div className="absolute top-2 right-2 text-rose-500"><Ban size={16}/></div>}
                          {bonus !== 0 && <div className={`mt-2 font-black text-lg ${bonus > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{bonus > 0 ? '+' : ''}{bonus}</div>}
                        </div>
                      ); 
                    })}
                  </div>
                </div>
              )}

              {activeSubPage === 'history' && (
                <div className="space-y-6 animate-in fade-in">
                  {userMode === 'admin' && (
                    <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-6 rounded-3xl border shadow-sm gap-4">
                       <div className="flex items-center gap-4">
                         <label className="flex items-center gap-3 cursor-pointer p-2 hover:bg-slate-50 rounded-xl transition">
                           <input type="checkbox"
                                  checked={selectedLogs.length === history.length && history.length > 0}
                                  onChange={(e) => e.target.checked ? setSelectedLogs(history.map(h => h.id)) : setSelectedLogs([])}
                                  className="w-5 h-5 accent-indigo-600 rounded cursor-pointer"
                           />
                           <span className="font-black text-slate-700">全選所有紀錄</span>
                         </label>
                         {selectedLogs.length > 0 && (
                           <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg border border-indigo-100">
                             已選擇 {selectedLogs.length} 筆
                           </span>
                         )}
                       </div>
                       <button
                          onClick={() => {
                             if(selectedLogs.length === 0) return;
                             setModalConfig({
                                 isOpen: true,
                                 type: 'confirm',
                                 message: `確定要一口氣回復並刪除這 ${selectedLogs.length} 筆歷史紀錄嗎？（積分、獎勵與經驗將會回復）`,
                                 onConfirm: () => {
                                     const logsToRevert = history.filter(h => selectedLogs.includes(h.id));
                                     rollbackLogs(logsToRevert);
                                 }
                             });
                          }}
                          disabled={selectedLogs.length === 0}
                          className="bg-rose-500 text-white px-6 py-3 rounded-xl font-black shadow-lg disabled:opacity-50 hover:bg-rose-600 transition flex items-center gap-2"
                       >
                         <RotateCcw size={18} /> 批次取消勾選紀錄
                       </button>
                    </div>
                  )}

                  <div className="bg-white rounded-[2.5rem] border overflow-hidden shadow-sm">
                    <table className="w-full text-left font-bold text-sm">
                      <thead className="bg-slate-50 border-b text-xs font-black uppercase text-slate-400">
                        <tr>
                          {userMode === 'admin' && <th className="px-8 py-5 w-16 text-center">勾選</th>}
                          <th className="px-8 py-5">時間</th>
                          <th className="px-8 py-5">對象</th>
                          <th className="px-8 py-5 text-center">變動</th>
                          <th className="px-8 py-5">原因</th>
                          <th className="px-8 py-5 text-right">操作</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {history.map(log => (
                          <tr key={log.id} className={`hover:bg-slate-50/50 transition ${selectedLogs.includes(log.id) ? 'bg-indigo-50/30' : ''}`}>
                            {userMode === 'admin' && (
                               <td className="px-8 py-5 text-center">
                                 <input
                                   type="checkbox"
                                   checked={selectedLogs.includes(log.id)}
                                   onChange={(e) => {
                                      if (e.target.checked) setSelectedLogs([...selectedLogs, log.id]);
                                      else setSelectedLogs(selectedLogs.filter(id => id !== log.id));
                                   }}
                                   className="w-5 h-5 accent-indigo-600 rounded cursor-pointer"
                                 />
                               </td>
                            )}
                            <td className="px-8 py-5 text-xs text-slate-400">{log.timestamp}</td>
                            <td className="px-8 py-5 font-black">{log.studentName}</td>
                            <td className={`px-8 py-5 text-center font-black ${log.amount >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>{log.amount >= 0 ? '+' : ''}{log.amount}</td>
                            <td className="px-8 py-5 text-slate-500">{log.reason}</td>
                            <td className="px-8 py-5 text-right">
                              {userMode === 'admin' ? (
                                <button onClick={() => rollbackLog(log)} className="p-2 text-sky-500 hover:bg-sky-50 rounded-lg">
                                  <RotateCcw size={16}/>
                                </button>
                              ) : (
                                <span className="text-[8px] text-slate-300">READ ONLY</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeSubPage === 'hell_list' && (
                <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8">
                   <div className="text-center space-y-4 mb-12">
                      <h3 className="text-5xl font-black text-rose-600 tracking-widest drop-shadow-sm flex items-center justify-center gap-4">
                         <Skull size={48} /> 帝國懲戒名單 <Skull size={48} />
                      </h3>
                      <p className="text-slate-500 font-bold text-lg tracking-widest uppercase">The Blacklist / Underworld Directory</p>
                   </div>

                   {/* 褫奪公權區塊 */}
                   <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-600 to-rose-900"></div>
                      <h3 className="text-3xl font-black text-white mb-8 flex items-center gap-3"><Ban className="text-rose-500" size={36}/> 褫奪公權名單</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                         {students.filter(s => s.isDeprived).map(s => (
                            <div key={s.id} className="bg-slate-800/80 p-8 rounded-3xl border-2 border-slate-700 flex flex-col items-center justify-center relative">
                               {s.depriveEndDate && todayStr >= s.depriveEndDate && <div className="absolute top-4 right-4 bg-emerald-500 text-white text-xs font-black px-3 py-1 rounded-full animate-pulse shadow-lg">期滿可解除</div>}
                               <div className="text-6xl mb-4 grayscale opacity-80">{getJobIcon(s)}</div>
                               <div className="text-4xl font-black text-white tracking-widest">{s.name}</div>
                               <div className="mt-4 text-rose-400 font-bold bg-rose-950/50 px-4 py-2 rounded-xl">
                                  {s.depriveEndDate ? `處刑期至: ${s.depriveEndDate}` : '無期限'}
                               </div>
                            </div>
                         ))}
                         {students.filter(s => s.isDeprived).length === 0 && <p className="text-slate-500 font-bold col-span-full text-center py-10 text-xl">目前無人遭到褫奪公權。</p>}
                      </div>
                   </div>

                   {/* 地獄組 VMax 區塊 */}
                   <div className="bg-purple-950 border border-purple-900 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden">
                      <h3 className="text-3xl font-black text-purple-100 mb-8 flex items-center gap-3"><Skull className="text-purple-400" size={32}/> 地獄組 VMax <span className="text-sm font-bold text-purple-400 ml-2">(EXP獲取減半)</span></h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                         {students.filter(s => !s.isDeprived && s.points < identityConfig.vmaxThreshold).map(s => (
                            <div key={s.id} className="bg-purple-900/50 p-8 rounded-3xl border-2 border-purple-800 flex flex-col items-center justify-center">
                               <div className="text-6xl mb-4 opacity-90">{getJobIcon(s)}</div>
                               <div className="text-4xl font-black text-purple-50 tracking-widest">{s.name}</div>
                               <div className="mt-4 text-purple-300 font-black text-2xl">{s.points} 原石</div>
                            </div>
                         ))}
                         {students.filter(s => !s.isDeprived && s.points < identityConfig.vmaxThreshold).length === 0 && <p className="text-purple-400/50 font-bold col-span-full text-center py-10 text-xl">深淵目前空無一人。</p>}
                      </div>
                   </div>

                   {/* 地獄組區塊 */}
                   <div className="bg-rose-950 border border-rose-900 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden">
                      <h3 className="text-3xl font-black text-rose-100 mb-8 flex items-center gap-3"><Flame className="text-rose-500" size={32}/> 地獄組</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                         {students.filter(s => !s.isDeprived && s.points < identityConfig.hellThreshold && s.points >= identityConfig.vmaxThreshold).map(s => (
                            <div key={s.id} className="bg-rose-900/40 p-8 rounded-3xl border-2 border-rose-800 flex flex-col items-center justify-center">
                               <div className="text-6xl mb-4">{getJobIcon(s)}</div>
                               <div className="text-4xl font-black text-rose-50 tracking-widest">{s.name}</div>
                               <div className="mt-4 text-rose-300 font-black text-2xl">{s.points} 原石</div>
                            </div>
                         ))}
                         {students.filter(s => !s.isDeprived && s.points < identityConfig.hellThreshold && s.points >= identityConfig.vmaxThreshold).length === 0 && <p className="text-rose-400/50 font-bold col-span-full text-center py-10 text-xl">地獄目前空無一人。</p>}
                      </div>
                   </div>
                </div>
              )}

              {activeSubPage === 'transfer' && ['admin', 'monitor'].includes(userMode) && (
                <div className="space-y-10 animate-in slide-in-from-bottom-8 flex justify-center">
                   {/* 點數轉移 */}
                   <div className="bg-white p-10 rounded-[2.5rem] border shadow-xl max-w-2xl w-full">
                     <h3 className="text-xl font-black mb-8 flex items-center gap-3"><Send size={24} className="text-sky-500"/> 安全點數轉移</h3>
                     <div className="space-y-6">
                       <div className="grid grid-cols-2 gap-4">
                         <select value={transfer.from} onChange={(e) => setTransfer({...transfer, from: e.target.value})} className="bg-slate-50 p-4 rounded-2xl border font-bold outline-none">
                           <option value="">轉出...</option>{students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.points})</option>)}
                         </select>
                         <select value={transfer.to} onChange={(e) => setTransfer({...transfer, to: e.target.value})} className="bg-slate-50 p-4 rounded-2xl border font-bold outline-none">
                           <option value="">轉入...</option>{students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                         </select>
                       </div>
                       <input type="number" value={transfer.amount} onChange={(e) => setTransfer({...transfer, amount: parseInt(e.target.value) || 0})} placeholder="轉移點數" className="w-full bg-slate-50 p-4 rounded-2xl border font-bold" />
                       <button onClick={() => { 
                         const f = students.find(s => s.id === parseInt(transfer.from)); 
                         const t = students.find(s => s.id === parseInt(transfer.to)); 
                         if (!f || !t || f.points < transfer.amount) {
                           setModalConfig({ isOpen: true, type: 'info', message: '轉移失敗：請確認選擇對象且轉出方餘額充足。' });
                           return;
                         }
                         updateStudentData(f.id, -transfer.amount, 0, `點數轉移至 ${t.name}`); 
                         updateStudentData(t.id, transfer.amount, 0, `收到來自 ${f.name} 點數`); 
                         setTransfer({ from: '', to: '', amount: 0 }); 
                         setModalConfig({ isOpen: true, type: 'info', message: `成功將 ${transfer.amount} 原石從 ${f.name} 轉移至 ${t.name}` });
                       }} className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black shadow-lg hover:bg-indigo-700 transition">確認轉移</button>
                     </div>
                   </div>
                </div>
              )}

              {activeSubPage === 'god' && userMode === 'admin' && (
                <div className="space-y-10 animate-in slide-in-from-bottom-8">
                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                        {/* 系統密碼管理 */}
                        <div className="bg-slate-900 text-white p-10 rounded-[3rem] shadow-2xl space-y-6 lg:col-span-2">
                          <h3 className="text-xl font-black flex items-center gap-2"><KeyRound className="text-sky-400"/> 系統登入密碼管理</h3>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            <div className="space-y-2"><label className="text-[10px] font-black uppercase tracking-widest text-slate-400">管理者密碼</label><input type="text" value={passwords.admin} onChange={(e) => setPasswords({...passwords, admin: e.target.value})} className="w-full bg-white/10 border-none rounded-xl p-3 font-black text-white outline-none focus:ring-2 focus:ring-sky-500" /></div>
                            <div className="space-y-2"><label className="text-[10px] font-black uppercase tracking-widest text-slate-400">班長密碼</label><input type="text" value={passwords.monitor} onChange={(e) => setPasswords({...passwords, monitor: e.target.value})} className="w-full bg-white/10 border-none rounded-xl p-3 font-black text-white outline-none focus:ring-2 focus:ring-sky-500" /></div>
                            <div className="space-y-2"><label className="text-[10px] font-black uppercase tracking-widest text-slate-400">衛生股長密碼</label><input type="text" value={passwords.hygiene} onChange={(e) => setPasswords({...passwords, hygiene: e.target.value})} className="w-full bg-white/10 border-none rounded-xl p-3 font-black text-white outline-none focus:ring-2 focus:ring-sky-500" /></div>
                            <div className="space-y-2"><label className="text-[10px] font-black uppercase tracking-widest text-slate-400">老闆密碼</label><input type="text" value={passwords.boss} onChange={(e) => setPasswords({...passwords, boss: e.target.value})} className="w-full bg-white/10 border-none rounded-xl p-3 font-black text-white outline-none focus:ring-2 focus:ring-sky-500" /></div>
                          </div>
                        </div>

                        {/* 規則 */}
                        <div className="bg-white p-10 rounded-[3rem] border shadow-sm space-y-6"><h3 className="text-xl font-black flex items-center gap-2"><Zap className="text-amber-500"/> 規則 (拖曳)</h3><div className="space-y-2 max-h-64 overflow-y-auto pr-2 custom-scrollbar">{rules.map((r, i) => (<div key={r.id} draggable onDragStart={(e) => handleDragStart(e, i)} onDragOver={handleDragOver} onDrop={() => handleDropSort(i, 'rules')} className={`flex items-center gap-3 p-3 bg-slate-50 rounded-2xl cursor-move border ${draggedIndex === i ? 'opacity-40' : ''}`}><GripVertical className="text-slate-300" size={16}/><input value={r.label} onChange={(e) => setRules(rules.map(x => x.id === r.id ? {...x, label: e.target.value} : x))} className="flex-1 bg-transparent font-bold outline-none"/><input type="number" value={r.value} onChange={(e) => setRules(rules.map(x => x.id === r.id ? {...x, value: parseInt(e.target.value) || 0} : x))} className="w-16 bg-white border rounded-lg text-center font-black text-indigo-600"/><button onClick={() => setRules(rules.filter(x => x.id !== r.id))}><Trash2 size={16} className="text-slate-300 hover:text-rose-500"/></button></div>))}</div><textarea value={bulkRuleInput} onChange={(e) => setBulkRuleInput(e.target.value)} placeholder="名稱,數值 (換行)" className="w-full h-24 bg-slate-50 border rounded-2xl p-4 font-bold text-sm outline-none mt-4" /><button onClick={() => { const ls = bulkRuleInput.split('\n').filter(l => l.includes(',')); setRules([...rules, ...ls.map(l => ({ id: Date.now()+Math.random(), label: l.split(',')[0].trim(), value: parseInt(l.split(',')[1]) || 0 }))]); setBulkRuleInput(""); }} className="bg-amber-500 text-white px-6 py-2 rounded-xl font-black shadow-lg hover:bg-amber-600 transition">批次新增</button></div>
                        <div className="bg-white p-10 rounded-[3rem] border shadow-sm space-y-6"><h3 className="text-xl font-black flex items-center gap-2"><ShoppingBag className="text-indigo-600"/> 商品 (拖曳)</h3><div className="space-y-2 max-h-64 overflow-y-auto pr-2 custom-scrollbar">{shopItems.map((item, i) => (<div key={item.id} draggable onDragStart={(e) => handleDragStart(e, i)} onDragOver={handleDragOver} onDrop={() => handleDropSort(i, 'shop')} className={`flex items-center gap-3 p-3 bg-slate-50 rounded-2xl cursor-move border ${draggedIndex === i ? 'opacity-40' : ''}`}><GripVertical className="text-slate-300" size={16}/><input value={item.label} onChange={(e) => setShopItems(shopItems.map(x => x.id === item.id ? {...x, label: e.target.value} : x))} className="flex-1 bg-transparent font-bold outline-none"/><input type="number" value={item.price} onChange={(e) => setShopItems(shopItems.map(x => x.id === item.id ? {...x, price: parseInt(e.target.value) || 0} : x))} className="w-20 bg-white border rounded-lg text-center font-black text-amber-600"/><button onClick={() => setShopItems(shopItems.filter(x => x.id !== item.id))}><Trash2 size={16} className="text-slate-300 hover:text-rose-500"/></button></div>))}</div><textarea value={bulkShopInput} onChange={(e) => setBulkShopInput(e.target.value)} placeholder="名稱,原石 (換行)" className="w-full h-24 bg-slate-50 border rounded-2xl p-4 font-bold text-sm outline-none mt-4" /><button onClick={() => { const ls = bulkShopInput.split('\n').filter(l => l.includes(',')); setShopItems([...shopItems, ...ls.map(l => ({ id: Date.now()+Math.random(), label: l.split(',')[0].trim(), price: parseInt(l.split(',')[1]) || 0 }))]); setBulkShopInput(""); }} className="bg-indigo-600 text-white px-6 py-2 rounded-xl font-black shadow-lg hover:bg-indigo-700 transition">批次新增</button></div>
                        
                        {/* 身分門檻設定 */}
                        <div className="bg-slate-900 text-white p-10 rounded-[3rem] shadow-2xl space-y-6 lg:col-span-2">
                           <h3 className="text-xl font-black flex items-center gap-2"><Skull className="text-rose-500"/> 地獄組身分門檻設定</h3>
                           <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                              <div className="space-y-2"><label className="text-[10px] font-black uppercase tracking-widest text-rose-300">地獄組 (無法購買)</label><input type="number" value={identityConfig.hellThreshold} onChange={(e) => setIdentityConfig({...identityConfig, hellThreshold: parseInt(e.target.value) || 0})} className="w-full bg-white/10 border-none rounded-xl p-4 font-black text-white text-2xl" /></div>
                              <div className="space-y-2"><label className="text-[10px] font-black uppercase tracking-widest text-purple-300">VMax (經驗減半)</label><input type="number" value={identityConfig.vmaxThreshold} onChange={(e) => setIdentityConfig({...identityConfig, vmaxThreshold: parseInt(e.target.value) || 0})} className="w-full bg-white/10 border-none rounded-xl p-4 font-black text-white text-2xl" /></div>
                              <div className="space-y-2"><label className="text-[10px] font-black uppercase tracking-widest text-slate-400">褫奪公權天數(不含假日)</label><input type="number" value={identityConfig.depriveDays ?? 3} onChange={(e) => setIdentityConfig({...identityConfig, depriveDays: parseInt(e.target.value) || 0})} className="w-full bg-white/10 border-none rounded-xl p-4 font-black text-white text-2xl" /></div>
                           </div>
                        </div>
                        
                        {/* 基礎設定 & 直調 */}
                        <div className="bg-white p-10 rounded-[3rem] border shadow-sm space-y-8 lg:col-span-2"><h3 className="text-xl font-black flex items-center gap-2"><RefreshCw className="text-sky-500"/> 點數覆寫 & 清單</h3><div className="grid grid-cols-1 md:grid-cols-3 gap-6"><div className="col-span-2 grid grid-cols-2 gap-4 max-h-[300px] overflow-y-auto pr-2 border-r border-slate-100">{students.map(s => (<div key={s.id} className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl"><span className="flex-1 font-bold text-sm truncate">{s.name}</span><input type="number" value={s.points} onChange={(e) => setStudents(students.map(x => x.id === s.id ? {...x, points: parseInt(e.target.value) || 0} : x))} className="w-20 bg-white border rounded text-center font-black" /></div>))}</div><div className="space-y-4"><textarea value={dutyList.join('\n')} onChange={(e) => setDutyList(e.target.value.split('\n'))} className="w-full h-32 bg-slate-50 border p-3 rounded-xl text-xs font-bold" placeholder="職務列表" /><textarea value={areaList.join('\n')} onChange={(e) => setAreaList(e.target.value.split('\n'))} className="w-full h-32 bg-slate-50 border p-3 rounded-xl text-xs font-bold" placeholder="區域列表" /></div></div></div>

                        {/* 資料備份與還原 */}
                        <div className="bg-slate-900 text-white p-10 rounded-[3rem] shadow-2xl space-y-6 lg:col-span-2">
                          <h3 className="text-xl font-black flex items-center gap-2"><Download className="text-sky-400"/> 系統資料備份與還原</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div className="space-y-4"><p className="text-xs text-slate-400 font-bold">將目前系統所有的名冊、任務、歷史紀錄下載為 JSON 檔案，妥善保存。</p><button onClick={handleExportJSON} className="w-full bg-sky-600 hover:bg-sky-500 text-white py-4 rounded-2xl font-black transition-colors flex justify-center items-center gap-2"><Download size={18}/> 匯出 JSON 備份</button></div>
                            <div className="space-y-4"><p className="text-xs text-slate-400 font-bold">選擇之前備份的 JSON 檔案並覆蓋還原目前系統的所有資料。</p><label className="w-full bg-slate-700 hover:bg-slate-600 text-white py-4 rounded-2xl font-black transition-colors flex justify-center items-center gap-2 cursor-pointer"><Upload size={18}/> 匯入 JSON 還原<input type="file" accept=".json" onChange={handleImportJSON} className="hidden" /></label></div>
                          </div>
                          
                          <div className="pt-4 border-t border-slate-700 mt-6">
                            <h4 className="text-sm font-black text-rose-400 uppercase mb-4 tracking-widest flex items-center gap-2">
                              <AlertCircle size={16} /> 系統容量管理 (若存檔變慢可執行)
                            </h4>
                            <button 
                              onClick={() => {
                                 setModalConfig({
                                   isOpen: true, type: 'confirm', message: '確定要刪除「30天前」的已結算作業與討伐紀錄嗎？(這將有效縮減系統容量，且不會影響學生目前點數)',
                                   onConfirm: () => {
                                     const thirtyDaysAgoStr = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
                                     setCommissions(prev => prev.filter(c => c.date >= thirtyDaysAgoStr || Object.keys(c.settledStates || {}).length === 0));
                                     setSubjugations(prev => prev.filter(s => s.date >= thirtyDaysAgoStr));
                                     setModalConfig({ isOpen: true, type: 'info', message: '已成功清理 30 天前的舊任務紀錄！' });
                                   }
                                 });
                              }}
                              className="bg-rose-500/20 text-rose-400 px-4 py-2 rounded-xl font-bold text-xs hover:bg-rose-500 hover:text-white transition border border-rose-500/30"
                            >
                              一鍵清理 30 天前的舊任務紀錄
                            </button>
                          </div>
                        </div>

                     </div>
                </div>
              )}
            </div>
          )}

          {/* --- 作業中心 --- */}
          {activeSystem === 'homework' && userMode !== 'boss' && (
            <div className="space-y-10 text-left">
              <header className="flex justify-between items-end">
                <div>
                  <h2 className="text-4xl font-black text-slate-900 tracking-tight">作業登記與審核</h2>
                  <p className="text-slate-500 mt-2 font-bold text-sm">狀態切換：未交(灰) ➔ 準時(綠) ➔ 補交(橘) ➔ 缺交(紅)</p>
                  <p className="text-indigo-500 font-bold text-sm mt-1">※ 檢視繳交日期 {filterDate} (對應發布日 {getPrevWorkdayStrLocal(filterDate)}) 之任務</p>
                </div>
                <div className="flex gap-4 items-center">
                  <button onClick={() => setFilterDate(todayStr)} className="text-xs font-black text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-2 rounded-xl transition shadow-sm">回到今日</button>
                  <div className="bg-white p-4 rounded-2xl border flex items-center gap-4 shadow-sm"><div className="text-[10px] font-black text-slate-400 uppercase">篩選日期:</div><input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} className="font-bold text-sm outline-none text-indigo-600" /></div>
                </div>
              </header>

              <div className="flex gap-4 mb-4 border-b border-slate-200 pb-4">
                 <button onClick={() => setHwView('daily')} className={`px-6 py-2 rounded-xl font-black text-sm transition-colors ${hwView === 'daily' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}`}>每日登記視圖</button>
                 <button onClick={() => setHwView('missing')} className={`px-6 py-2 rounded-xl font-black text-sm transition-colors ${hwView === 'missing' ? 'bg-rose-500 text-white shadow-lg' : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}`}>缺交名單查詢</button>
              </div>

              {hwView === 'daily' && (
                <div className="space-y-8">
                  {commissions.filter(c => getNextWorkdayStrLocal(c.date) === filterDate).map(c => (
                    <div key={c.id} className="bg-white p-10 rounded-[3rem] border shadow-sm">
                      <div className="flex justify-between items-center mb-6">
                        <div className="text-left"><span className="text-[10px] font-black bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full uppercase tracking-widest">任務審核</span><h3 className="text-2xl font-black text-slate-900 mt-3">{c.title}</h3></div>
                        <div className="text-right text-[10px] font-black uppercase text-slate-400 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                          <span className="text-emerald-500">準時 +{c.points}</span><span className="mx-2">|</span>
                          <span className="text-amber-500">補交 +{commLatePointsReward}</span><span className="mx-2">|</span>
                          <span className="text-rose-500">缺交 -{commMissedPointsPenalty}</span>
                        </div>
                      </div>
                      
                      {userMode !== 'boss' && (
                         <div className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl mb-8 border border-slate-100">
                            <div className="flex gap-3">
                              <button onClick={() => markRemaining(c.id, 'on_time')} className="bg-emerald-100 text-emerald-700 px-4 py-2 rounded-xl text-xs font-black hover:bg-emerald-200 transition shadow-sm flex items-center gap-2"><CheckCircle size={14}/> 剩餘全設為準時</button>
                              <button onClick={() => markRemaining(c.id, 'missing')} className="bg-rose-100 text-rose-700 px-4 py-2 rounded-xl text-xs font-black hover:bg-rose-200 transition shadow-sm flex items-center gap-2"><XCircle size={14}/> 剩餘全設為缺交</button>
                            </div>
                            <div className="flex flex-col items-end">
                              <button onClick={() => handleConfirmCommission(c.id)} className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-black hover:bg-indigo-700 transition shadow-lg shadow-indigo-600/30 flex items-center gap-2">
                                 ✅ 確認並結算獎勵
                              </button>
                              {hwSettleFeedback[c.id] && (
                                 <span className="text-emerald-600 text-sm font-black mt-2 bg-emerald-50 px-3 py-1 rounded-lg">{hwSettleFeedback[c.id]}</span>
                              )}
                            </div>
                         </div>
                      )}

                      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                        {students.map(s => { 
                          const isSub = c.submissions?.includes(s.id); 
                          const isLate = c.lateSubmissions?.includes(s.id);
                          const isMiss = c.missingSubmissions?.includes(s.id);
                          const isGod = s.job === '神皇';
                          const isExempt = c.exemptSubmissions?.includes(s.id) || isGod;
                          const usedToday = s.lastHwMedalUseDate === todayStr;

                          return (
                            <div key={s.id} className="relative flex flex-col pt-3">
                              {/* LV15/25/35/45 作業免交金牌按鈕 */}
                              {s.hwMedals > 0 && !isSub && !isExempt && !s.isOnLeave && !isGod && (
                                 <button 
                                   onClick={(e) => { 
                                     e.stopPropagation(); 
                                     if (usedToday) {
                                       setModalConfig({ isOpen: true, type: 'info', message: '一人一天只能使用一張免寫作業券喔！' });
                                       return;
                                     }
                                     handleUseHwMedal(s.id, c.id); 
                                   }} 
                                   className={`absolute -top-1 -right-1 text-white rounded-full w-8 h-8 flex items-center justify-center shadow-lg z-20 transition ${usedToday ? 'bg-slate-300 cursor-not-allowed' : 'bg-sky-400 hover:bg-sky-500 hover:scale-110'}`} 
                                   title={usedToday ? "今日已使用過免寫券" : "使用免寫券免除此項作業"}
                                 >
                                   🎫
                                 </button>
                              )}
                              
                              <button disabled={userMode === 'boss' || s.isOnLeave || isExempt} onClick={() => toggleCommissionState(s.id, c.id)} className={`flex flex-col items-center justify-center p-6 rounded-3xl border-2 transition-all duration-300 h-full ${s.isOnLeave ? 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed' : isExempt ? (isGod ? 'bg-amber-50 border-amber-300 opacity-80 cursor-default' : 'bg-sky-50 border-sky-300 opacity-80 cursor-default') : isSub ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-md' : isLate ? 'bg-amber-50 border-amber-500 text-amber-700 shadow-md' : isMiss ? 'bg-rose-50 border-rose-500 text-rose-700 shadow-md' : 'bg-white border-slate-100 text-slate-300 hover:border-indigo-300'}`}>
                                <span className={`text-3xl mb-1 ${(!isSub && !isLate && !isMiss && !s.isOnLeave && !isExempt) ? 'opacity-50 grayscale' : ''}`}>{getJobIcon(s)}</span>
                                <span className={`text-sm font-black ${(!isSub && !isLate && !isMiss && !s.isOnLeave && !isExempt) ? 'text-slate-400' : ''}`}>{s.name}</span>
                                {s.isOnLeave && <div className="absolute top-2 right-2 bg-amber-100 text-amber-600 text-[8px] font-black px-2 py-0.5 rounded-full border border-amber-200">請假</div>}
                                {isGod && <div className="mt-3 text-[10px] bg-gradient-to-r from-amber-200 to-yellow-400 text-amber-900 px-3 py-1 rounded-full font-black shadow-sm flex items-center gap-1">✨ 神之豁免</div>}
                                {!isGod && isExempt && <div className="mt-3 text-[10px] bg-sky-400 text-white px-3 py-1 rounded-full font-black shadow-sm flex items-center gap-1">🎫 免寫券</div>}
                                {isSub && !isExempt && <CheckCircle className="mt-3 text-emerald-500" size={18}/>}
                                {isLate && !isExempt && <Clock className="mt-3 text-amber-500" size={18}/>}
                                {isMiss && !isExempt && <XCircle className="mt-3 text-rose-500" size={18}/>}
                                {!isSub && !isLate && !isMiss && !s.isOnLeave && !isExempt && <div className="mt-3 w-4 h-4 rounded-full border-2 border-slate-200" />}
                              </button>
                              
                              {(userMode === 'admin' || userMode === 'monitor') && c.submissionTimes?.[s.id] && !isExempt && (
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[9px] font-bold px-3 py-1 rounded-full whitespace-nowrap shadow-md z-10">
                                  {c.submissionTimes[s.id].split(' ')[1] || c.submissionTimes[s.id]}
                                </div>
                              )}
                            </div>
                          ); 
                        })}
                      </div>
                    </div>
                  ))}
                  {commissions.filter(c => getNextWorkdayStrLocal(c.date) === filterDate).length === 0 && <div className="p-20 text-center text-slate-300 font-black border-2 border-dashed border-slate-200 rounded-[3rem]">該日期無需要繳交的作業</div>}
                </div>
              )}

              {hwView === 'missing' && (
                <div className="bg-white p-10 rounded-[3rem] border shadow-sm space-y-6">
                   <div className="flex flex-col md:flex-row justify-between items-center border-b pb-6 gap-4">
                     <h3 className="text-2xl font-black text-rose-500 flex items-center gap-3"><AlertCircle size={28}/> 學生積欠任務總表</h3>
                     <select value={missingQueryStudent} onChange={e => setMissingQueryStudent(e.target.value)} className="bg-rose-50 border-2 border-rose-200 text-rose-600 font-black rounded-xl px-6 py-3 outline-none hover:bg-rose-100 transition cursor-pointer">
                        <option value="all">🔍 顯示全班總覽</option>
                        {students.map(s => <option key={s.id} value={String(s.id)}>{s.name}</option>)}
                     </select>
                   </div>
                   <div className="space-y-4">
                     {students.filter(s => missingQueryStudent === 'all' || String(s.id) === missingQueryStudent).map(s => {
                        const missingComms = commissions.filter(c => c.missingSubmissions?.includes(s.id) && !c.exemptSubmissions?.includes(s.id) && s.job !== '神皇');
                        const missingSubs = allSubjugations.filter(sub => {
                            if (s.job === '神皇') return false;
                            if (sub.date > todayStr) return false; // 尚未到期的不顯示積欠
                            if (sub.completedBy?.includes(s.id)) return false; // 已完成的不顯示積欠
                            
                            // 如果是作業訂正延伸的任務
                            if (sub.isDerived) {
                                const originalComm = commissions.find(c => c.id === sub.originalCommId);
                                if (originalComm?.exemptSubmissions?.includes(s.id)) return false; // 免交作業者無需訂正
                                // 若作業根本還沒交(缺交)，則先算在缺交作業裡，不重複顯示為缺訂正，等補交了才要求訂正
                                if (!originalComm?.submissions?.includes(s.id) && !originalComm?.lateSubmissions?.includes(s.id)) return false;
                            }
                            return true;
                        });

                        if (missingComms.length === 0 && missingSubs.length === 0) return null;
                        
                        return (
                          <div key={s.id} className="p-6 bg-white border-2 border-rose-100 rounded-3xl flex flex-col md:flex-row items-start gap-6 shadow-sm hover:shadow-md transition">
                             <div className="w-16 h-16 bg-rose-50 rounded-2xl flex items-center justify-center text-3xl shrink-0">{getJobIcon(s)}</div>
                             <div className="flex-1 w-full">
                               <div className="font-black text-slate-800 text-xl mb-3 flex items-center gap-3">
                                 {s.name} <span className="text-xs text-white bg-rose-500 px-3 py-1 rounded-full shadow-sm">積欠 {missingComms.length + missingSubs.length} 項</span>
                               </div>
                               <div className="flex flex-wrap gap-3">
                                  {missingComms.map(mc => (
                                     <div key={`mc-${mc.id}`} className="text-sm font-bold text-rose-700 bg-rose-50 px-4 py-2 rounded-xl border border-rose-200 flex items-center gap-2">
                                       <span className="bg-white px-2 py-1 rounded text-[10px] text-rose-400">作業應交: {getNextWorkdayStrLocal(mc.date)}</span>
                                       <span>{mc.title}</span>
                                       {userMode === 'admin' && (
                                           <button onClick={() => handleDirectLateSubmission(s.id, mc.id)} className="ml-2 bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] px-3 py-1 rounded-lg shadow-sm transition">補交</button>
                                       )}
                                     </div>
                                  ))}
                                  {missingSubs.map(ms => (
                                     <div key={`ms-${ms.id}`} className="text-sm font-bold text-orange-700 bg-orange-50 px-4 py-2 rounded-xl border border-orange-200 flex items-center gap-2">
                                       <span className="bg-white px-2 py-1 rounded text-[10px] text-orange-400">討伐/訂正: {ms.date}</span>
                                       <span>{ms.title}</span>
                                       {userMode === 'admin' && (
                                           <button onClick={() => toggleSubjugation(s.id, ms.id)} className="ml-2 bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] px-3 py-1 rounded-lg shadow-sm transition">完成</button>
                                       )}
                                     </div>
                                  ))}
                               </div>
                             </div>
                          </div>
                        )
                     })}
                     {students.filter(s => missingQueryStudent === 'all' || String(s.id) === missingQueryStudent).every(s => {
                         const missingComms = commissions.filter(c => c.missingSubmissions?.includes(s.id) && !c.exemptSubmissions?.includes(s.id) && s.job !== '神皇');
                         const missingSubs = allSubjugations.filter(sub => {
                             if (s.job === '神皇') return false;
                             if (sub.date > todayStr) return false;
                             if (sub.completedBy?.includes(s.id)) return false;
                             if (sub.isDerived) {
                                 const originalComm = commissions.find(c => c.id === sub.originalCommId);
                                 if (originalComm?.exemptSubmissions?.includes(s.id)) return false;
                                 if (!originalComm?.submissions?.includes(s.id) && !originalComm?.lateSubmissions?.includes(s.id)) return false;
                             }
                             return true;
                         });
                         return missingComms.length === 0 && missingSubs.length === 0;
                     }) && (
                        <div className="text-center text-emerald-500 font-black p-12 bg-emerald-50 rounded-[2rem] border-2 border-emerald-100 flex flex-col items-center justify-center gap-4">
                          <CheckCircle size={48} className="opacity-50"/>
                          <span className="text-xl">太棒了！所選範圍內目前沒有任何積欠的任務。</span>
                        </div>
                     )}
                   </div>
                </div>
              )}
            </div>
          )}

          {/* --- 冒險者工會 --- */}
          {activeSystem === 'guild' && userMode !== 'boss' && (
            <div className="space-y-10 text-left">
              <header className="flex justify-between items-end"><div><h2 className="text-4xl font-black text-indigo-950 tracking-tight">公會系統</h2></div>{activeSubPage === 'calendar' && (<div className="flex items-center gap-4 bg-white p-2 rounded-2xl border shadow-sm"><button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth()-1)))} className="p-2 hover:bg-slate-50 rounded-xl transition"><ChevronLeft size={20} /></button><span className="font-black text-lg min-w-[140px] text-center">{currentDate.getFullYear()} / {currentDate.getMonth() + 1}</span><button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth()+1)))} className="p-2 hover:bg-slate-50 rounded-xl transition"><ChevronRight size={20}/></button></div>)}</header>
              
              {/* 今日任務公告欄 */}
              {activeSubPage === 'calendar' && (
                <div className="bg-gradient-to-r from-indigo-900 to-slate-900 p-10 rounded-[3rem] shadow-xl text-white mb-10 animate-in fade-in relative overflow-hidden">
                  <div className="flex items-center gap-4 mb-8 relative z-10">
                     <div className="bg-indigo-500 p-3 rounded-2xl shadow-lg"><ClipboardList size={32} className="text-white"/></div>
                     <h3 className="text-3xl font-black tracking-widest text-indigo-50 text-shadow">今日公會任務佈告欄</h3>
                     <span className="ml-auto text-indigo-200 font-black bg-white/10 px-4 py-2 rounded-xl text-lg border border-indigo-500/30">{todayStr}</span>
                  </div>

                  {specialQuests.filter(q => q.isVisible).length > 0 && (
                    <div className="mb-6 bg-amber-500/20 border-2 border-amber-500/50 p-6 rounded-3xl relative z-10">
                      <h4 className="text-lg font-black text-amber-300 uppercase tracking-widest mb-4 flex items-center gap-2"><Sparkles size={20}/> 🌟 傳說級特殊任務</h4>
                      <ul className="space-y-4">
                         {specialQuests.filter(q => q.isVisible).map(q => (
                           <li key={q.id} className="bg-amber-950/50 p-5 rounded-2xl flex justify-between items-center border border-amber-500/50 shadow-inner">
                             <span className={`font-black text-amber-100 text-2xl tracking-wide ${q.isMosaic && userMode !== 'admin' ? 'blur-md select-none opacity-80' : ''}`}>{q.title}</span>
                             <div className="flex gap-2">
                               <span className="text-xs bg-amber-600 px-3 py-1.5 rounded-xl font-black uppercase shadow-sm">EXP {q.exp}</span>
                               <span className="text-xs bg-amber-500 px-3 py-1.5 rounded-xl font-black uppercase shadow-sm">原石 {q.points}</span>
                             </div>
                           </li>
                         ))}
                      </ul>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                     <div className="bg-white/5 border border-indigo-500/30 p-8 rounded-3xl backdrop-blur-sm">
                        <h4 className="text-lg font-black text-indigo-300 uppercase tracking-widest mb-5 flex items-center gap-2"><Target size={20}/> 今日委託 (回家作業)</h4>
                        <ul className="space-y-4">
                           {commissions.filter(c => c.date === todayStr).map(c => (
                             <li key={c.id} className="bg-indigo-950/80 p-5 rounded-2xl flex justify-between items-center border border-indigo-800/50 shadow-sm">
                               <span className="font-black text-indigo-100 text-2xl tracking-wide">⚔️ {c.title}</span>
                               <span className="text-xs bg-indigo-600 px-3 py-1.5 rounded-xl font-black uppercase">EXP {c.exp}</span>
                             </li>
                           ))}
                           {commissions.filter(c => c.date === todayStr).length === 0 && <li className="text-indigo-400/50 italic text-lg font-bold p-4">今日無委託佈達</li>}
                        </ul>
                     </div>
                     <div className="bg-rose-900/20 border border-rose-500/30 p-8 rounded-3xl backdrop-blur-sm">
                        <h4 className="text-lg font-black text-rose-300 uppercase tracking-widest mb-5 flex items-center gap-2"><Flame size={20}/> 今日討伐 (訂正項目)</h4>
                        <ul className="space-y-4">
                           {allSubjugations.filter(c => c.date === todayStr).map(c => (
                             <li key={c.id} className="bg-rose-950/80 p-5 rounded-2xl flex justify-between items-center border border-rose-900/50 shadow-sm">
                               <span className="font-black text-rose-100 text-2xl tracking-wide">🔥 {c.title}</span>
                               <span className="text-xs bg-rose-600 px-3 py-1.5 rounded-xl font-black uppercase">EXP {c.exp}</span>
                             </li>
                           ))}
                           {allSubjugations.filter(c => c.date === todayStr).length === 0 && <li className="text-rose-400/50 italic text-lg font-bold p-4">今日無討伐懸賞</li>}
                        </ul>
                     </div>
                  </div>
                  <Shield size={300} className="absolute -bottom-20 -right-20 text-white opacity-5 rotate-12 pointer-events-none" />
                </div>
              )}

              {/* 日曆詳情 Modal */}
              {selectedDateDetails && (<div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in"><div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl p-10 relative overflow-hidden text-left"><button onClick={() => setSelectedDateDetails(null)} className="absolute top-8 right-8 text-slate-400 hover:text-rose-500"><X size={28}/></button><div className="flex items-center gap-4 mb-8"><div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-black">{selectedDateDetails.day}</div><div><h4 className="text-2xl font-black text-slate-900">任務詳情：{selectedDateDetails.dateStr}</h4><p className="text-slate-400 text-[10px] font-black uppercase tracking-widest tracking-tight">Guild Mission Log Details</p></div></div><div className="space-y-6 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar"><h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b pb-2">當日委託 (作業)</h5>{commissions.filter(c => c.date === selectedDateDetails.dateStr).map(c => (<div key={c.id} className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl flex justify-between items-center"><span className="font-bold text-slate-800">⚔️ {c.title}</span><div className="flex items-center gap-3"><span className="text-xs font-black text-indigo-600">已交 {c.submissions?.length || 0} | 免交 {c.exemptSubmissions?.length || 0}</span>{(userMode === 'admin' || userMode === 'monitor') && (<button onClick={() => setCommissions(commissions.filter(x => x.id !== c.id))} className="text-rose-400 hover:text-rose-600 bg-white p-1.5 rounded-lg shadow-sm"><Trash2 size={14}/></button>)}</div></div>))}<h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b pb-2 mt-8">當日討伐 (訂正)</h5>{allSubjugations.filter(s => s.date === selectedDateDetails.dateStr).map(s => (<div key={s.id} className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex justify-between items-center"><span className="font-bold text-slate-800">🔥 {s.title}</span><div className="flex items-center gap-3"><span className="text-xs font-black text-rose-600">{s.completedBy?.length || 0}/{students.length} 完成</span>{(userMode === 'admin' || userMode === 'monitor') && (<button onClick={() => { if (s.isDerived) { setDeletedDerived(prev => [...prev, s.originalCommId]); } else { setSubjugations(subjugations.filter(x => x.id !== s.id)); } }} className="text-rose-400 hover:text-rose-600 bg-white p-1.5 rounded-lg shadow-sm"><Trash2 size={14}/></button>)}{(userMode === 'admin' || userMode === 'monitor') && s.isDerived && (<div className="text-[10px] text-slate-400 font-bold bg-slate-100 px-2 py-1 rounded">自動生成</div>)}</div></div>))}</div>
              {userMode === 'admin' && (
                <label className="flex items-center gap-3 mt-8 p-4 bg-slate-50 rounded-2xl border cursor-pointer border-slate-200">
                  <input type="checkbox" checked={holidays.includes(selectedDateDetails.dateStr)} onChange={() => setHolidays(prev => prev.includes(selectedDateDetails.dateStr) ? prev.filter(d => d !== selectedDateDetails.dateStr) : [...prev, selectedDateDetails.dateStr])} className="w-5 h-5 accent-rose-500 rounded" />
                  <div><div className="font-black text-rose-600 text-sm">設為國定假日 / 停課日</div><div className="text-[10px] text-slate-400 font-bold">自動產生的討伐任務將會跳過此日期順延。</div></div>
                </label>
              )}
              </div></div>)}

              {activeSubPage === 'calendar' && (<div className="bg-white rounded-[2.5rem] border overflow-hidden shadow-sm animate-in fade-in"><div className="grid grid-cols-7 border-b bg-indigo-50/30 font-black text-slate-400 text-[10px] tracking-widest uppercase py-4">{['SUN','MON','TUE','WED','THU','FRI','SAT'].map(d => <div key={d} className="text-center">{d}</div>)}</div><div className="grid grid-cols-7 gap-px bg-slate-100">{calendarDays.map((day, idx) => { if (!day) return <div key={idx} className="bg-slate-50/30 min-h-[140px]"></div>; const dStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth()+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`; const dC = commissions.filter(c => c.date === dStr); const dS = allSubjugations.filter(s => s.date === dStr); const isHoli = holidays.includes(dStr); return (<div key={idx} onClick={() => setSelectedDateDetails({day, dateStr: dStr})} onDragOver={handleDragOver} onDrop={e => handleDropOnDate(e, dStr)} className={`bg-white min-h-[140px] p-4 transition-all hover:bg-indigo-50 cursor-pointer ${isHoli ? 'bg-rose-50/30 pattern-diagonal-lines pattern-rose-100 pattern-size-4' : ''}`}><span className={`text-sm font-black ${dStr === todayStr ? 'bg-indigo-600 text-white w-8 h-8 flex items-center justify-center rounded-xl shadow-md' : isHoli ? 'text-rose-400' : 'text-slate-400'}`}>{day}</span><div className="mt-2 space-y-1">{dC.map(c => <div key={c.id} draggable={userMode === 'admin' || userMode === 'monitor'} onDragStart={(e) => handleDragTaskStart(e, 'comm', c.id)} className="text-[9px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded border border-indigo-100 font-bold truncate cursor-move">⚔️ {c.title}</div>)}{dS.map(s => <div key={s.id} draggable={(userMode === 'admin' || userMode === 'monitor') && !s.isDerived} onDragStart={(e) => !s.isDerived && handleDragTaskStart(e, 'sub', s.id)} className={`text-[9px] px-1.5 py-0.5 rounded border font-bold truncate ${s.isDerived ? 'bg-slate-50 text-slate-500 border-slate-200' : 'bg-rose-50 text-rose-700 border-rose-100 cursor-move'}`}>🔥 {s.title}</div>)}</div></div>); })}</div></div>)}

              {activeSubPage === 'roster' && (
                <div className="space-y-6 animate-in fade-in">
                  <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-6 rounded-3xl border shadow-sm gap-4">
                     <div className="flex items-center gap-3"><div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl"><Users size={20}/></div><h3 className="font-black text-lg text-slate-800">冒險者狀態與任務審核</h3></div>
                     <div className="flex items-center gap-3"><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">檢視/補交日期:</span><input type="date" value={rosterDate} onChange={(e) => setRosterDate(e.target.value)} className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl font-bold text-sm text-indigo-600 outline-none" /></div>
                  </div>
                  
                  {/* 特殊任務考核區 */}
                  {specialQuests.filter(q => q.isVisible).length > 0 && (
                     <div className="bg-amber-50 p-6 rounded-[2.5rem] border border-amber-200 shadow-sm mb-6">
                        <h4 className="text-amber-600 font-black mb-4 flex items-center gap-2"><Sparkles/> 活躍的特殊任務審核</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                           {specialQuests.filter(q => q.isVisible).map(q => (
                             <div key={q.id} className="bg-white p-4 rounded-2xl shadow-sm border border-amber-100">
                               <div className="font-black text-slate-800 mb-3 text-lg flex items-center gap-2">
                                 {q.isMosaic ? <Grid3X3 size={16} className="text-amber-400"/> : null} 
                                 <span className={q.isMosaic && userMode !== 'admin' ? 'blur-md opacity-80 select-none' : ''}>{q.title}</span>
                               </div>
                               <div className="flex flex-wrap gap-2">
                                 {students.filter(s => !s.isOnLeave).map(s => {
                                   const isDone = q.completedBy?.includes(s.id);
                                   return (
                                     <button key={s.id} disabled={userMode === 'boss'} onClick={() => toggleSpecialQuest(s.id, q.id)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${isDone ? 'bg-amber-500 text-white border-amber-500 shadow-sm' : 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-amber-100 hover:text-amber-600'}`}>{s.name}</button>
                                   )
                                 })}
                               </div>
                             </div>
                           ))}
                        </div>
                     </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">{students.map(s => {
                     const availableNextJobs = getAvailableNextJobs(s.job, s.level);
                     const canChangeJob = availableNextJobs.length > 0;
                     const isGod = s.job === '神皇';

                     return (
                        <div key={s.id} className="bg-white rounded-[2.5rem] p-8 border shadow-sm relative overflow-hidden"><div className="flex justify-between items-start mb-6"><div className="flex gap-4"><div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center text-3xl shadow-inner relative group">{getJobIcon(s)}{s.level >= 30 && (userMode === 'admin' || userMode === 'monitor') && (<button onClick={() => setAvatarModalConfig({ isOpen: true, studentId: s.id })} className="absolute -top-2 -right-2 bg-pink-500 text-white p-1 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110" title="更換專屬頭像"><Palette size={12}/></button>)}</div><div><h4 className="text-xl font-black flex items-center gap-2"><span onClick={() => { if(canChangeJob && userMode !== 'boss') setJobModalConfig({ isOpen: true, studentId: s.id, availableJobs: availableNextJobs }); }} className={`transition-all ${canChangeJob && userMode !== 'boss' ? 'cursor-pointer text-indigo-600 hover:text-amber-500 underline decoration-wavy decoration-amber-400' : ''}`} title={canChangeJob ? "點擊選擇進階職業" : ""}>{s.name}</span><div className="flex gap-1 ml-1">{s.amulets > 0 && Array.from({ length: s.amulets }).map((_, i) => (<button key={`amulet-${i}`} onClick={() => userMode !== 'boss' && updateStudentData(s.id, 0, 0, "使用免死金牌", -1)} className={`text-amber-500 transition drop-shadow-sm text-base ${userMode !== 'boss' ? 'hover:scale-125 cursor-pointer' : 'cursor-default'}`} title={userMode !== 'boss' ? "點擊消耗免死金牌" : "免死金牌"}>🏅</button>))}{s.hwMedals > 0 && !isGod && Array.from({ length: s.hwMedals }).map((_, i) => (<button key={`hwMedal-${i}`} onClick={() => userMode !== 'boss' && updateStudentData(s.id, 0, 0, "管理員手動扣除免寫券", 0, -1)} className={`text-sky-500 transition drop-shadow-sm text-base ${userMode !== 'boss' ? 'hover:scale-125 cursor-pointer' : 'cursor-default'}`} title={userMode !== 'boss' ? "點擊扣除免寫作業券" : "免寫作業券"}>🎫</button>))}</div></h4><div className="flex items-center gap-2 mt-1"><span className="text-[10px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">{s.job} {isGod ? '' : `Lv.${s.level}`}</span>{canChangeJob && (<span className="text-[10px] bg-gradient-to-r from-amber-400 to-orange-500 text-white px-2 py-0.5 rounded font-black shadow-sm animate-pulse pointer-events-none">✨ 可轉職</span>)}{isGod && <span className="text-[10px] bg-gradient-to-r from-yellow-400 to-amber-500 text-white px-2 py-0.5 rounded font-black shadow-sm pointer-events-none">✨ 無上神權</span>}</div><div className="flex flex-wrap gap-1 mt-2">{s.level >= 10 && !isGod && <span className="text-[8px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200">🛍️ 購物-{skillConfig.discountLv10}%</span>}{s.level >= 20 && !isGod && <span className="text-[8px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200">📈 EXP+{skillConfig.expBoostLv20}%</span>}{s.level >= 30 && !isGod && <span className="text-[8px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200">🎨 解鎖自訂頭像</span>}</div></div></div><button onClick={() => userMode !== 'boss' && setStudents(students.map(x => x.id === s.id ? {...x, isOnLeave: !x.isOnLeave} : x))} className={`text-[10px] px-3 py-1 rounded-full font-black border ${s.isOnLeave ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-slate-50 text-slate-400'}`}>{s.isOnLeave ? "請假中" : "在線"}</button></div><div className="mb-4"><div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex justify-between"><span>指定日討伐 ({rosterDate})</span><span>Status</span></div><div className="grid gap-2">{allSubjugations.filter(sub => sub.date === rosterDate).map(sub => { const isDone = sub.completedBy.includes(s.id); return (<button key={sub.id} disabled={userMode === 'boss'} onClick={() => toggleSubjugation(s.id, sub.id)} className={`flex justify-between items-center p-2 rounded-xl border ${isDone ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-slate-50 border-slate-100 text-slate-400'}`}><span className="text-xs font-bold truncate text-left">{sub.title}</span>{isDone && <CheckCircle size={14} className="shrink-0 ml-2"/>}</button>); })}</div></div>
              <div className="space-y-4 relative z-10"><div className="space-y-2"><div className="flex justify-between items-end"><span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">目前經驗 / 升級所需</span><span className="text-xs font-black text-indigo-600">{isGod ? 'MAX' : `${s.exp} / ${getRequiredExp(s.level)}`}</span></div><div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200 shadow-inner"><div className="h-full bg-gradient-to-r from-indigo-400 to-indigo-600 transition-all duration-1000 shadow-[0_0_8px_rgba(79,70,229,0.3)]" style={{ width: isGod ? '100%' : `${(s.exp/getRequiredExp(s.level))*100}%` }}></div></div></div></div></div>
                     ); 
                  })}</div>
                </div>
              )}
              
              {activeSubPage === 'quests' && (
                <div className="space-y-10 animate-in slide-in-from-right-4">
                   <div className="flex justify-end bg-white p-6 rounded-3xl border shadow-sm items-center gap-6"><div className="text-[10px] font-black text-slate-400 uppercase">排程發布日期:</div><input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} className="font-bold text-sm outline-none text-indigo-600" /></div>
                   <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                      <section className="bg-white p-10 rounded-[3rem] border shadow-sm space-y-6"><h3 className="text-xl font-black flex items-center gap-2 text-indigo-800"><Target size={24} className="text-indigo-500"/> 委託 (當日作業)</h3><textarea value={bulkCommInput} onChange={(e) => setBulkCommInput(e.target.value)} placeholder="名稱 (換行隔開)..." className="w-full h-32 bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold text-sm outline-none" /><button onClick={() => { const ls = bulkCommInput.split('\n').filter(l => l.trim()); setCommissions([...commissions, ...ls.map((l, i) => ({ id: Date.now()+i, title: l, date: targetDate, exp: commExpReward, points: commPointsReward, submissions: [], lateSubmissions: [], missingSubmissions: [], exemptSubmissions: [], submissionTimes: {}, settledStates: {}, corrections: [] }))]); setBulkCommInput(""); }} className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black shadow-lg">確認預約發布</button></section>
                      <section className="bg-slate-900 text-white p-10 rounded-[3rem] shadow-2xl space-y-6 relative overflow-hidden"><h3 className="text-xl font-black flex items-center gap-2 relative z-10"><Flame size={24} className="text-rose-500"/> 額外討伐 (手動新增)</h3><p className="text-xs text-rose-300/80 font-bold relative z-10">※ 昨日委託的訂正任務會自動產生，此處僅用於發布額外任務。</p><textarea value={bulkSubInput} onChange={(e) => setBulkSubInput(e.target.value)} placeholder="名稱 (換行隔開)..." className="w-full h-32 bg-white/5 border-2 border-white/10 rounded-2xl p-4 font-bold text-sm outline-none text-white relative z-10" /><button onClick={() => { const ls = bulkSubInput.split('\n').filter(l => l.trim()); setSubjugations([...subjugations, ...ls.map((l, i) => ({ id: Date.now()+i, title: l, date: targetDate, exp: subExpReward, points: subPointsReward, completedBy: [] }))]); setBulkSubInput(""); }} className="w-full bg-rose-600 text-white py-4 rounded-2xl font-black shadow-lg relative z-10">確認預約發布</button><Shield size={200} className="absolute -bottom-10 -right-10 text-white opacity-[0.02] rotate-12" /></section>
                      
                      {userMode === 'admin' && (
                        <section className="bg-gradient-to-br from-amber-500 to-orange-600 text-white p-10 rounded-[3rem] shadow-2xl space-y-6 lg:col-span-2">
                          <h3 className="text-2xl font-black flex items-center gap-2"><Sparkles size={28} className="text-amber-100"/> 特殊任務發布管理</h3>
                          <p className="text-sm font-bold text-amber-100">發布可隨時開關顯示的傳說級長期任務，獎勵豐厚。</p>
                          <div className="flex gap-4">
                             <input type="text" value={bulkSpecialInput} onChange={(e) => setBulkSpecialInput(e.target.value)} placeholder="任務標題..." className="flex-1 bg-white/10 border-2 border-white/20 rounded-2xl p-4 font-bold text-white outline-none placeholder:text-amber-200/50" />
                             <button onClick={() => { if(bulkSpecialInput.trim()) { setSpecialQuests([...specialQuests, { id: Date.now(), title: bulkSpecialInput.trim(), exp: specialExpReward, points: specialPointsReward, isVisible: true, isMosaic: false, completedBy: [], completionTimes: {} }]); setBulkSpecialInput(""); } }} className="bg-white text-orange-600 px-8 py-4 rounded-2xl font-black shadow-lg hover:bg-orange-50 transition">發布</button>
                          </div>
                          <div className="space-y-3 mt-6">
                             {specialQuests.map(q => (
                                <div key={q.id} className="bg-white/10 border border-white/20 p-4 rounded-2xl flex justify-between items-center">
                                   <div className="flex items-center gap-3">
                                     {q.isMosaic && <div className="bg-purple-500 text-white text-[10px] font-black px-2 py-1 rounded uppercase tracking-widest">MOSAIC</div>}
                                     <span className="font-black text-lg">{q.title}</span>
                                   </div>
                                   <div className="flex items-center gap-3">
                                      <button onClick={() => setSpecialQuests(specialQuests.map(x => x.id === q.id ? {...x, isMosaic: !x.isMosaic} : x))} className={`p-2 rounded-xl transition ${q.isMosaic ? 'bg-purple-500/20 text-purple-200 hover:bg-purple-500/40' : 'bg-slate-500/20 text-slate-200 hover:bg-slate-500/40'}`} title="切換馬賽克隱藏">
                                        <Grid3X3 size={18}/>
                                      </button>
                                      <button onClick={() => setSpecialQuests(specialQuests.map(x => x.id === q.id ? {...x, isVisible: !x.isVisible} : x))} className={`p-2 rounded-xl transition ${q.isVisible ? 'bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/40' : 'bg-rose-500/20 text-rose-100 hover:bg-rose-500/40'}`} title="切換顯示">
                                        {q.isVisible ? <Eye size={18}/> : <EyeOff size={18}/>}
                                      </button>
                                      <button onClick={() => setSpecialQuests(specialQuests.filter(x => x.id !== q.id))} className="p-2 bg-white/5 text-white/50 hover:bg-rose-500 hover:text-white rounded-xl transition"><Trash2 size={18}/></button>
                                   </div>
                                </div>
                             ))}
                          </div>
                        </section>
                      )}
                   </div>
                </div>
              )}
              {activeSubPage === 'settings' && userMode === 'admin' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                  <div className="bg-white p-10 rounded-[3rem] border shadow-sm space-y-8 lg:col-span-2">
                    <h3 className="text-xl font-black flex items-center gap-2"><Settings className="text-indigo-600"/> 工會全局任務與等級設定</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 border-b pb-8">
                      <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase">準時委託 EXP</label><input type="number" value={commExpReward === 0 ? '' : commExpReward} onChange={(e) => setCommExpReward(parseInt(e.target.value) || 0)} className="w-full bg-slate-50 p-3 rounded-xl border font-black text-indigo-600" /></div>
                      <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase">準時委託 原石</label><input type="number" value={commPointsReward === 0 ? '' : commPointsReward} onChange={(e) => setCommPointsReward(parseInt(e.target.value) || 0)} className="w-full bg-slate-50 p-3 rounded-xl border font-black text-amber-500" /></div>
                      <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase">補交委託 EXP</label><input type="number" value={commLateExpReward === 0 ? '' : commLateExpReward} onChange={(e) => setCommLateExpReward(parseInt(e.target.value) || 0)} className="w-full bg-slate-50 p-3 rounded-xl border font-black text-indigo-400" /></div>
                      <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase">補交委託 原石</label><input type="number" value={commLatePointsReward === 0 ? '' : commLatePointsReward} onChange={(e) => setCommLatePointsReward(parseInt(e.target.value) || 0)} className="w-full bg-slate-50 p-3 rounded-xl border font-black text-amber-400" /></div>
                      <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase">缺交委託 扣除原石</label><input type="number" value={commMissedPointsPenalty === 0 ? '' : commMissedPointsPenalty} onChange={(e) => setCommMissedPointsPenalty(parseInt(e.target.value) || 0)} className="w-full bg-slate-50 p-3 rounded-xl border font-black text-rose-500" /></div>
                      <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase">討伐獲得 EXP</label><input type="number" value={subExpReward === 0 ? '' : subExpReward} onChange={(e) => setSubExpReward(parseInt(e.target.value) || 0)} className="w-full bg-slate-50 p-3 rounded-xl border font-black text-rose-600" /></div>
                      <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase">討伐獲得 原石</label><input type="number" value={subPointsReward === 0 ? '' : subPointsReward} onChange={(e) => setSubPointsReward(parseInt(e.target.value) || 0)} className="w-full bg-slate-50 p-3 rounded-xl border font-black text-amber-500" /></div>
                      <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase">全員討伐獎勵(原石)</label><input type="number" value={allClearBonus === 0 ? '' : allClearBonus} onChange={(e) => setAllClearBonus(parseInt(e.target.value) || 0)} className="w-full bg-slate-50 p-3 rounded-xl border font-black text-sky-600" /></div>
                      <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase">特殊任務 EXP</label><input type="number" value={specialExpReward === 0 ? '' : specialExpReward} onChange={(e) => setSpecialExpReward(parseInt(e.target.value) || 0)} className="w-full bg-slate-50 p-3 rounded-xl border font-black text-orange-500" /></div>
                      <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase">特殊任務 原石</label><input type="number" value={specialPointsReward === 0 ? '' : specialPointsReward} onChange={(e) => setSpecialPointsReward(parseInt(e.target.value) || 0)} className="w-full bg-slate-50 p-3 rounded-xl border font-black text-amber-600" /></div>
                    </div>
                    <div className="grid grid-cols-3 gap-6 border-b pb-8">
                      <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase">經驗倍率</label><input type="number" value={expRatio === 0 ? '' : expRatio} step="0.1" onChange={(e) => setExpRatio(parseFloat(e.target.value) || 0)} className="w-full bg-slate-50 p-3 rounded-xl border font-black text-sky-600" /></div>
                      <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase">升級基礎 EXP</label><input type="number" value={baseExpRequired === 0 ? '' : baseExpRequired} onChange={(e) => setBaseExpRequired(parseInt(e.target.value) || 0)} className="w-full bg-slate-50 p-3 rounded-xl border font-black text-emerald-600" /></div>
                      <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase">通膨係數</label><input type="number" value={expInflation === 0 ? '' : expInflation} step="0.05" onChange={(e) => setExpInflation(parseFloat(e.target.value) || 0)} className="w-full bg-slate-50 p-3 rounded-xl border font-black text-rose-600" /></div>
                    </div>
                    <div className="pt-4"><h4 className="text-sm font-black text-slate-400 uppercase mb-4 tracking-widest">冒險者數據微調 (管理員權限)</h4><div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                      {students.map(s => (
                        <div key={s.id} className="flex items-center gap-4 bg-slate-50 p-3 rounded-xl border">
                          <span className="w-1/3 text-sm font-bold truncate">{s.name} (LV.{s.level})</span>
                          <select value={s.job} onChange={(e) => adminUpdateStudentJob(s.id, s.job, e.target.value, s.totalExp)} className="w-1/3 bg-white border rounded-lg text-xs font-bold py-1.5 px-2 outline-none focus:border-indigo-400 text-slate-600">
                             {ALL_JOBS_LIST.map(job => <option key={job} value={job}>{job}</option>)}
                          </select>
                          <input type="number" value={Math.floor(s.totalExp || 0) === 0 ? '' : Math.floor(s.totalExp || 0)} onChange={(e) => forceSetStudentExp(s.id, parseInt(e.target.value) || 0)} className="w-1/3 bg-white border rounded-lg text-center font-black py-1" />
                        </div>
                      ))}
                    </div></div>
                  </div>
                  
                  <div className="bg-[#0f172a] text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden lg:col-span-2">
                    <h3 className="text-xl font-black flex items-center gap-2 relative z-10"><TrendingUp className="text-sky-400"/> 冒險者被動技能與職業樹狀圖設定</h3>
                    <div className="space-y-8 mt-8 relative z-10">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-white/5 border border-white/10 rounded-[2rem]">
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Lv.10 技能：購物折扣 (%)</label>
                            <div className="flex items-center gap-3">
                              <span className="text-2xl">🛍️</span>
                              <input type="number" value={skillConfig.discountLv10} onChange={(e) => setSkillConfig({...skillConfig, discountLv10: parseInt(e.target.value) || 0})} className="w-full bg-white/10 border-none rounded-xl p-3 font-black text-white outline-none focus:ring-2 focus:ring-sky-500" />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Lv.20 技能：經驗加成 (%)</label>
                            <div className="flex items-center gap-3">
                              <span className="text-2xl">📈</span>
                              <input type="number" value={skillConfig.expBoostLv20} onChange={(e) => setSkillConfig({...skillConfig, expBoostLv20: parseInt(e.target.value) || 0})} className="w-full bg-white/10 border-none rounded-xl p-3 font-black text-white outline-none focus:ring-2 focus:ring-sky-500" />
                            </div>
                          </div>
                       </div>
                       
                       <div>
                         <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">1. 可用圖示庫 (按住喜歡的圖示拖曳)</h4>
                         <div className="bg-slate-800/50 p-4 rounded-2xl mb-4 border border-slate-700">
                           <div className="flex flex-wrap gap-3">
                             {AVAILABLE_ICONS.map((icon, i) => (
                                <div key={i} draggable onDragStart={(e) => setDraggedIcon(icon)} className="text-3xl cursor-grab hover:scale-125 transition-transform drop-shadow-sm">{icon}</div>
                             ))}
                           </div>
                         </div>
                         
                         <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">2. 職業分支樹狀管理 (將上方圖示拖曳到對應職業前方的方塊中)</h4>
                         
                         <div 
                           onDragOver={handleDragOver}
                           onDrop={(e) => {
                               e.preventDefault(); e.stopPropagation();
                               const id = e.dataTransfer.getData('jobNodeId');
                               if (id && !draggedIcon) {
                                   setJobNodes(prev => prev.map(n => n.id === id ? { ...n, parentId: null } : n));
                               }
                           }}
                           className="bg-white/5 p-4 rounded-xl border border-dashed border-white/30 mb-4 text-center text-slate-400 font-bold hover:bg-white/10 transition"
                         >
                           📥 拖曳職業節點至此，可將其設為獨立的「基礎職業」支線
                         </div>

                         <div className="bg-white/5 p-6 rounded-3xl border border-white/10 max-h-[500px] overflow-y-auto custom-scrollbar">
                           {renderJobTree(null)}
                         </div>
                       </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* --- 衛生/潔牙登記中心 --- */}
          {activeSystem === 'hygiene' && (
            <div className="space-y-10">
              <header>
                <h2 className="text-4xl font-black text-rose-500 tracking-tight">衛生與潔牙管理</h2>
                <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em] mt-2">Daily Hygiene & Cleanliness Tracking</p>
              </header>
              
              {activeSubPage === 'daily' && (
                <div className="space-y-8">
                  <div className="flex justify-between items-center bg-white p-6 rounded-3xl border shadow-sm">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-rose-100 text-rose-500 rounded-2xl flex items-center justify-center font-black text-lg">{new Date().getDate()}</div>
                      <div>
                        <h4 className="text-xl font-black text-slate-900">今日登記</h4>
                        <p className="text-xs text-slate-400 font-bold">Registration for {new Date().toLocaleDateString()}</p>
                      </div>
                    </div>
                    <button onClick={handleConfirmHygiene} className="bg-rose-500 text-white px-6 py-3 rounded-2xl font-black hover:bg-rose-600 transition shadow-lg shadow-rose-500/30 flex items-center gap-2">
                       ✅ 確認並結算獎勵
                    </button>
                  </div>
                  <div className="bg-white rounded-[2.5rem] border overflow-hidden shadow-sm">
                    <table className="w-full text-left font-bold border-collapse">
                      <thead className="bg-rose-50 text-rose-500 text-xs uppercase tracking-widest">
                        <tr>
                          <th className="px-8 py-5 border-b border-rose-100">冒險者成員</th>
                          <th className="px-8 py-5 text-center border-b border-rose-100">今日打掃工作</th>
                          <th className="px-8 py-5 text-center border-b border-rose-100">今日潔牙登記</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {students.map(s => {
                          const status = dailyHygiene[s.id] || { clean: null, brush: null };
                          return (
                            <tr key={s.id} className={`hover:bg-slate-50 transition ${s.isOnLeave ? 'opacity-50 bg-slate-50' : ''}`}>
                              <td className="px-8 py-5">
                                <div className="flex items-center gap-3">
                                   <span className="text-2xl">{getJobIcon(s)}</span>
                                   <span className="text-slate-700 font-bold">{s.name}</span>
                                   {s.isOnLeave && <span className="bg-amber-100 text-amber-600 text-[10px] px-2 py-0.5 rounded-full font-black">請假</span>}
                                </div>
                              </td>
                              <td className="px-8 py-5 text-center">
                                <div className="flex justify-center gap-2">
                                  <button disabled={s.isOnLeave} onClick={() => toggleHygiene(s.id, 'clean', 'pass')} className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 transition ${status.clean === 'pass' ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-200' : 'bg-white border-slate-100 text-slate-300 hover:border-emerald-200'} ${s.isOnLeave ? 'cursor-not-allowed' : ''}`}><CheckCircle size={18}/></button>
                                  <button disabled={s.isOnLeave} onClick={() => toggleHygiene(s.id, 'clean', 'fail')} className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 transition ${status.clean === 'fail' ? 'bg-rose-500 border-rose-500 text-white shadow-lg shadow-rose-200' : 'bg-white border-slate-100 text-slate-300 hover:border-rose-200'} ${s.isOnLeave ? 'cursor-not-allowed' : ''}`}><X size={18}/></button>
                                </div>
                              </td>
                              <td className="px-8 py-5 text-center">
                                <div className="flex justify-center gap-2">
                                  <button disabled={s.isOnLeave} onClick={() => toggleHygiene(s.id, 'brush', 'pass')} className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 transition ${status.brush === 'pass' ? 'bg-sky-500 border-sky-500 text-white shadow-lg shadow-sky-200' : 'bg-white border-slate-100 text-slate-300 hover:border-sky-200'} ${s.isOnLeave ? 'cursor-not-allowed' : ''}`}><Smile size={18}/></button>
                                  <button disabled={s.isOnLeave} onClick={() => toggleHygiene(s.id, 'brush', 'fail')} className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 transition ${status.brush === 'fail' ? 'bg-rose-500 border-rose-500 text-white shadow-lg shadow-rose-200' : 'bg-white border-slate-100 text-slate-300 hover:border-rose-200'} ${s.isOnLeave ? 'cursor-not-allowed' : ''}`}><X size={18}/></button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeSubPage === 'config' && (
                <div className="bg-white p-10 rounded-[3rem] border shadow-sm space-y-8 max-w-2xl">
                  <h3 className="text-xl font-black flex items-center gap-2 text-rose-500"><Settings/> 獎懲數值設定</h3>
                  <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-4 p-6 bg-emerald-50/50 rounded-2xl border border-emerald-100">
                       <h4 className="text-sm font-black text-emerald-600 uppercase tracking-widest">打掃清潔</h4>
                       <div><label className="text-xs font-bold text-slate-400">完成獎勵 (原石)</label><input type="number" value={hygieneConfig.cleanReward === 0 ? '' : hygieneConfig.cleanReward} onChange={(e) => setHygieneConfig({...hygieneConfig, cleanReward: parseInt(e.target.value) || 0})} className="w-full mt-1 bg-white border p-2 rounded-lg font-black text-emerald-500" /></div>
                       <div><label className="text-xs font-bold text-slate-400">未做扣分 (原石)</label><input type="number" value={hygieneConfig.cleanPenalty === 0 ? '' : hygieneConfig.cleanPenalty} onChange={(e) => setHygieneConfig({...hygieneConfig, cleanPenalty: parseInt(e.target.value) || 0})} className="w-full mt-1 bg-white border p-2 rounded-lg font-black text-rose-500" /></div>
                    </div>
                    <div className="space-y-4 p-6 bg-sky-50/50 rounded-2xl border border-sky-100">
                       <h4 className="text-sm font-black text-sky-600 uppercase tracking-widest">中午潔牙</h4>
                       <div><label className="text-xs font-bold text-slate-400">完成獎勵 (原石)</label><input type="number" value={hygieneConfig.brushReward === 0 ? '' : hygieneConfig.brushReward} onChange={(e) => setHygieneConfig({...hygieneConfig, brushReward: parseInt(e.target.value) || 0})} className="w-full mt-1 bg-white border p-2 rounded-lg font-black text-sky-500" /></div>
                       <div><label className="text-xs font-bold text-slate-400">未做扣分 (原石)</label><input type="number" value={hygieneConfig.brushPenalty === 0 ? '' : hygieneConfig.brushPenalty} onChange={(e) => setHygieneConfig({...hygieneConfig, brushPenalty: parseInt(e.target.value) || 0})} className="w-full mt-1 bg-white border p-2 rounded-lg font-black text-rose-500" /></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </main>

      {/* 系統提示 Modal */}
      {modalConfig.isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white max-w-sm w-full rounded-[2rem] p-8 shadow-2xl text-center">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${modalConfig.type === 'confirm' ? 'bg-amber-100 text-amber-500' : 'bg-sky-100 text-sky-500'}`}>
              {modalConfig.type === 'confirm' ? <AlertCircle size={32} /> : <CheckCircle size={32} />}
            </div>
            <h3 className="text-xl font-black text-slate-800 mb-2">{modalConfig.type === 'confirm' ? '確認執行' : '系統提示'}</h3>
            <p className="text-slate-500 font-bold mb-8">{modalConfig.message}</p>
            <div className="flex gap-4">
              {modalConfig.type === 'confirm' && (
                <button onClick={() => setModalConfig({ isOpen: false, type: 'info', message: '', onConfirm: null })} className="flex-1 py-3 rounded-xl font-black bg-slate-100 text-slate-500 hover:bg-slate-200 transition">取消</button>
              )}
              <button onClick={() => { if(modalConfig.onConfirm) modalConfig.onConfirm(); setModalConfig({ isOpen: false, type: 'info', message: '', onConfirm: null }); }} className={`flex-1 py-3 rounded-xl font-black text-white transition ${modalConfig.type === 'confirm' ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-sky-600 hover:bg-sky-700'}`}>確認</button>
            </div>
          </div>
        </div>
      )}

      {/* 轉職 Modal */}
      {jobModalConfig.isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white max-w-lg w-full rounded-[3rem] p-10 shadow-2xl text-center relative overflow-hidden">
            <button onClick={() => setJobModalConfig({ isOpen: false, studentId: null, availableJobs: [] })} className="absolute top-8 right-8 text-slate-400 hover:text-rose-500"><X size={28}/></button>
            <div className="w-20 h-20 bg-amber-100 rounded-3xl flex items-center justify-center mx-auto mb-6 text-amber-500 shadow-inner">
              <Crown size={40} />
            </div>
            <h3 className="text-3xl font-black text-slate-900 mb-2">職業進階</h3>
            <p className="text-slate-500 font-bold mb-8">你的經驗已達標，請選擇未來的冒險之道！</p>
            
            <div className="grid grid-cols-2 gap-4">
              {jobModalConfig.availableJobs.map(job => (
                <button 
                  key={job} 
                  onClick={() => handleJobChange(job)}
                  className="flex flex-col items-center justify-center p-6 bg-slate-50 hover:bg-indigo-50 border-2 border-slate-100 hover:border-indigo-400 rounded-3xl transition-all group"
                >
                  <span className="text-4xl mb-3 group-hover:scale-110 transition-transform">{jobIcons[job] || "👤"}</span>
                  <span className="font-black text-slate-800 group-hover:text-indigo-700">{job}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 專屬頭像設定 Modal (Lv30 解鎖) */}
      {avatarModalConfig.isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white max-w-2xl w-full rounded-[3rem] p-10 shadow-2xl text-center relative overflow-hidden flex flex-col max-h-[90vh]">
            <button onClick={() => setAvatarModalConfig({ isOpen: false, studentId: null })} className="absolute top-8 right-8 text-slate-400 hover:text-rose-500"><X size={28}/></button>
            <div className="w-16 h-16 bg-pink-100 rounded-3xl flex items-center justify-center mx-auto mb-4 text-pink-500 shadow-inner shrink-0">
              <Palette size={32} />
            </div>
            <h3 className="text-3xl font-black text-slate-900 mb-2 shrink-0">自訂專屬頭像</h3>
            <p className="text-slate-500 font-bold mb-8 shrink-0">Lv.30 高階冒險者專屬特權，挑選最符合你的形象！</p>
            
            <div className="grid grid-cols-5 sm:grid-cols-8 gap-4 overflow-y-auto pr-2 custom-scrollbar pb-4">
              {AVAILABLE_ICONS.map((icon, idx) => (
                <button 
                  key={idx} 
                  onClick={() => handleAvatarChange(icon)}
                  className="aspect-square flex items-center justify-center text-3xl bg-slate-50 hover:bg-pink-50 border-2 border-slate-100 hover:border-pink-400 rounded-2xl transition-all hover:scale-110"
                >
                  {icon}
                </button>
              ))}
            </div>
            
            <div className="mt-6 pt-6 border-t border-slate-100 shrink-0">
               <button onClick={() => handleAvatarChange(null)} className="text-sm font-bold text-slate-400 hover:text-rose-500 transition">取消自訂，恢復預設職業圖示</button>
            </div>
          </div> 
        </div>
      )}
    </div>
  );
};

export default App;