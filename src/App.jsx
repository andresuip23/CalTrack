import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { BottomNav } from './components/layout/BottomNav';
import { AccountBanner } from './components/daily/AccountBanner';
import { DayNav } from './components/daily/DayNav';
import { DailySummary } from './components/daily/DailySummary';
import { WorkoutCard } from './components/daily/WorkoutCard';
import { SlotSelector } from './components/daily/SlotSelector';
import { RecentMeals } from './components/daily/RecentMeals';
import { MealForm } from './components/daily/MealForm';
import { MealListBySlot } from './components/daily/MealListBySlot';
import { PresetsTab } from './components/presets/PresetsTab';
import { ProgressCharts } from './components/weekly/ProgressCharts';
import { HistoryList } from './components/weekly/HistoryList';
import { SettingsForm } from './components/settings/SettingsForm';
import { AccountCard } from './components/settings/AccountCard';
import { ExerciseSettings } from './components/settings/ExerciseSettings';
import { MealSlotsEditor } from './components/settings/MealSlotsEditor';
import { FoodSearchModal } from './components/modal/FoodSearchModal';

function MainContent() {
  const { activeTab } = useApp();

  return (
    <div className="min-h-dvh bg-bg text-fg">
      <BottomNav />
      <main className="md:pl-52 px-4 pt-4 pb-[calc(5rem+env(safe-area-inset-bottom))] md:px-8 md:pt-6 md:pb-10">
        <div className="max-w-5xl mx-auto space-y-6">
          <Header />

          {activeTab === 'daily' && (
            <>
              <AccountBanner />
              <DayNav />
              <div className="grid md:grid-cols-2 gap-x-10 gap-y-6 items-start">
                <div className="space-y-6">
                  <DailySummary />
                  <WorkoutCard />
                </div>
                <div className="space-y-6">
                  <SlotSelector />
                  <RecentMeals />
                  <MealForm />
                  <MealListBySlot />
                </div>
              </div>
            </>
          )}

          {activeTab === 'presets' && <PresetsTab />}

          {activeTab === 'weekly' && (
            <div className="space-y-8">
              <ProgressCharts />
              <HistoryList />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-xl space-y-8">
              <AccountCard />
              <SettingsForm />
              <ExerciseSettings />
              <MealSlotsEditor />
            </div>
          )}
        </div>
      </main>

      <FoodSearchModal />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}