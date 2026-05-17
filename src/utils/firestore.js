import { doc, setDoc, getDocs, collection, query, orderBy } from 'firebase/firestore';
import { db } from './firebase';
import { saveUserProfile, getMoodLogs, saveMoodLog, saveBurnoutResult, saveChatHistory } from './localStorage';

export const saveUserProfileCloud = async (uid, profile) => {
  if (uid) {
    try {
      await setDoc(doc(db, 'users', uid), profile, { merge: true });
    } catch (error) {
      console.error('Error saving profile to Firestore:', error);
    }
  }
  saveUserProfile(profile);
};

export const getMoodLogsCloud = async (uid) => {
  if (uid) {
    try {
      const q = query(collection(db, 'users', uid, 'moodLogs'), orderBy('date', 'asc'));
      const snapshot = await getDocs(q);
      const logs = [];
      snapshot.forEach((docSnap) => {
        logs.push(docSnap.data());
      });
      return logs;
    } catch (error) {
      console.error('Error fetching mood logs from Firestore:', error);
      return getMoodLogs();
    }
  }
  return getMoodLogs();
};

export const saveMoodLogCloud = async (uid, log) => {
  if (uid && log.date) {
    try {
      await setDoc(doc(db, 'users', uid, 'moodLogs', log.date), log, { merge: true });
    } catch (error) {
      console.error('Error saving mood log to Firestore:', error);
    }
  }
  saveMoodLog(log);
};

export const saveBurnoutResultCloud = async (uid, result) => {
  if (uid) {
    try {
      await setDoc(doc(db, 'users', uid), { burnoutResult: result }, { merge: true });
    } catch (error) {
      console.error('Error saving burnout result to Firestore:', error);
    }
  }
  saveBurnoutResult(result);
};

export const saveChatHistoryCloud = async (uid, messages) => {
  if (uid) {
    try {
      const limitedMessages = messages.slice(-50);
      await setDoc(doc(db, 'users', uid), { chatHistory: limitedMessages }, { merge: true });
    } catch (error) {
      console.error('Error saving chat history to Firestore:', error);
    }
  }
  saveChatHistory(messages);
};
