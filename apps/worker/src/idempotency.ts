export type ExistingCompletionLookup = (journeyId: string, scriptId: string) => Promise<boolean>;

export async function canRunJob(
  journeyId: string,
  scriptId: string,
  isAlreadyCompleted: ExistingCompletionLookup
): Promise<boolean> {
  const exists = await isAlreadyCompleted(journeyId, scriptId);
  return !exists;
}
