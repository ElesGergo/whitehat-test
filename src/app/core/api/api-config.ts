import { InjectionToken } from '@angular/core';

/**
 * Base URL of the casino content API. A token (rather than an environment
 * import) so multi-brand hosts can provide a different backend per brand.
 */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  factory: () => 'https://front-end-test.eu.stg.whg.tech',
});
