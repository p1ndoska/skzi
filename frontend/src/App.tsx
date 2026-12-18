import { useState } from "react";
import {
  useCreateSkziRecordMutation,
  useDeleteSkziRecordMutation,
  useGetSkziRecordsQuery,
  useUpdateSkziRecordMutation,
} from "@/app/services/skziApi";
import type { SkziRecord, SkziRecordInput } from "@/app/services/skziApi";
import { DeleteIconButton, EditIconButton } from "@/components/ActionButtons";
import { SkziRecordModal } from "@/components/SkziRecordModal";

const PAGE_SIZE = 10;

const formatDate = (iso: string | null) => {
  if (!iso) return "";
  const [y, m, d] = iso.slice(0, 10).split("-");
  return y && m && d ? `${d}.${m}.${y}` : "";
};

export default function App() {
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
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-6 pt-6">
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

        <div className="mb-6 overflow-x-auto">
          <table className="w-full border-collapse border border-black text-base leading-6 text-[#212529]">
            <thead>
              <tr className="bg-white text-center">
                <th className="w-14 border border-black px-2 py-3 align-middle font-bold text-[#212529]">
                  №<br />п/п
                </th>
                <th className="border border-black px-3 py-3 align-middle font-bold text-[#212529]">
                  Ф.И.О. работника
                </th>
                <th className="border border-black px-3 py-3 align-middle font-bold text-[#212529]">
                  Должность, подразделение
                </th>
                <th className="border border-black px-3 py-3 align-middle font-bold text-[#212529]">
                  Тип носителя
                </th>
                <th className="border border-black px-3 py-3 align-middle font-bold text-[#212529]">
                  Номер носителя (инвентарный и (или) серийный)
                </th>
                <th className="border border-black px-3 py-3 align-middle font-bold text-[#212529]">
                  Версия ПО
                </th>
                <th className="border border-black px-3 py-3 align-middle font-bold text-[#212529]">
                  Дата окончания сертификата
                </th>
                <th className="border border-black px-3 py-3 align-middle font-bold text-[#212529]">
                  Цель использования
                </th>
                <th className="border border-black px-3 py-3 align-middle font-bold text-[#212529]">
                  Примечание
                </th>
                <th className="w-24 border border-black px-2 py-3 align-middle font-bold text-[#212529]">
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
                  <tr key={record.id} className="odd:bg-[#f2f2f2]/60 hover:bg-[#ececec]">
                    <td className="border border-black px-2 py-2.5 align-top text-center">
                      {(currentPage - 1) * PAGE_SIZE + index + 1}
                    </td>
                    <td className="border border-black px-3 py-2.5 align-top font-bold">
                      {record.employeeName}
                    </td>
                    <td className="border border-black px-3 py-2.5 align-top">{record.positionDepartment}</td>
                    <td className="border border-black px-3 py-2.5 align-top">{record.carrierType}</td>
                    <td className="border border-black px-3 py-2.5 align-top">{record.carrierNumber}</td>
                    <td className="border border-black px-3 py-2.5 align-top">{record.softwareVersion}</td>
                    <td className="border border-black px-3 py-2.5 align-top text-center whitespace-nowrap">
                      {formatDate(record.certExpirationDate)}
                    </td>
                    <td className="border border-black px-3 py-2.5 align-top">{record.purpose}</td>
                    <td className="border border-black px-3 py-2.5 align-top">{record.note}</td>
                    <td className="border border-black px-2 py-2 align-top text-center whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <EditIconButton onClick={() => openEdit(record)} />
                        <DeleteIconButton onClick={() => handleDelete(record)} />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {total > 0 && (
          <div className="sticky bottom-0 z-10 mt-auto -mx-6 flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 bg-white/95 px-6 py-3 text-sm text-gray-600 shadow-[0_-2px_8px_rgba(0,0,0,0.06)] backdrop-blur-sm">
            <span>
              Страница {currentPage} из {totalPages}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}
                className="rounded border border-gray-300 bg-white px-3 py-1 hover:bg-gray-50 disabled:opacity-40 cursor-pointer disabled:cursor-default"
              >
                Назад
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`rounded border px-3 py-1 cursor-pointer ${
                    p === currentPage
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-gray-300 bg-white hover:bg-gray-50"
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage(currentPage + 1)}
                className="rounded border border-gray-300 bg-white px-3 py-1 hover:bg-gray-50 disabled:opacity-40 cursor-pointer disabled:cursor-default"
              >
                Вперёд
              </button>
            </div>
          </div>
        )}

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
