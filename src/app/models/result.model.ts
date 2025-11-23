// Modelo simplificado - gestionado en frontend
export interface Result {
  id: number;
  userId: number;
  labId: number;
  testDate: string;
  resultValue: string;
  normalRange: string;
  status: 'pendiente' | 'completado' | 'revisado';
  observations: string;
  userName?: string;
  labName?: string;
}
