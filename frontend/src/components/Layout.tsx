import { Link, Outlet } from "react-router-dom";
import { logout } from "@/features/user/userSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export const Layout = () => {
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();

  const expiresLabel = user?.passwordExpiresAt
    ? new Date(user.passwordExpiresAt).toLocaleDateString("ru-RU")
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900">
      <header className="bg-slate-800 text-white shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link to="/" className="text-lg font-semibold tracking-tight text-white hover:text-slate-200">
            Журнал учета средств криптографической информации
          </Link>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <div className="flex items-center gap-2 text-slate-200">
              <span>{user?.email}</span>
              {user?.role === "ADMIN" && (
                <span className="rounded bg-blue-500/30 px-2 py-0.5 text-xs font-medium text-blue-100">
                  Администратор
                </span>
              )}
              {expiresLabel && (
                <span className="text-xs text-slate-400">· пароль до {expiresLabel}</span>
              )}
            </div>
            <Link to="/change-password" className="text-slate-200 hover:text-white hover:underline">
              Сменить пароль
            </Link>
            <button
              type="button"
              onClick={() => dispatch(logout())}
              className="rounded bg-slate-700 px-3 py-1 text-white hover:bg-slate-600"
            >
              Выйти
            </button>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
};
