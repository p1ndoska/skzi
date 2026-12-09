import { useGetHealthQuery } from "@/app/services/api";
import { logout } from "@/features/user/userSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export default function App() {
  const { data, isLoading, isError } = useGetHealthQuery();
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();

  return (
    <div className="p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">SKZI</h1>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-gray-600">{user?.email}</span>
          <button onClick={() => dispatch(logout())} className="text-blue-600 hover:underline">
            Выйти
          </button>
        </div>
      </div>
      <p className="mt-2 text-gray-600">
        Backend: {isLoading ? "проверка..." : isError ? "недоступен" : `${data?.status}, БД: ${data?.database}`}
      </p>
    </div>
  );
}
