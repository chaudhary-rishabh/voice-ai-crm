export type PmsErrorKind = 'timeout' | 'unavailable' | 'not_found' | 'bad_request' | 'auth' | 'network';

export class PmsError extends Error {
  constructor(
    public kind: PmsErrorKind,
    message: string,
    public status?: number,
  ) {
    super(message);
  }
  get retryable() {
    return this.kind === 'timeout' || this.kind === 'unavailable' || this.kind === 'network';
  }
}
