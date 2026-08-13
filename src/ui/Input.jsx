import React from 'react';

export const Input = ({ label, error, className = '', ...props }) => {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
          {label}
        </label>
      )}
      <input
        className={`w-full bg-white border rounded-lg px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 transition-all duration-150 focus:outline-none focus:ring-2 ${
          error
            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
            : 'border-slate-300 focus:border-sky-500 focus:ring-sky-100'
        } ${className}`}
        {...props}
      />
      {error && <span className="text-xs font-semibold text-rose-600">{error}</span>}
    </div>
  );
};

export default Input;