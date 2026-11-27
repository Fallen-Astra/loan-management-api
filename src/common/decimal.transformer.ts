import { ValueTransformer } from 'typeorm';

// MySQL returns DECIMAL as a string; convert it to a number in code.
export const decimalTransformer: ValueTransformer = {
  to: (value) => value,
  from: (value) => (value === null || value === undefined ? value : parseFloat(value)),
};