import Modal from './Modal.jsx';

export default function ConfirmDialog({
  open, title, message, confirmLabel = 'Confirm', tone = 'danger', onConfirm, onCancel, children,
}) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onCancel}
      size="sm"
      footer={(
        <>
          <button type="button" className="btn btn-secondary" onClick={onCancel} data-autofocus>Cancel</button>
          <button type="button" className={`btn ${tone === 'danger' ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </>
      )}
    >
      <p className="muted">{message}</p>
      {children}
    </Modal>
  );
}
