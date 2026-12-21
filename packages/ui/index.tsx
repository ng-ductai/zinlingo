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
      <i>▶</i> Lingo
    </strong>
  );
}
