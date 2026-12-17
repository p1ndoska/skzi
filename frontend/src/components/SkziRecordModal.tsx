import { useState } from "react";
import type { FormEvent } from "react";
import type { SkziRecord, SkziRecordInput } from "@/app/services/skziApi";
import { getErrorMessage } from "@/lib/errors";

interface Props {
  initial?: SkziRecord | null;
  isSaving: boolean;
  onSave: (data: SkziRecordInput) => Promise<void>;
  onClose: () => void;
}

const toDateInput = (iso: string | null | undefined) => {
  if (!iso) return "";
  return iso.slice(0, 10);
};

export const SkziRecordModal = ({ initial, isSaving, onSave, onClose }: Props) => {
  const [employeeName, setEmployeeName] = useState(initial?.employeeName ?? "");
  const [positionDepartment, setPositionDepartment] = useState(initial?.positionDepartment ?? "");
  const [carrierType, setCarrierType] = useState(initial?.carrierType ?? "");
  const [carrierNumber, setCarrierNumber] = useState(initial?.carrierNumber ?? "");
  const [softwareVersion, setSoftwareVersion] = useState(initial?.softwareVersion ?? "");
  const [certExpirationDate, setCertExpirationDate] = useState(toDateInput(initial?.certExpirationDate));
  const [purpose, setPurpose] = useState(initial?.purpose ?? "");
  const [note, setNote] = useState(initial?.note ?? "");
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!employeeName.trim()) {
      setError("Укажите Ф.И.О. работника");
      return;
    }
    try {
      await onSave({
        employeeName: employeeName.trim(),
        positionDepartment: positionDepartment.trim(),
        carrierType: carrierType.trim(),
        carrierNumber: carrierNumber.trim(),
        softwareVersion: softwareVersion.trim(),
        certExpirationDate: certExpirationDate || null,
        purpose: purpose.trim(),
        note: note.trim(),
      });
    } catch (err) {
      setError(getErrorMessage(err, "Не удалось сохранить запись"));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-2xl rounded-lg bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            {initial ? "Редактировать запись" : "Новая запись в журнал"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            aria-label="Закрыть"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Ф.И.О. работника <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={employeeName}
                onChange={(e) => setEmployeeName(e.target.value)}
                required
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Должность, подразделение
              </label>
              <input
                type="text"
                value={positionDepartment}
                onChange={(e) => setPositionDepartment(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Тип носителя
              </label>
              <input
                type="text"
                value={carrierType}
                onChange={(e) => setCarrierType(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Номер носителя (инвентарный и (или) серийный)
              </label>
              <input
                type="text"
                value={carrierNumber}
                onChange={(e) => setCarrierNumber(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Версия ПО
              </label>
              <input
                type="text"
                value={softwareVersion}
                onChange={(e) => setSoftwareVersion(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Дата окончания сертификата
              </label>
              <input
                type="date"
                value={certExpirationDate}
                onChange={(e) => setCertExpirationDate(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Цель использования
              </label>
              <input
                type="text"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Примечание
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {isSaving ? "Сохранение..." : "Сохранить"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
