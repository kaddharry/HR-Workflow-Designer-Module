import { fetchWrapper } from './client';
import type { Automation } from '../types/workflow';

export function getAutomations(): Promise<Automation[]> {
  return fetchWrapper<Automation[]>('/api/automations');
}
