import { Header } from './components/layout/Header';
import { Toasts } from './components/layout/Toasts';
import { useSession } from './store/useSession';
import { AdminView } from './views/AdminView';
import { WorkerView } from './views/WorkerView';

export default function App() {
  const role = useSession((s) => s.role);
  return (
    <div className="min-h-screen">
      <Header />
      <main key={role} className="animate-fade">{role === 'admin' ? <AdminView /> : <WorkerView />}</main>
      <Toasts />
    </div>
  );
}
