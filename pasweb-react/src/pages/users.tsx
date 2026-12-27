import { useState } from 'react';
import type { SubmitEvent } from 'react';
import { Link, useLoaderData } from 'react-router-dom';
import { ApiError } from '../api/http';
import { usersApi } from '../api/usersApi';
import ConfirmModal from '../components/confirm';
import type { UserResponseDTO } from '../dtos/models';

interface PendingAction {
  user: UserResponseDTO;
  kind: 'activate' | 'deactivate';
}

export default function UsersListPage() {
  const initialUsers = useLoaderData() as UserResponseDTO[];
  const [users, setUsers] = useState<UserResponseDTO[]>(initialUsers);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  async function loadUsers(query = '') {
    try {
      setError(null);
      if (query) {
        try {
          const single = await usersApi.getById(query);
          setUsers([single]);
        } catch (err) {
          if (err instanceof ApiError && err.status === 404) {
            setUsers([]);
          } else {
            throw err;
          }
        }
      } else {
        setUsers(await usersApi.getAll());
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się pobrać listy użytkowników.');
    }
  }

  function handleSearchSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);
    loadUsers(searchInput.trim());
  }

  function handleReset() {
    setNotice(null);
    setSearchInput('');
    loadUsers();
  }

  async function handleConfirmAction() {
    if (!pendingAction) return;
    setError(null);
    setNotice(null);

    try {
      if (pendingAction.kind === 'activate') {
        await usersApi.activate(pendingAction.user.id);
        setNotice(`Aktywowano użytkownika "${pendingAction.user.login}".`);
      } else {
        await usersApi.deactivate(pendingAction.user.id);
        setNotice(`Dezaktywowano użytkownika "${pendingAction.user.login}".`);
      }
      setPendingAction(null);
      await loadUsers(searchInput.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operacja nie powiodła się.');
      setPendingAction(null);
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>Użytkownicy</h1>
      </div>

      <form className="filter-bar" onSubmit={handleSearchSubmit}>
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Wyszukaj po id"
        />

        <button type="submit" className="btn btn-primary">Szukaj</button>

        <button type="button" className="btn btn-secondary" onClick={handleReset}>Wyczyść</button>
      </form>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Login</th>
              <th>Email</th>
              <th>Wiek</th>
              <th>Rola</th>
              <th>Max wyp.</th>
              <th>Status</th>
              <th>Akcje</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={8} className="empty-cell">Brak pasujących użytkowników.</td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id}>
                  <td className="mono">{user.id}</td>
                  <td>{user.login}</td>
                  <td>{user.email}</td>
                  <td>{user.age}</td>
                  <td>{user.type}</td>
                  <td>{user.type === 'CLIENT' ? (user.maxRents ?? '—') : 'Brak limitu'}</td>
                  <td>
                    <span className={`badge ${user.active ? 'badge-active' : 'badge-inactive'}`}>
                      {user.active ? 'Aktywny' : 'Nieaktywny'}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <Link to={`/users/${encodeURIComponent(user.id)}`} className="btn btn-secondary btn-sm">
                      Szczegóły
                    </Link>
                    <Link to={`/users/${encodeURIComponent(user.id)}/edit`} className="btn btn-secondary btn-sm">
                      Edytuj
                    </Link>
                    {user.active ? (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => setPendingAction({ user, kind: 'deactivate' })}
                      >
                        Dezaktywuj
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => setPendingAction({ user, kind: 'activate' })}
                      >
                        Aktywuj
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={pendingAction !== null}
        title={pendingAction?.kind === 'activate' ? 'Aktywacja użytkownika' : 'Dezaktywacja użytkownika'}
        message={
          pendingAction?.kind === 'activate'
            ? `Czy na pewno chcesz aktywować konto "${pendingAction.user.login}"?`
            : `Czy na pewno chcesz dezaktywować konto "${pendingAction?.user.login}"?`
        }
        confirmLabel={pendingAction?.kind === 'activate' ? 'Aktywuj' : 'Dezaktywuj'}
        danger={pendingAction?.kind === 'deactivate'}
        onConfirm={handleConfirmAction}
        onCancel={() => setPendingAction(null)}
      />
    </section>
  );
}
