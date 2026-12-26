import { useState } from 'react';
import type { SubmitEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { plantsApi } from '../api/plantsApi';
import ConfirmModal from '../components/confirm';
import type { CreateUpdatePlantDTO } from '../dtos/models';

export default function NewPlantPage() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [color, setColor] = useState('');
  const [cost, setCost] = useState('');

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pendingPayload, setPendingPayload] = useState<CreateUpdatePlantDTO | null>(null);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const parsedCost = Number.parseFloat(cost.trim().replace(',', '.'));

    setPendingPayload({
      name: name.trim(),
      color: color.trim(),
      cost: Number.isFinite(parsedCost) ? parsedCost : null,
      type: 'BASIC',
    });
  }

  async function handleConfirm() {
    if (!pendingPayload) return;
    setSubmitError(null);

    try {
      await plantsApi.create(pendingPayload);
      navigate('/plants');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Nie udało się dodać rośliny.');
      setPendingPayload(null);
    }
  }

  return (
    <section className="form-page">
      <div className="page-header">
        <h1>Nowa roślina</h1>
      </div>

      {submitError && <div className="alert alert-error">{submitError}</div>}

      <form className="card form-grid" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="name">Nazwa</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="color">Kolor</label>
          <input
            id="color"
            type="text"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="cost">Koszt (PLN)</label>
          <input
            id="cost"
            type="text"
            inputMode="decimal"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">Dodaj roślinę</button>
          <Link to="/plants" className="btn btn-secondary">Anuluj</Link>
        </div>
      </form>

      <ConfirmModal
        open={pendingPayload !== null}
        title="Potwierdź dodanie rośliny"
        message={`Czy na pewno chcesz dodać roślinę "${pendingPayload?.name}" (${pendingPayload?.cost} PLN)?`}
        confirmLabel="Dodaj"
        onConfirm={handleConfirm}
        onCancel={() => setPendingPayload(null)}
      />
    </section>
  );
}
