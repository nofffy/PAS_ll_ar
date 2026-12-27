import { useState } from 'react';
import { Link, useLoaderData } from 'react-router-dom';
import { rentsApi } from '../api/rentsApi';
import ConfirmModal from '../components/confirm';
import type { RentResponseDTO } from '../dtos/models';

interface PendingAction {
  kind: 'finish' | 'delete';
  rent: RentResponseDTO;
}

function formatDate(value: string | null): string {
  return value ? new Date(value).toLocaleString('pl-PL') : '—';
}

export default function RentsListPage() {
  const initialRents = useLoaderData() as RentResponseDTO[];
  const [rents, setRents] = useState<RentResponseDTO[]>(initialRents);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  async function loadRents() {
    try {
      setError(null);
      const data = await rentsApi.getAll();
      setRents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się pobrać wypożyczeń.');
    }
  }

  async function handleConfirm() {
    if (!pendingAction) return;
    setError(null);
    setNotice(null);

    try {
      if (pendingAction.kind === 'finish') {
        await rentsApi.finish(pendingAction.rent.id);
        setNotice(`Zakończono wypożyczenie "${pendingAction.rent.id}".`);
      } else {
        await rentsApi.remove(pendingAction.rent.id);
        setNotice(`Usunięto wypożyczenie "${pendingAction.rent.id}".`);
      }
      setPendingAction(null);
      await loadRents();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operacja nie powiodła się.');
      setPendingAction(null);
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>Wypożyczenia</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Klient</th>
              <th>Roślina</th>
              <th>Koszt</th>
              <th>Od</th>
              <th>Do</th>
              <th>Akcje</th>
            </tr>
          </thead>
          <tbody>
            {rents.length === 0 ? (
              <tr>
                <td colSpan={7} className="empty-cell">Brak wypożyczeń.</td>
              </tr>
            ) : (
              rents.map((rent) => (
                <tr key={rent.id}>
                  <td className="mono">{rent.id}</td>
                  <td>
                    <Link to={`/users/${encodeURIComponent(rent.user.id)}`}>
                      {rent.user.login}
                    </Link>
                  </td>
                  <td>{rent.plant.name}</td>
                  <td>{rent.plant.cost} PLN</td>
                  <td>{formatDate(rent.rentStart)}</td>
                  <td>
                    {rent.rentEnd ? (
                      formatDate(rent.rentEnd)
                    ) : (
                      <span className="badge badge-active">Aktywne</span>
                    )}
                  </td>
                  <td className="actions-cell">
                    {!rent.rentEnd && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => setPendingAction({ kind: 'finish', rent })}
                      >
                        END
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => setPendingAction({ kind: 'delete', rent })}
                    >
                      DEL
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={pendingAction !== null}
        title={pendingAction?.kind === 'finish' ? 'Zakończenie wypożyczenia' : 'Usuwanie wypożyczenia'}
        message={
          pendingAction?.kind === 'finish'
            ? `Czy na pewno chcesz zakończyć wypożyczenie rośliny "${pendingAction.rent.plant.name}"?`
            : `Czy na pewno chcesz trwale usunąć wypożyczenie "${pendingAction?.rent.id}"?`
        }
        confirmLabel={pendingAction?.kind === 'finish' ? 'Zakończ' : 'Usuń'}
        danger={pendingAction?.kind === 'delete'}
        onConfirm={handleConfirm}
        onCancel={() => setPendingAction(null)}
      />
    </section>
  );
}
