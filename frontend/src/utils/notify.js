import toast from 'react-hot-toast';
import '@/styles/components/toast.css';

export const notify = {
  success: (message, options = {}) =>
    toast.success(message, { className: 'elms-toast elms-toast-success', ...options }),
  error: (message, options = {}) =>
    toast.error(message, { className: 'elms-toast elms-toast-error', ...options }),
  loading: (message, options = {}) =>
    toast.loading(message, { className: 'elms-toast', ...options }),
  dismiss: (id) => toast.dismiss(id),
};
