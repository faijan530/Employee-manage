export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.message === 'Network Error') {
    return 'Unable to reach the server. Please check your connection.';
  }
  return error.message || fallback;
}

export function extractValidationErrors(error) {
  const errors = error?.response?.data?.validationErrors;
  return errors && typeof errors === 'object' ? errors : {};
}

export function applyServerValidationErrors(error, setError) {
  const fieldErrors = extractValidationErrors(error);
  const entries = Object.entries(fieldErrors);
  entries.forEach(([field, message]) => {
    setError(field, { type: 'server', message });
  });
  return entries.length > 0;
}
