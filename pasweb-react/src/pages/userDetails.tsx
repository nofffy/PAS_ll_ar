import { useState } from 'react';
import { Link, useLoaderData } from 'react-router-dom';
import { rentsApi } from '../api/rentsApi';
import { usersApi } from '../api/usersApi';
import ConfirmModal from '../components/confirm';
import type { RentResponseDTO, UserResponseDTO } from '../dtos/models';

interface ClientDetailsLoaderData {
  client: UserResponseDTO;
  currentRents: RentResponseDTO[];
  pastRents: RentResponseDTO[];
}

type PendingAction =
  | { kind: 'activate' }
  | { kind: 'deactivate' }
  | { kind: 'finish'; rent: RentResponseDTO }
  | { kind: 'delete'; rent: RentResponseDTO };

function getConfirmMessage(action: PendingAction | null, clientLogin: string): string {
  if (!action) return '';
  switch (action.kind) {
    case 'activate':
      return `Czy na pewno chcesz aktywować konto "${clientLogin}"?`;
    case 'deactivate':
      return `Czy na pewno chcesz dezaktywować konto "${clientLogin}"?`;
    case 'finish':
      return `Czy na pewno chcesz zakończyć wypożyczenie rośliny "${action.rent.plant.name}"?`;
    case 'delete':
      return `Czy na pewno chcesz usunąć wypożyczenie "${action.rent.id}"?`;
  }
}

function formatDate(value: string | null): string {
  return value ? new Date(value).toLocaleString('pl-PL') : '—';
}

export default function ClientDetailsPage() {
  const initialData = useLoaderData() as ClientDetailsLoaderData;

  const [client, setClient] = useState<UserResponseDTO>(initialData.client);
  const [currentRents, setCurrentRents] = useState<RentResponseDTO[]>(initialData.currentRents);
  const [pastRents, setPastRents] = useState<RentResponseDTO[]>(initialData.pastRents);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  async function loadData(clientId: string) {
    try {
      setError(null);
      const [userData, current, past] = await Promise.all([
        usersApi.getById(clientId),
        rentsApi.getCurrentByClient(clientId),
        rentsApi.getPastByClient(clientId),
      ]);
      setClient(userData);
      setCurrentRents(current);
      setPastRents(past);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się pobrać szczegółów klienta.');
    }
  }

  async function handleConfirm() {
    if (!pendingAction) return;
    setError(null);
    setNotice(null);

    try {
      if (pendingAction.kind === 'activate') {
        await usersApi.activate(client.id);
        setNotice('Konto zostało aktywowane.');
      } else if (pendingAction.kind === 'deactivate') {
        await usersApi.deactivate(client.id);
        setNotice('Konto zostało dezaktywowane.');
      } else if (pendingAction.kind === 'finish') {
        await rentsApi.finish(pendingAction.rent.id);
        setNotice('Wypożyczenie zostało zakończone.');
      } else {
        await rentsApi.remove(pendingAction.rent.id);
        setNotice('Wypożyczenie zostało usunięte.');
      }
      setPendingAction(null);
      await loadData(client.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operacja nie powiodła się.');
      setPendingAction(null);
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>Szczegóły klienta: {client.login}</h1>
        <div className="header-actions">
          <Link to={`/users/${encodeURIComponent(client.id)}/edit`} className="btn btn-secondary">Edytuj</Link>
          {client.active ? (
            <button type="button" className="btn btn-danger" onClick={() => setPendingAction({ kind: 'deactivate' })}>
              Dezaktywuj
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => setPendingAction({ kind: 'activate' })}>
              Aktywuj
            </button>
          )}
          <Link to="/users" className="btn btn-secondary">Powrót</Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <div className="card details-grid">
        <div><strong>ID:</strong> <span className="mono">{client.id}</span></div>
        <div><strong>Login:</strong> {client.login}</div>
        <div><strong>Email:</strong> {client.email}</div>
        <div><strong>Wiek:</strong> {client.age}</div>
        <div><strong>Rola:</strong> {client.type}</div>
        <div>
          <strong>Max wypożyczeń:</strong>{' '}
          {client.type === 'CLIENT' ? client.maxRents : 'Brak limitu'}
        </div>
        <div>
          <strong>Status:</strong>{' '}
          <span className={`badge ${client.active ? 'badge-active' : 'badge-inactive'}`}>
            {client.active ? 'Aktywny' : 'Nieaktywny'}
          </span>
        </div>
      </div>

      <h2>Aktualne wypożyczenia ({currentRents.length})</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Roślina</th>
              <th>Koszt</th>
              <th>Rozpoczęto</th>
              <th>Akcje</th>
            </tr>
          </thead>
          <tbody>
            {currentRents.length === 0 ? (
              <tr>
                <td colSpan={5} className="empty-cell">Brak aktywnych wypożyczeń.</td>
              </tr>
            ) : (
              currentRents.map((rent) => (
                <tr key={rent.id}>
                  <td className="mono">{rent.id}</td>
                  <td>{rent.plant.name}</td>
                  <td>{rent.plant.cost} PLN</td>
                  <td>{formatDate(rent.rentStart)}</td>
                  <td className="actions-cell">
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => setPendingAction({ kind: 'finish', rent })}>
                      END
                    </button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => setPendingAction({ kind: 'delete', rent })}>
                      DEL
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <h2>Przeszłe wypożyczenia ({pastRents.length})</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Roślina</th>
              <th>Koszt</th>
              <th>Rozpoczęto</th>
              <th>Zakończono</th>
            </tr>
          </thead>
          <tbody>
            {pastRents.length === 0 ? (
              <tr>
                <td colSpan={5} className="empty-cell">Brak zakończonych wypożyczeń.</td>
              </tr>
            ) : (
              pastRents.map((rent) => (
                <tr key={rent.id}>
                  <td className="mono">{rent.id}</td>
                  <td>{rent.plant.name}</td>
                  <td>{rent.plant.cost} PLN</td>
                  <td>{formatDate(rent.rentStart)}</td>
                  <td>{formatDate(rent.rentEnd)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={pendingAction !== null}
        title="Potwierdź akcję"
        message={getConfirmMessage(pendingAction, client.login)}
        danger={pendingAction?.kind === 'deactivate' || pendingAction?.kind === 'delete'}
        onConfirm={handleConfirm}
        onCancel={() => setPendingAction(null)}
      />
    </section>
  );
}
