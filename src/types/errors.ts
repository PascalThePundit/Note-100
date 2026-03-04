export enum AIErrorType {
  SUBSCRIPTION_REQUIRED = 'SUBSCRIPTION_REQUIRED',
  RATE_LIMIT = 'RATE_LIMIT',
  GENERAL = 'GENERAL',
  NO_DATA = 'NO_DATA',
  INVALID_RESPONSE = 'INVALID_RESPONSE'
}

export class AIError extends Error {
  type: AIErrorType;

  constructor(message: string, type: AIErrorType) {
    super(message);
    this.type = type;
    this.name = 'AIError';
  }
}