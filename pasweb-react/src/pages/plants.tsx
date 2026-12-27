import { useState } from 'react';
import type { SubmitEvent } from 'react';
import { useLoaderData } from 'react-router-dom';
import { plantsApi } from '../api/plantsApi';
import ConfirmModal from '../components/confirm';
import type { PlantResponseDTO } from '../dtos/models';

export default function PlantsListPage() {
  const initialPlants = useLoaderData() as PlantResponseDTO[];
  const [plants, setPlants] = useState<PlantResponseDTO[]>(initialPlants);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [pendingDelete, setPendingDelete] = useState<PlantResponseDTO | null>(null);

  async function loadPlants(name = '') {
    try {
      setError(null);
      const data = await plantsApi.getAll(name);
      setPlants(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się pobrać listy roślin.');
    }
  }

  function handleSearch(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);
    loadPlants(nameInput.trim());
  }

  function handleReset() {
    setNotice(null);
    setNameInput('');
    loadPlants();
  }

  async function handleConfirmDelete() {
    if (!pendingDelete) return;
    setError(null);
    setNotice(null);

    try {
      await plantsApi.remove(pendingDelete.id);
      setNotice(`Usunięto roślinę "${pendingDelete.name}".`);
      setPendingDelete(null);
      await loadPlants(nameInput.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się usunąć rośliny.');
      setPendingDelete(null);
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>Rośliny</h1>
      </div>

      <form className="filter-bar" onSubmit={handleSearch}>
        <input
          type="text"
          value={nameInput}
          onChange={(e) => setNameInput(e.target.value)}
          placeholder="Wyszukaj po nazwie"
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
              <th>Nazwa</th>
              <th>Kolor</th>
              <th>Koszt</th>
              <th>Akcje</th>
            </tr>
          </thead>
          <tbody>
            {plants.length === 0 ? (
              <tr>
                <td colSpan={5} className="empty-cell">Brak roślin spełniających kryteria.</td>
              </tr>
            ) : (
              plants.map((plant) => (
                <tr key={plant.id}>
                  <td className="mono">{plant.id}</td>
                  <td>{plant.name}</td>
                  <td>{plant.color}</td>
                  <td>{plant.cost} PLN</td>
                  <td className="actions-cell">
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => setPendingDelete(plant)} disabled={plant.rentHistory == true}>
                      Usuń
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={pendingDelete !== null}
        title="Usuwanie rośliny"
        message={`Czy na pewno chcesz usunąć roślinę "${pendingDelete?.name}"?`}
        confirmLabel="Usuń"
        danger
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </section>
  );
}
