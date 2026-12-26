import { NavLink, Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="app-shell">
      <header className="navbar">
        <span className="brand">Sklep z roślinami "parowka"</span>
        <nav className="nav-links">
          <NavLink to="/users" end>Użytkownicy</NavLink>
          <NavLink to="/users/new">Nowy użytkownik</NavLink>
          <NavLink to="/plants" end>Rośliny</NavLink>
          <NavLink to="/plants/new">Nowa roślina</NavLink>
          <NavLink to="/rents" end>Wypożyczenia</NavLink>
          <NavLink to="/rents/new">Nowe wypożyczenie</NavLink>
        </nav>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
