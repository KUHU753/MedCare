import { useState, useEffect } from 'react';
import { Pill, Settings as SettingsIcon } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import AddMedicine from './pages/AddMedicine';
import Settings from './pages/Settings';
import ReminderAlert from './components/reminder/ReminderAlert';
import MissedDoseModal from './components/reminder/MissedDoseModal';
import Toast from './components/common/Toast';
import { useReminderEngine } from './hooks/useReminderEngine';
import { markDoseAsMissed, clearReminderForKey } from './services/reminderService';
import { loadSettings } from './services/storageService';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const { currentReminder, dismissReminder } = useReminderEngine();
  const [missedDose, setMissedDose] = useState(null);
  const [toast, setToast] = useState({ show: false, message: '', type: 'info' });
  const [missedDoseTimeout, setMissedDoseTimeout] = useState(null);

  useEffect(() => {
    document.title = 'DoseTime - Medicine Reminder';
  }, []);

  useEffect(() => {
    if (currentReminder) {
      if (missedDoseTimeout) {
        clearTimeout(missedDoseTimeout);
      }

      const settings = loadSettings();
      const timeout = setTimeout(() => {
        markDoseAsMissed(
          currentReminder.medicine.id,
          currentReminder.medicine.name,
          currentReminder.scheduledTime,
          currentReminder.reminderKey
        );
        setMissedDose(currentReminder);
        dismissReminder();
      }, settings.missedDoseThreshold * 60 * 1000);

      setMissedDoseTimeout(timeout);

      return () => {
        if (timeout) {
          clearTimeout(timeout);
        }
      };
    }
  }, [currentReminder, dismissReminder]);

  const handleReminderAction = (action) => {
    if (missedDoseTimeout) {
      clearTimeout(missedDoseTimeout);
      setMissedDoseTimeout(null);
    }

    const actionMessages = {
      taken: 'Medicine taken successfully',
      snoozed: 'Reminder snoozed for 10 minutes',
      skipped: 'Dose skipped'
    };

    setToast({
      show: true,
      message: actionMessages[action] || 'Action recorded',
      type: action === 'taken' ? 'success' : 'info'
    });
  };

  const handleNavigate = (page) => {
    setCurrentPage(page);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="container mx-auto">
          <div className="flex items-center justify-between py-6">
            <button
              onClick={() => handleNavigate('dashboard')}
              className="flex items-center gap-3 hover:opacity-80 transition-opacity"
            >
              <div className="w-12 h-12 bg-sky-500 rounded-xl flex items-center justify-center">
                <Pill size={28} className="text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900">DoseTime</h1>
            </button>

            <nav className="flex items-center gap-4">
              <button
                onClick={() => handleNavigate('dashboard')}
                className={`px-6 py-3 rounded-lg font-semibold text-lg transition-colors ${
                  currentPage === 'dashboard'
                    ? 'bg-sky-100 text-sky-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => handleNavigate('settings')}
                className={`p-3 rounded-lg transition-colors ${
                  currentPage === 'settings'
                    ? 'bg-sky-100 text-sky-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
                aria-label="Settings"
              >
                <SettingsIcon size={24} />
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="container mx-auto py-8">
        {currentPage === 'dashboard' && <Dashboard onNavigate={handleNavigate} />}
        {currentPage === 'add' && <AddMedicine onNavigate={handleNavigate} />}
        {currentPage === 'settings' && <Settings onNavigate={handleNavigate} />}
      </main>

      <ReminderAlert
        reminder={currentReminder}
        onDismiss={dismissReminder}
        onActionComplete={handleReminderAction}
      />

      <MissedDoseModal
        missedDose={missedDose}
        onClose={() => setMissedDose(null)}
      />

      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.show}
        onClose={() => setToast({ ...toast, show: false })}
        position="top-right"
      />
    </div>
  );
}

export default App;
