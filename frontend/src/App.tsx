import { Link } from "react-router-dom";
import { useGetHealthQuery } from "@/app/services/api";
import { logout } from "@/features/user/userSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export default function App() {
  const { data, isLoading, isError } = useGetHealthQuery();
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();

  const expiresLabel = user?.passwordExpiresAt
    ? new Date(user.passwordExpiresAt).toLocaleDateString("ru-RU")
    : null;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">SKZI</h1>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-gray-600">
            {user?.email}
            {user?.role === "ADMIN" && (
              <span className="ml-2 rounded bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                Администратор
              </span>
            )}
          </span>
          <Link to="/change-password" className="text-blue-600 hover:underline">
            Сменить пароль
          </Link>
          <button onClick={() => dispatch(logout())} className="text-blue-600 hover:underline">
            Выйти
          </button>
        </div>
      </div>
      <p className="mt-2 text-gray-600">
        Backend: {isLoading ? "проверка..." : isError ? "недоступен" : `${data?.status}, БД: ${data?.database}`}
      </p>
      {expiresLabel && (
        <p className="mt-1 text-xs text-gray-500">
          Пароль действует до {expiresLabel} (обязательная смена раз в 2 месяца, можно сменить раньше)
        </p>
      )}
    </div>
  );
}
