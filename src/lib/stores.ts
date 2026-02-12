import { writable } from 'svelte/store';
import type { DataWithDiagnostics, Profile } from './types';

export const notification = writable('');

export const localFile = writable<File | null>(null);
export const localData = writable<DataWithDiagnostics | Profile | null>(null);
