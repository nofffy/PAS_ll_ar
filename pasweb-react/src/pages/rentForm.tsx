import { useEffect, useState } from 'react';
import type { SubmitEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { plantsApi } from '../api/plantsApi';
import { rentsApi } from '../api/rentsApi';
import { usersApi } from '../api/usersApi';
import ConfirmModal from '../components/confirm';
import type { PlantResponseDTO, UserResponseDTO } from '../dtos/models';

export default function NewRentPage() {
  const navigate = useNavigate();

  const [users, setUsers] = useState<UserResponseDTO[]>([]);
  const [plants, setPlants] = useState<PlantResponseDTO[]>([]);
  const [clientId, setClientId] = useState('');
  const [plantId, setPlantId] = useState('');

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    Promise.all([usersApi.getAll(), plantsApi.getAvailable()])
      .then(([allUsers, availablePlants]) => {
        setUsers(allUsers);
        setPlants(availablePlants);
      })
      .catch((err) => {
        setSubmitError(err instanceof Error ? err.message : 'Nie udało się załadować');
      });
  }, []);

  const selectedUser = users.find((u) => u.id === clientId);
  const selectedPlant = plants.find((p) => p.id === plantId);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const errors: Record<string, string> = {};
    if (!clientId) errors.clientId = 'Wybierz użytkownika.';
    if (!plantId) errors.plantId = 'Wybierz roślinę.';

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setConfirmOpen(true);
  }

  async function handleConfirm() {
    setSubmitError(null);

    try {
      await rentsApi.create({ clientId, plantId });
      navigate('/rents');
    } catch (err) {
      setConfirmOpen(false);
      setSubmitError(err instanceof Error ? err.message : 'Nie udało się utworzyć wypożyczenia.');
    }
  }

  return (
    <section className="form-page">
      <div className="page-header">
        <h1>Nowe wypożyczenie</h1>
      </div>

      {submitError && <div className="alert alert-error">{submitError}</div>}

      <form className="card form-grid" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="clientId">Użytkownik</label>
          <select
            id="clientId"
            className={fieldErrors.clientId ? 'input-error' : ''}
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
          >
            <option value="">Wybierz użytkownika</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.login} ({user.type}, {user.email})
              </option>
            ))}
          </select>
          {fieldErrors.clientId && <span className="field-error">{fieldErrors.clientId}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="plantId">Dostępna roślina</label>
          <select
            id="plantId"
            className={fieldErrors.plantId ? 'input-error' : ''}
            value={plantId}
            onChange={(e) => setPlantId(e.target.value)}
          >
            <option value="">Wybierz roślinę</option>
            {plants.map((plant) => (
              <option key={plant.id} value={plant.id}>
                {plant.name} ({plant.cost} PLN)
              </option>
            ))}
          </select>
          {fieldErrors.plantId && <span className="field-error">{fieldErrors.plantId}</span>}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">Utwórz wypożyczenie</button>
          <Link to="/rents" className="btn btn-secondary">Anuluj</Link>
        </div>
      </form>

      <ConfirmModal
        open={confirmOpen}
        title="Potwierdź wypożyczenie"
        message={`Czy na pewno wypożyczyć "${selectedPlant?.name}" (${selectedPlant?.cost} PLN) użytkownikowi "${selectedUser?.login}" (${selectedUser?.type})?`}
        confirmLabel="Wypożycz"
        onConfirm={handleConfirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </section>
  );
}
