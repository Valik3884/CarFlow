export type Role = 'admin' | 'worker';

export interface User {
  id: string;
  name: string;
  role: Role;
  /** Inicjały do awatara */
  avatar: string;
  /** Kolor awatara (hex) */
  color: string;
  specialty: string;
}

export type ShiftStatus = 'offline' | 'pending' | 'active';

export interface Shift {
  workerId: string;
  status: ShiftStatus;
  startTime: number | null;
  endTime: number | null;
  requestedAt: number | null;
  /** Ostatnia prośba została odrzucona przez szefa */
  rejected?: boolean;
}

export interface Checkpoint {
  id: string;
  title: string;
  /** Stawka za etap w PLN */
  price: number;
  completed: boolean;
  /** Kto wykonał etap — pieniądze trafiają do tej osoby */
  doneBy: string | null;
  doneAt: number | null;
}

export type TaskStage = 'queue' | 'assigned' | 'in_progress' | 'review' | 'completed';

export type HoldReason = 'parts' | 'insurer' | 'client' | 'other';
export interface Hold { reason: HoldReason; note: string; since: number }

export type OrderSource = 'private' | 'insurance' | 'fleet';

export interface LogEntry { at: number; who: string | null; text: string }

export interface Task {
  id: string;
  carModel: string;
  plate: string;
  clientName: string;
  clientPhone: string;
  stage: TaskStage;
  assignedTo: string | null;
  checkpoints: Checkpoint[];
  urgent: boolean;
  /** Termin oddania auta, YYYY-MM-DD */
  deadline: string;
  createdAt: number;
  submittedAt: number | null;
  completedAt: number | null;
  /** Suma akordu wypłacona po zatwierdzeniu */
  payout: number | null;
  returnNote: string | null;
  returnCount: number;

  // Finanse zlecenia (netto)
  source: OrderSource;
  insurer: string;
  claimNo: string;
  /** Wartość zlecenia dla klienta / ubezpieczyciela, netto */
  orderValue: number;
  /** Części i materiały lakiernicze */
  partsCost: number;

  hold: Hold | null;
  log: LogEntry[];
}

export interface Payment {
  id: string;
  workerId: string;
  taskId: string;
  amount: number;
  at: number;
  carModel: string;
  plate: string;
  checkpoints: string[];
  /** Rozliczone = wypłacone pracownikowi */
  settled: boolean;
  settledAt: number | null;
}

export interface NewTaskInput {
  carModel: string;
  plate: string;
  clientName: string;
  clientPhone: string;
  urgent: boolean;
  deadline: string;
  source: OrderSource;
  insurer: string;
  claimNo: string;
  orderValue: number;
  partsCost: number;
  checkpoints: { title: string; price: number }[];
}
