import { useState } from "react";
import type { FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useLoginMutation } from "@/app/services/authApi";
import { setCredentials } from "@/features/user/userSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { AuthCard } from "@/components/AuthCard";
import { PasswordInput } from "@/components/PasswordInput";
import { getErrorMessage } from "@/lib/errors";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [login, { isLoading }] = useLoginMutation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { token, user } = useAppSelector((state) => state.auth);

  if (token && user) {
    return <Navigate to={user.mustChangePassword ? "/change-password" : "/"} replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const result = await login({ username, password }).unwrap();
      dispatch(setCredentials(result));
      navigate(result.user.mustChangePassword ? "/change-password" : "/", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Ошибка входа"));
    }
  };

  return (
    <AuthCard title="Вход в систему">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label htmlFor="username" className="block text-sm font-medium text-gray-700">
            Имя пользователя
          </label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
            className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
          />
        </div>
        <PasswordInput id="password" label="Пароль" value={password} onChange={setPassword} autoComplete="current-password" />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-md bg-blue-600 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {isLoading ? "Вход..." : "Войти"}
        </button>
      </form>
    </AuthCard>
  );
}
