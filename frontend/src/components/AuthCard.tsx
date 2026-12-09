import type { ReactNode } from "react";

export const AuthCard = ({ title, description, children }: { title: string; description?: string; children: ReactNode }) => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
    <div className="w-full max-w-md bg-white border border-gray-200 rounded-lg shadow-sm p-8">
      <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
      {description && <p className="mt-2 text-sm text-gray-600">{description}</p>}
      <div className="mt-6">{children}</div>
    </div>
  </div>
);
