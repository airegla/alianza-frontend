import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

export default function DetailViewModal({ isOpen, onClose, title, data }) {
  if (!data) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title || 'Detalle del Registro'}>
      <div className="user-form-space">
        <div className="bg-slate-50 p-4 rounded border border-slate-200 space-y-2 text-sm text-slate-700">
          {Object.entries(data).map(([key, val]) => {
            if (typeof val === 'object' && val !== null) return null;
            return (
              <div key={key} className="flex justify-between border-b border-slate-200 pb-1">
                <strong className="capitalize text-slate-800">{key}:</strong>
                <span>{String(val)}</span>
              </div>
            );
          })}
        </div>

        <div className="modal-actions">
          <Button variant="secondary" onClick={onClose}>Cerrar</Button>
        </div>
      </div>
    </Modal>
  );
}