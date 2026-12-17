import { createContext, useContext } from 'react'

// The dashboard's toasts: ToastProvider (ui.jsx) shows them; useToast() adds one:
// toast(message, 'ok' | 'error').
export const ToastContext = createContext(() => {})
export const useToast = () => useContext(ToastContext)
