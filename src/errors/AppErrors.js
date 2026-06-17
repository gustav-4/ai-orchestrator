class BaseAppError extends Error {
  constructor(message, metadata = {}) {
    super(message);
    this.name = this.constructor.name;
    this.timestamp = new Date().toISOString();
    this.metadata = metadata;
  }
}

class NetworkError extends BaseAppError {}
class TimeoutError extends BaseAppError {}
class ParsingError extends BaseAppError {}
class SchemaViolationError extends BaseAppError {}
class ModelRefusalError extends BaseAppError {}

export {
  BaseAppError,
  NetworkError,
  TimeoutError,
  ParsingError,
  SchemaViolationError,
  ModelRefusalError
};