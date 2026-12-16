import { validationResult } from 'express-validator';
import { AppError } from '../utils/AppError.js';

// Returns middleware that runs validation checks
export function validate(validations) {
  // Old pattern: single middleware function, not array
  if (typeof validations === 'function' || !Array.isArray(validations)) {
    return (req, res, next) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new AppError(errors.array()[0].msg, 400);
      }
      next();
    };
  }
  
  // New pattern: array of validators
  return [
    ...validations,
    (req, res, next) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new AppError(errors.array()[0].msg, 400);
      }
      next();
    }
  ];
}
