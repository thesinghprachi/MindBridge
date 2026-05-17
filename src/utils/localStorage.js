const KEYS = {
  userProfile: 'mindbridge:userProfile',
  chatHistory: 'mindbridge:chatHistory',
  moodLogs: 'mindbridge:moodLogs',
  burnoutResult: 'mindbridge:burnoutResult',
  darkMode: 'mindbridge:darkMode',
  affirmations: 'mindbridge:affirmations',
  gratitudeLogs: 'mindbridge:gratitudeLogs',
  reframes: 'mindbridge:reframes',
};
let activeUserId = 'guest';

const safeRead = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const safeWrite = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const keyForUser = (baseKey) => `${baseKey}_${activeUserId}`;

export const setStorageUserId = (uid) => {
  activeUserId = uid || 'guest';
};

export const saveUserProfile = (profile) => safeWrite(keyForUser(KEYS.userProfile), profile);
export const getUserProfile = () => safeRead(keyForUser(KEYS.userProfile), null);

export const saveChatHistory = (messages) => safeWrite(keyForUser(KEYS.chatHistory), messages);
export const getChatHistory = () => safeRead(keyForUser(KEYS.chatHistory), []);

export const saveMoodLog = (log) => {
  const logs = getMoodLogs();
  const existing = logs.findIndex((item) => item.date === log.date);
  if (existing >= 0) logs[existing] = log;
  else logs.push(log);
  safeWrite(keyForUser(KEYS.moodLogs), logs.sort((a, b) => new Date(a.date) - new Date(b.date)));
};
export const getMoodLogs = () => safeRead(keyForUser(KEYS.moodLogs), []);

export const saveBurnoutResult = (result) => safeWrite(keyForUser(KEYS.burnoutResult), result);
export const getBurnoutResult = () => safeRead(keyForUser(KEYS.burnoutResult), null);

export const saveDarkMode = (enabled) => safeWrite(keyForUser(KEYS.darkMode), Boolean(enabled));
export const getDarkMode = () => safeRead(keyForUser(KEYS.darkMode), false);

export const saveAffirmations = (list) => safeWrite(keyForUser(KEYS.affirmations), list);
export const getAffirmations = () => safeRead(keyForUser(KEYS.affirmations), []);

export const saveGratitudeLogs = (list) => safeWrite(keyForUser(KEYS.gratitudeLogs), list);
export const getGratitudeLogs = () => safeRead(keyForUser(KEYS.gratitudeLogs), []);

export const saveReframes = (list) => safeWrite(keyForUser(KEYS.reframes), list);
export const getReframes = () => safeRead(keyForUser(KEYS.reframes), []);
