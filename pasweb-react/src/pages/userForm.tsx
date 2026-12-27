import { useEffect, useState } from 'react';
import type { SubmitEvent } from 'react';
import { Link, useLoaderData, useNavigate, useParams } from 'react-router-dom';
import { ApiError } from '../api/http';
import { usersApi } from '../api/usersApi';
import ConfirmModal from '../components/confirm';
import type { CreateUpdateUserDTO, UserResponseDTO, UserType } from '../dtos/models';

const LOGIN_REGEX = /^[A-Za-z0-9_-]{4,30}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INT_REGEX = /^\d+$/;

export default function UserFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const loadedUser = useLoaderData() as UserResponseDTO | undefined;

  const [login, setLogin] = useState(loadedUser?.login ?? '');
  const [password, setPassword] = useState('');
  const [passwordRepeat, setPasswordRepeat] = useState('');
  const [email, setEmail] = useState(loadedUser?.email ?? '');
  const [age, setAge] = useState(loadedUser ? String(loadedUser.age) : '');
  const [type, setType] = useState<UserType>(loadedUser?.type ?? 'CLIENT');
  const [active, setActive] = useState(loadedUser?.active ?? true);
  const [maxRents, setMaxRents] = useState(String(loadedUser?.maxRents ?? 5));

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pendingPayload, setPendingPayload] = useState<CreateUpdateUserDTO | null>(null);

  useEffect(() => {
    setLogin(loadedUser?.login ?? '');
    setPassword('');
    setPasswordRepeat('');
    setEmail(loadedUser?.email ?? '');
    setAge(loadedUser ? String(loadedUser.age) : '');
    setType(loadedUser?.type ?? 'CLIENT');
    setActive(loadedUser?.active ?? true);
    setMaxRents(String(loadedUser?.maxRents ?? 5));
    setFieldErrors({});
    setSubmitError(null);
    setPendingPayload(null);
  }, [loadedUser]);

  function validate(): Record<string, string> {
    const errors: Record<string, string> = {};

    const trimmedLogin = login.trim();
    if (!trimmedLogin) {
      errors.login = 'Login jest wymagany.';
    } else if (!LOGIN_REGEX.test(trimmedLogin)) {
      errors.login = 'Login: 4–30 znaków (litery, cyfry, - i _)';
    }

    if (!isEdit || password.length > 0 || passwordRepeat.length > 0) {
      if (!password.trim()) {
        errors.password = 'Hasło jest wymagane.';
      } else if (password.length < 4) {
        errors.password = 'Hasło musi mieć co najmniej 4 znaki.';
      }
      if (passwordRepeat !== password) {
        errors.passwordRepeat = 'Hasła muszą być identyczne.';
      }
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = 'Email jest wymagany.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Podaj poprawny adres email.';
    }

    const trimmedAge = age.trim();
    if (!trimmedAge) {
      errors.age = 'Wiek jest wymagany.';
    } else if (!INT_REGEX.test(trimmedAge) || Number(trimmedAge) < 1 || Number(trimmedAge) > 167) {
      errors.age = 'Wiek musi być liczbą całkowitą z zakresu 1–167';
    }

    if (isEdit && type === 'CLIENT') {
      const trimmedMax = maxRents.trim();
      if (!trimmedMax) {
        errors.maxRents = 'Maksymalna liczba wypożyczeń jest wymagana dla klienta.';
      } else if (!INT_REGEX.test(trimmedMax) || Number(trimmedMax) < 1) {
        errors.maxRents = 'Podaj liczbę całkowitą większą od 0.';
      }
    }

    return errors;
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const dto: CreateUpdateUserDTO = {
      login: login.trim(),
      email: email.trim(),
      age: Number(age.trim()),
      type,
      active: isEdit ? active : true,
    };

    if (password.length > 0) {
      dto.password = password;
    }

    if (isEdit && type === 'CLIENT') {
      dto.maxRents = Number(maxRents.trim());
    }

    setPendingPayload(dto);
  }

  async function handleConfirm() {
    if (!pendingPayload) return;
    setSubmitError(null);

    try {
      if (isEdit && id) {
        await usersApi.update(id, pendingPayload);
      } else {
        await usersApi.create(pendingPayload);
      }
      navigate('/users');
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setFieldErrors((prev) => ({ ...prev, login: 'Login jest już zajęty.' }));
      }
      setSubmitError(err instanceof Error ? err.message : 'Nie udało się zapisać użytkownika.');
      setPendingPayload(null);
    }
  }

  return (
    <section className="form-page">
      <div className="page-header">
        <h1>{isEdit ? 'Edycja użytkownika' : 'Nowy użytkownik'}</h1>
      </div>

      {submitError && <div className="alert alert-error">{submitError}</div>}

      <form className="card form-grid" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="login">Login</label>
          <input
            id="login"
            type="text"
            className={fieldErrors.login ? 'input-error' : ''}
            value={login}
            onChange={(e) => setLogin(e.target.value)}
          />
          {fieldErrors.login && <span className="field-error">{fieldErrors.login}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            className={fieldErrors.email ? 'input-error' : ''}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="password">
            {isEdit ? 'Nowe hasło (zostaw puste, aby nie zmieniać)' : 'Hasło'}
          </label>
          <input
            id="password"
            type="password"
            className={fieldErrors.password ? 'input-error' : ''}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="passwordRepeat">Powtórz hasło</label>
          <input
            id="passwordRepeat"
            type="password"
            className={fieldErrors.passwordRepeat ? 'input-error' : ''}
            value={passwordRepeat}
            onChange={(e) => setPasswordRepeat(e.target.value)}
          />
          {fieldErrors.passwordRepeat && (
            <span className="field-error">{fieldErrors.passwordRepeat}</span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="age">Wiek</label>
          <input
            id="age"
            type="number"
            min={1}
            max={150}
            className={fieldErrors.age ? 'input-error' : ''}
            value={age}
            onChange={(e) => setAge(e.target.value)}
          />
          {fieldErrors.age && <span className="field-error">{fieldErrors.age}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="type">Rola</label>
          {isEdit ? (
            <input id="type" type="text" value={type} disabled />
          ) : (
            <select
              id="type"
              value={type}
              onChange={(e) => setType(e.target.value as UserType)}
            >
              <option value="CLIENT">CLIENT</option>
              <option value="GARDENER">GARDENER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          )}
        </div>

        {isEdit && type === 'CLIENT' && (
          <div className="form-field">
            <label htmlFor="maxRents">Ile max wypożyczeń</label>
            <input
              id="maxRents"
              type="number"
              min={1}
              className={fieldErrors.maxRents ? 'input-error' : ''}
              value={maxRents}
              onChange={(e) => setMaxRents(e.target.value)}
            />
            {fieldErrors.maxRents && <span className="field-error">{fieldErrors.maxRents}</span>}
          </div>
        )}

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            {isEdit ? 'Zapisz zmiany' : 'Utwórz użytkownika'}
          </button>
          <Link to="/users" className="btn btn-secondary">Anuluj</Link>
        </div>
      </form>

      <ConfirmModal
        open={pendingPayload !== null}
        title={isEdit ? 'Potwierdź modyfikację' : 'Potwierdź utworzenie'}
        message={
          isEdit
            ? `Czy na pewno chcesz zapisać zmiany dla użytkownika "${pendingPayload?.login}"?`
            : `Czy na pewno chcesz utworzyć użytkownika "${pendingPayload?.login}" jako ${pendingPayload?.type}?`
        }
        confirmLabel={isEdit ? 'Zapisz' : 'Utwórz'}
        onConfirm={handleConfirm}
        onCancel={() => setPendingPayload(null)}
      />
    </section>
  );
}
