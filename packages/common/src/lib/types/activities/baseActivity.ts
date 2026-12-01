import z from 'zod/v4';
import { KSATElementSchema } from './ksat';

export enum MoveOnCriteriaEnum {
  Completed = 'completed',
  Passed = 'passed',
  CompletedAndPassed = 'completed-and-passed',
  NotApplicable = 'not-applicable',
}
export const moveOnCriteriaOptions = Object.values(MoveOnCriteriaEnum);

/** Display labels for move-on criteria (keep enum values as-is). */
export const moveOnCriteriaLabels: Record<string, string> = {
  completed: 'Завершено',
  passed: 'Сдано',
  'completed-and-passed': 'Завершено и сдано',
  'not-applicable': 'Не применимо',
};
export const BaseActivitySchema = z.object({
  rc5id: z.string().optional(),
  ksats: z.array(KSATElementSchema).optional(),
  moveOnCriteria: z.enum(MoveOnCriteriaEnum).optional(),
});

export type BaseActivity = z.infer<typeof BaseActivitySchema>;
