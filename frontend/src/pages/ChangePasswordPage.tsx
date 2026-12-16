import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useChangePasswordMutation } from "@/app/services/authApi";
import { logout, setCredentials } from "@/features/user/userSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { AuthCard } from "@/components/AuthCard";
import { PasswordInput } from "@/components/PasswordInput";
import { getErrorMessage } from "@/lib/errors";

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [changePassword, { isLoading }] = useChangePasswordMutation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const mustChange = Boolean(user?.mustChangePassword);
  const passwordExpired = Boolean(user?.passwordExpired);
  const forced = mustChange || passwordExpired;

  const description = passwordExpired
    ? "Срок действия пароля (2 месяца) истёк. Для продолжения установите новый пароль."
    : mustChange
      ? "Это первый вход в систему. Для продолжения смените временный пароль."
      : "Вы можете сменить пароль в любое время. Обязательная смена — раз в 2 месяца.";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (newPassword.length < 12) {
      setError("Пароль должен содержать минимум 12 символов");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Пароли не совпадают");
      return;
    }
    try {
      const result = await changePassword({ currentPassword, newPassword, confirmPassword }).unwrap();
      dispatch(setCredentials(result));
      navigate("/", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Ошибка при смене пароля"));
    }
  };

  return (
    <AuthCard title="Смена пароля" description={description}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <PasswordInput id="currentPassword" label="Текущий пароль" value={currentPassword} onChange={setCurrentPassword} autoComplete="current-password" />
        <PasswordInput id="newPassword" label="Новый пароль" value={newPassword} onChange={setNewPassword} autoComplete="new-password" />
        <PasswordInput id="confirmPassword" label="Повторите новый пароль" value={confirmPassword} onChange={setConfirmPassword} autoComplete="new-password" />
        <p className="text-xs text-gray-500">
          Минимум 12 символов, заглавная и строчная латинские буквы и цифра.
        </p>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-md bg-blue-600 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {isLoading ? "Сохранение..." : "Сменить пароль"}
        </button>
        {!forced && (
          <button
            type="button"
            onClick={() => navigate("/")}
            className="w-full text-sm text-gray-500 hover:text-gray-800"
          >
            Назад
          </button>
        )}
        <button
          type="button"
          onClick={() => dispatch(logout())}
          className="w-full text-sm text-gray-500 hover:text-gray-800"
        >
          Выйти
        </button>
      </form>
    </AuthCard>
  );
}
