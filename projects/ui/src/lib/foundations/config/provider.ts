import { InjectionToken, type Provider } from '@angular/core';

/** ng-primitives exposes the config provider but keeps its injection token private. */
export function configToken<T>(providers: Provider[]): InjectionToken<T> {
  const provider = providers[0];
  if (typeof provider === 'object' && 'provide' in provider) {
    const token: unknown = provider.provide;
    if (isToken<T>(token)) {
      return token;
    }
  }
  throw new TypeError('Expected a configuration token');
}

export function configValue(providers: Provider[]): unknown {
  const provider = providers[0];
  if (typeof provider === 'object' && 'useValue' in provider) {
    return provider.useValue;
  }
  throw new TypeError('Expected a configuration value');
}

function isToken<T>(token: unknown): token is InjectionToken<T> {
  return token instanceof InjectionToken;
}
