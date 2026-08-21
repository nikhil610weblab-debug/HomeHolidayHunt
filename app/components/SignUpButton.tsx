"use client";

import { useAuthModal, type AuthRole } from "@/lib/AuthModalContext";

export default function SignUpButton({
  role,
  className,
  children,
}: {
  role?: AuthRole;
  className?: string;
  children: React.ReactNode;
}) {
  const { openSignup } = useAuthModal();
  return (
    <button onClick={() => openSignup(role)} className={className}>
      {children}
    </button>
  );
}
