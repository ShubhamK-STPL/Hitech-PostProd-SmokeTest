/**
 * RETRY UTILITY
 * Ported specifically for the nested workflows in HitechDairy setup.
 */
export async function retryOperation<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  stepName: string = 'Operation'
): Promise<T> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`📍 ${stepName} - Attempt ${attempt}/${maxRetries}`);
      return await fn();
    } catch (error: any) {
      console.error(`❌ ${stepName} failed on attempt ${attempt}: ${error.message}`);
      if (attempt === maxRetries) {
        console.error(`🚨 ${stepName} failed after ${maxRetries} attempts`);
        throw error;
      }
      // Wait before retry
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
  throw new Error('unreachable');
}