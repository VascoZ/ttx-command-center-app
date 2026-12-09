import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { Field, Icon, Loading, Logo, ErrorBox } from '../ui';
import { RoleOptions } from './MyTeam';
import Login from './Login';

/**
 * Tautan undangan tim: /gabung/<token>.
 * Belum punya akun: daftar, pilih peran, gabung tim, dan melamar latihan yang mengundang tim, sekaligus.
 * Sudah login: cukup pilih peran lalu gabung.
 */
export default function Invite() {
  const { token } = useParams();
  const { user, registerInvite } = useAuth();
  const nav = useNavigate();
  const [info, setInfo] = useState(null);
  const [error, setError] = useState(null);
  const [roleId, setRoleId] = useState('');
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState(null);
  // Masuk di halaman ini juga: setelah login, halaman tetap di tautan undangan dan beralih ke mode "sudah login".
  const [showLogin, setShowLogin] = useState(false);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));

  useEffect(() => {
    const req = user ? api.post('/join/preview', { token }) : api.get(`/auth/invite/${encodeURIComponent(token)}`, { noRedirect: true });
    req.then(setInfo).catch(setError);
  }, [token, user]);

  const done = (applied) => {
    nav('/my-team', { replace: true, state: { joined: true, applied: (applied || []).length } });
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError(null);
    if (!user && f.password !== f.confirm) return setFormError('Konfirmasi password tidak cocok');
    setBusy(true);
    try {
      if (user) {
        const r = await api.post('/join', { token, player_role_id: roleId || null });
        done(r.applied);
      } else {
        const r = await registerInvite({ token, name: f.name, email: f.email, password: f.password, player_role_id: roleId || null });
        done(r.applied);
      }
    } catch (err) {
      setFormError(err.message);
      setBusy(false);
    }
    return undefined;
  };

  const wrap = (children) => (
    <div className="login-wrap">
      <div className="col" style={{ width: '100%', maxWidth: 560 }}>
        <div className="row" style={{ gap: 12 }}>
          <Logo size={34} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>TTX Command Center</div>
            <div className="small muted">Undangan bergabung ke tim instansi</div>
          </div>
        </div>
        {children}
      </div>
    </div>
  );

  if (!user && showLogin) return <Login />;
  if (error) {
    return wrap(
      <div className="card card-pad col">
        <ErrorBox error={error} />
        <div className="small muted">Minta tautan undangan yang baru kepada koordinator tim atau admin.</div>
        <Link to="/">Ke halaman masuk</Link>
      </div>
    );
  }
  if (!info) return <Loading label="Memeriksa undangan…" />;
  if (user && info.membership && info.membership.org_team_id === info.team.id) {
    return wrap(
      <div className="card card-pad col">
        <div>Anda sudah tergabung di tim <strong>{info.team.name}</strong>.</div>
        <Link className="btn btn-primary" to="/my-team">Buka Tim saya</Link>
      </div>
    );
  }

  const needRole = info.roles.length > 0;
  return wrap(
    <form className="card card-pad col" onSubmit={submit}>
      <div className="row">
        <span className="dot" style={{ background: info.team.color }} />
        <h1 style={{ fontSize: 20 }} className="grow">Gabung ke {info.team.name}</h1>
      </div>
      <p className="small muted">
        {user
          ? 'Pilih peran Anda di tim ini. Setelah bergabung, Anda otomatis melamar ke pelatihan yang mengundang tim ini.'
          : 'Isi data diri dan pilih peran. Akun, keanggotaan tim, dan lamaran ke pelatihan yang mengundang tim ini dibuat sekaligus.'}
      </p>
      {formError && <div className="alert bad" role="alert">{formError}</div>}
      {!user && (
        <>
          <Field label="Nama lengkap"><input className="input" autoComplete="name" required value={f.name} onChange={set('name')} /></Field>
          <Field label="Email"><input className="input" type="email" autoComplete="email" required value={f.email} onChange={set('email')} /></Field>
          <div className="grid g2">
            <Field label="Password (min. 8 karakter)"><input className="input" type="password" autoComplete="new-password" required minLength={8} value={f.password} onChange={set('password')} /></Field>
            <Field label="Ulangi password"><input className="input" type="password" autoComplete="new-password" required minLength={8} value={f.confirm} onChange={set('confirm')} /></Field>
          </div>
        </>
      )}
      {needRole && (
        <div className="col tight">
          <span className="field-label">Peran Anda di tim</span>
          <RoleOptions roles={info.roles} value={roleId} onChange={setRoleId} />
        </div>
      )}
      <button className="btn btn-primary btn-lg" disabled={busy || (needRole && !roleId)}>
        <Icon name="check" /> {busy ? 'Memproses…' : user ? 'Gabung ke tim' : 'Daftar dan gabung'}
      </button>
      {!user && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowLogin(true)}>
          Sudah punya akun? Masuk di sini
        </button>
      )}
    </form>
  );
}
