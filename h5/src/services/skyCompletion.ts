import catalog from '../generated/sky-completions.json';
import type { VapInfo } from './vapPlayer';

// Identity comes from the inspected original character, never translated text.
// Frost has no supplied completion film. It keeps its real saved static result.
export const skyCompletions: ReadonlyArray<{id:string;video:string;info:VapInfo}> = catalog;
export const skyCompletion = (id:string) => skyCompletions.find(item=>item.id===id);
