import { useState } from "react";
import { Link } from "react-router-dom";
import {
  useCreateSkziRecordMutation,
  useDeleteSkziRecordMutation,
  useGetSkziRecordsQuery,
  useUpdateSkziRecordMutation,
} from "@/app/services/skziApi";
import type { SkziRecord, SkziRecordInput } from "@/app/services/skziApi";
import { SkziRecordModal } from "@/components/SkziRecordModal";
import { logout } from "@/features/user/userSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

const PAGE_SIZE = 10;

const formatDate = (iso: string | null) => {
  if (!iso) return "";
  const [y, m, d] = iso.slice(0, 10).split("-");
  return y && m && d ? `${d}.${m}.${y}` : "";
};

export default function App() {
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();

  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SkziRecord | null>(null);

  const { data, isLoading, isError } = useGetSkziRecordsQuery({ page, limit: PAGE_SIZE });
  const [createRecord, { isLoading: isCreating }] = useCreateSkziRecordMutation();
  const [updateRecord, { isLoading: isUpdating }] = useUpdateSkziRecordMutation();
  const [deleteRecord] = useDeleteSkziRecordMutation();

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;
  const currentPage = data?.page ?? page;

  const expiresLabel = user?.passwordExpiresAt
    ? new Date(user.passwordExpiresAt).toLocaleDateString("ru-RU")
    : null;

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (record: SkziRecord) => {
    setEditing(record);
    setModalOpen(true);
  };

  const handleSave = async (input: SkziRecordInput) => {
    if (editing) {
      await updateRecord({ id: editing.id, data: input }).unwrap();
    } else {
      await createRecord(input).unwrap();
      const nextTotal = total + 1;
      const lastPage = Math.max(1, Math.ceil(nextTotal / PAGE_SIZE));
      setPage(lastPage);
    }
    setModalOpen(false);
    setEditing(null);
  };

  const handleDelete = async (record: SkziRecord) => {
    if (!window.confirm(`Удалить запись для «${record.employeeName}»?`)) return;
    await deleteRecord(record.id).unwrap();
    if (items.length === 1 && currentPage > 1) {
      setPage(currentPage - 1);
    }
  };

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <header className="border-b border-gray-200 px-6 py-3">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-sm">
          <div className="flex items-center gap-2 text-gray-600">
            <span>{user?.email}</span>
            {user?.role === "ADMIN" && (
              <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                Администратор
              </span>
            )}
            {expiresLabel && (
              <span className="text-xs text-gray-400">· пароль до {expiresLabel}</span>
            )}
          </div>
          <div className="flex items-center gap-4">
            <Link to="/change-password" className="text-blue-600 hover:underline">
              Сменить пароль
            </Link>
            <button onClick={() => dispatch(logout())} className="text-blue-600 hover:underline">
              Выйти
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-6">
        <h1 className="mb-6 text-center text-2xl font-normal text-gray-900">
          Журнал учета средств криптографической информации
        </h1>

        <div className="mb-4 flex items-center justify-between gap-4">
          <p className="text-sm text-gray-600">Всего записей: {total}</p>
          <button
            type="button"
            onClick={openCreate}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            + Добавить запись
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-black text-sm">
            <thead>
              <tr className="bg-gray-50 text-center">
                <th className="w-14 border border-black px-2 py-3 font-medium">
                  №<br />п/п
                </th>
                <th className="border border-black px-3 py-3 font-medium">
                  Ф.И.О. работника
                </th>
                <th className="border border-black px-3 py-3 font-medium">
                  Должность, подразделение
                </th>
                <th className="border border-black px-3 py-3 font-medium">
                  Тип носителя
                </th>
                <th className="border border-black px-3 py-3 font-medium">
                  Номер носителя (инвентарный и (или) серийный)
                </th>
                <th className="border border-black px-3 py-3 font-medium">
                  Версия ПО
                </th>
                <th className="border border-black px-3 py-3 font-medium">
                  Дата окончания сертификата
                </th>
                <th className="border border-black px-3 py-3 font-medium">
                  Цель использования
                </th>
                <th className="border border-black px-3 py-3 font-medium">
                  Примечание
                </th>
                <th className="w-24 border border-black px-2 py-3 font-medium">
                  Действия
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={10} className="border border-black px-4 py-8 text-center text-gray-500">
                    Загрузка...
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan={10} className="border border-black px-4 py-8 text-center text-red-600">
                    Ошибка загрузки данных
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={10} className="border border-black px-4 py-8 text-center text-gray-500">
                    Записей пока нет. Нажмите «+ Добавить запись», чтобы добавить первую строку.
                  </td>
                </tr>
              ) : (
                items.map((record, index) => (
                  <tr key={record.id} className="hover:bg-gray-50">
                    <td className="border border-black px-2 py-2.5 text-center">
                      {(currentPage - 1) * PAGE_SIZE + index + 1}.
                    </td>
                    <td className="border border-black px-3 py-2.5">{record.employeeName}</td>
                    <td className="border border-black px-3 py-2.5">{record.positionDepartment}</td>
                    <td className="border border-black px-3 py-2.5">{record.carrierType}</td>
                    <td className="border border-black px-3 py-2.5">{record.carrierNumber}</td>
                    <td className="border border-black px-3 py-2.5">{record.softwareVersion}</td>
                    <td className="border border-black px-3 py-2.5 text-center whitespace-nowrap">
                      {formatDate(record.certExpirationDate)}
                    </td>
                    <td className="border border-black px-3 py-2.5">{record.purpose}</td>
                    <td className="border border-black px-3 py-2.5">{record.note}</td>
                    <td className="border border-black px-2 py-2.5 text-center whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(record)}
                        className="mr-2 text-blue-600 hover:underline"
                        title="Редактировать"
                      >
                        Изм.
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(record)}
                        className="text-red-600 hover:underline"
                        title="Удалить"
                      >
                        Удал.
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {total > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-gray-600">
            <span>
              Страница {currentPage} из {totalPages}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}
                className="rounded border border-gray-300 px-3 py-1 hover:bg-gray-50 disabled:opacity-40"
              >
                Назад
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`rounded border px-3 py-1 ${
                    p === currentPage
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage(currentPage + 1)}
                className="rounded border border-gray-300 px-3 py-1 hover:bg-gray-50 disabled:opacity-40"
              >
                Вперёд
              </button>
            </div>
          </div>
        )}
      </div>

      {modalOpen && (
        <SkziRecordModal
          initial={editing}
          isSaving={isCreating || isUpdating}
          onSave={handleSave}
          onClose={() => {
            setModalOpen(false);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}
