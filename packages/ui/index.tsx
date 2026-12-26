import React from 'react';
export function Button({
  primary,
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { primary?: boolean }) {
  return (
    <button
      type="button"
      className={(primary ? 'primary ' : '') + className}
      {...props}
    />
  );
}
export function Modal({
  children,
  close,
  label,
}: {
  children: React.ReactNode;
  close: () => void;
  label: string;
}) {
  const ref = React.useRef<HTMLDialogElement>(null);
  React.useEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog ref={ref} onCancel={close} aria-label={label}>
      <Button className="x" onClick={close} aria-label={label}>
        ×
      </Button>
      {children}
    </dialog>
  );
}
export function Logo() {
  return (
    <strong className="logo">
      <svg width="37" height="37" viewBox="0 0 40 40" aria-hidden="true">
        <path d="M2 39V19a18 18 0 1136 0v2a18 18 0 01-18 18Z" fill="#078357" />
        <path d="M9 29Q9 8 23 9q9 0 9 10H22q-1 11-13 10" fill="#dbfbd6" />
        <circle cx="23" cy="15" r="3" fill="#12392e" />
        <path d="M22 19h13l-12 8Z" fill="#ffb42b" />
      </svg>{' '}
      Zinlingo
    </strong>
  );
}
