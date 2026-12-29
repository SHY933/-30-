export class BusinessError extends Error {
  constructor(public readonly code: string, message?: string) {
    super(message ?? code);
    this.name = 'BusinessError';
  }
}
