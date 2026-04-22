"use client";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export default function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div className="w-full max-w-md mx-auto mt-6 p-4 bg-red-500/20 border border-red-400/40 rounded-2xl backdrop-blur-sm">
      <div className="flex items-start gap-3">
        <AlertTriangle className="text-red-400 mt-0.5 shrink-0" size={20} />
        <div className="flex-1">
          <p className="text-red-200 font-medium text-sm">Something went wrong</p>
          <p className="text-red-300/80 text-sm mt-1">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-3 flex items-center gap-2 text-sm text-red-300 hover:text-white transition-colors"
        >
          <RefreshCw size={14} />
          Try again
        </button>
      )}
    </div>
  );
}