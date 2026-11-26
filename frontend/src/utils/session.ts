const SESSION_KEY = 'truthlens_session_id';

export function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return 'demo-session';
  
  let sessionId = localStorage.getItem(SESSION_KEY);
  if (!sessionId) {
    sessionId = generateUUID();
    localStorage.setItem(SESSION_KEY, sessionId);
  }
  return sessionId;
}

export function getSessionId(): string {
  return getOrCreateSessionId();
}

export function clearSession(): string {
  if (typeof window === 'undefined') return 'demo-session';
  localStorage.removeItem(SESSION_KEY);
  return getOrCreateSessionId();
}

function generateUUID(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
