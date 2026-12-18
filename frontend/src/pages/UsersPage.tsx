import { useState } from "react";
import type { FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { BASE_URL } from "@/app/services/api";
import {
  useCreateUserMutation,
  useDeleteUserMutation,
  useGetUsersQuery,
} from "@/app/services/usersApi";
import { PasswordInput } from "@/components/PasswordInput";
import { getErrorMessage } from "@/lib/errors";
import { useAppSelector } from "@/store/hooks";

const formatDateTime = (iso: string | null | undefined) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("ru-RU");
};

export default function UsersPage() {
  const currentUser = useAppSelector((state) => state.auth.user);
  const { data: users = [], isLoading, isError } = useGetUsersQuery(undefined, {
    skip: currentUser?.role !== "ADMIN",
  });
  const [createUser, { isLoading: isCreating }] = useCreateUserMutation();
  const [deleteUser] = useDeleteUserMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"USER" | "ADMIN">("USER");
  const [error, setError] = useState("");

  if (currentUser?.role !== "ADMIN") {
    return <Navigate to="/" replace />;
  }

  const resetForm = () => {
    setUsername("");
    setPassword("");
    setRole("USER");
    setError("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (username.trim().length < 2) {
      setError("Имя пользователя должно содержать минимум 2 символа");
      return;
    }
    if (password.length < 12) {
      setError("Пароль должен содержать минимум 12 символов");
      return;
    }
    try {
      await createUser({ username: username.trim(), password, role }).unwrap();
      resetForm();
      setModalOpen(false);
    } catch (err) {
      setError(getErrorMessage(err, "Не удалось создать пользователя"));
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Удалить пользователя «${name}»?`)) return;
    await deleteUser(id).unwrap();
  };

  return (
    <div className="mx-auto max-w-5xl px-6 py-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Пользователи</h1>
          <p className="text-sm text-gray-500">Всего пользователей: {users.length}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setModalOpen(true);
          }}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Создать пользователя
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 text-left text-gray-600">
              <th className="px-4 py-3 font-medium">Пользователь</th>
              <th className="px-4 py-3 font-medium">Роль</th>
              <th className="px-4 py-3 font-medium">Создан</th>
              <th className="px-4 py-3 font-medium">Последний вход</th>
              <th className="px-4 py-3 text-right font-medium">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                  Загрузка...
                </td>
              </tr>
            ) : isError ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-red-600">
                  Ошибка загрузки списка пользователей
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {u.avatarUrl ? (
                        <img
                          src={`${BASE_URL}${u.avatarUrl}`}
                          alt={u.username}
                          className="h-9 w-9 rounded-full border border-gray-200 bg-white object-cover"
                        />
                      ) : (
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-200 text-xs font-medium text-gray-600">
                          {u.username.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="font-medium text-gray-900">{u.username}</div>
                        {u.email && <div className="text-xs text-gray-500">{u.email}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {u.role === "ADMIN" ? (
                      <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                        Администратор
                      </span>
                    ) : (
                      <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
                        Пользователь
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{formatDateTime(u.createdAt)}</td>
                  <td className="px-4 py-3 text-gray-600">{formatDateTime(u.lastLoginAt)}</td>
                  <td className="px-4 py-3 text-right">
                    {u.id === currentUser.id ? (
                      <span className="text-xs text-gray-400">Это вы</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDelete(u.id, u.username)}
                        className="text-red-600 hover:underline"
                      >
                        Удалить
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Новый пользователь</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
                aria-label="Закрыть"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label htmlFor="new-username" className="block text-sm font-medium text-gray-700">
                  Имя пользователя <span className="text-red-500">*</span>
                </label>
                <input
                  id="new-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <PasswordInput
                id="new-password"
                label="Пароль"
                value={password}
                onChange={setPassword}
                autoComplete="new-password"
              />
              <p className="text-xs text-gray-500">
                Минимум 12 символов, заглавная и строчная латинские буквы и цифра. При первом входе пользователь должен будет сменить пароль.
              </p>

              <div className="space-y-1">
                <label htmlFor="new-role" className="block text-sm font-medium text-gray-700">
                  Роль
                </label>
                <select
                  id="new-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as "USER" | "ADMIN")}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                >
                  <option value="USER">Пользователь</option>
                  <option value="ADMIN">Администратор</option>
                </select>
              </div>

              <p className="text-xs text-gray-500">
                Аватарка сгенерируется автоматически.
              </p>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {isCreating ? "Создание..." : "Создать"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
