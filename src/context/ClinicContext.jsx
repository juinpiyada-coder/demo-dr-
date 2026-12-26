import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { seedData } from '../data/seedData';

const STORAGE_KEY = 'clinic_erp_golden_data_v1';
const ClinicContext = createContext(null);

export function ClinicProvider({ children }) {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return seedData;
  });

  const [lang, setLang] = useState(() => localStorage.getItem('clinic_erp_lang') || 'en');
  const [toast, setToast] = useState(null);
  const [demoUser, setDemoUser] = useState(() => {
    try {
      const u = localStorage.getItem('clinic_erp_demo_user');
      return u ? JSON.parse(u) : { email: 'admin@clinic.in', role: 'Clinic Admin' };
    } catch {
      return { email: 'admin@clinic.in', role: 'Clinic Admin' };
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
  }, [data]);

  useEffect(() => {
    localStorage.setItem('clinic_erp_lang', lang);
  }, [lang]);

  const toastTimer = useRef(null);

  // Clear the previous toast timer so rapid actions do not dismiss a newer toast early.
  const showToast = useCallback((message, type = 'success') => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, type });
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
  }, []);

  const addRecord = (moduleKey, record, prefix = 'REC') => {
    const newRecord = { ...record, id: `${prefix}-${Date.now().toString().slice(-5)}` };
    setData((prev) => ({
      ...prev,
      [moduleKey]: [newRecord, ...(prev[moduleKey] || [])],
    }));
    showToast('Record saved successfully!');
  };

  const updateRecord = (moduleKey, id, updated) => {
    setData((prev) => ({
      ...prev,
      [moduleKey]: (prev[moduleKey] || []).map((item) => (item.id === id ? { ...item, ...updated } : item)),
    }));
    showToast('Record updated successfully!');
  };

  const deleteRecord = (moduleKey, id) => {
    setData((prev) => ({
      ...prev,
      [moduleKey]: (prev[moduleKey] || []).filter((item) => item.id !== id),
    }));
    showToast('Record deleted.', 'info');
  };

  const resetDemoData = () => {
    setData(seedData);
    showToast('Demo data reset to defaults.');
  };

  return (
    <ClinicContext.Provider
      value={{
        data,
        lang,
        setLang,
        toast,
        showToast,
        addRecord,
        updateRecord,
        deleteRecord,
        resetDemoData,
        demoUser,
        setDemoUser,
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
}

export function useClinic() {
  return useContext(ClinicContext);
}
