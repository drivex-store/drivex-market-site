// Variable Mapping: f -> emailPattern, e -> email, r -> acceptedPolicy, t -> consent, n -> errors, a -> trimmedEmail

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// NOTE: module id: 42242
export function validateNewsletterSignup({ email, acceptedPolicy, consent }) {
  const errors = {};
  const trimmedEmail = email.trim();
  if (!trimmedEmail) {
    errors.email = 'Email is required.';
  } else if (!emailPattern.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address.';
  }
  if (consent === 'checkbox' && !acceptedPolicy) {
    errors.policy = 'Please accept the privacy policy to continue.';
  }
  return errors;
}
