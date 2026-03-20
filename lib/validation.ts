/**
 * Validation utilities
 * Pure functions — no side effects, no dependencies.
 */

export type ValidationResult = string | null; // null = valid

export const validate = {
  required(value: string, label = 'This field'): ValidationResult {
    if (!value || !value.trim()) return `${label} is required.`;
    return null;
  },

  email(value: string): ValidationResult {
    if (!value || !value.trim()) return 'Email is required.';
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!pattern.test(value.trim())) return 'Enter a valid email address.';
    return null;
  },

  password(value: string): ValidationResult {
    if (!value) return 'Password is required.';
    if (value.length < 8) return 'Password must be at least 8 characters.';
    if (!/[A-Z]/.test(value)) return 'Include at least one uppercase letter.';
    if (!/[0-9]/.test(value)) return 'Include at least one number.';
    return null;
  },

  passwordConfirm(password: string, confirm: string): ValidationResult {
    if (!confirm) return 'Please confirm your password.';
    if (password !== confirm) return 'Passwords do not match.';
    return null;
  },

  name(value: string): ValidationResult {
    if (!value || !value.trim()) return 'Name is required.';
    if (value.trim().length < 2) return 'Name must be at least 2 characters.';
    if (value.trim().length > 80) return 'Name must be under 80 characters.';
    return null;
  },

  taskTitle(value: string): ValidationResult {
    if (!value || !value.trim()) return 'Title is required.';
    if (value.trim().length < 2) return 'Title must be at least 2 characters.';
    if (value.trim().length > 120) return 'Title must be under 120 characters.';
    return null;
  },

  taskDescription(value: string): ValidationResult {
    if (value && value.length > 1000) return 'Description must be under 1000 characters.';
    return null;
  },

  dueDate(value: string): ValidationResult {
    if (!value) return null; // Optional
    const d = new Date(value);
    if (isNaN(d.getTime())) return 'Please enter a valid date.';
    return null;
  },
};

/**
 * Run multiple validators and return first error found, or null.
 */
export function firstError(
  ...results: ValidationResult[]
): ValidationResult {
  return results.find((r) => r !== null) ?? null;
}
