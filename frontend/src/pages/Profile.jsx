import { useState } from 'react';
import { api } from '../api';
import { useAuth, ROLE_LABEL } from '../auth';
import { useAction, Field, Logo } from '../ui';

/** Layar wajib ganti password setelah koordinator membuat password sementara. */
export function ForcePasswordChange() {
  const { user, setUser, logout } = useAuth();
  const [pw, setPw] = useState({ current_password: '', new_password: '', confirm: '' });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    if (pw.new_password !== pw.confirm) return setError('Konfirmasi password tidak cocok');
    setBusy(true);
    try {
      await api.post('/auth/password', pw);
      setUser((u) => ({ ...u, must_change_password: false }));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
    return undefined;
  };
  return (
    <div className="login-wrap">
      <form className="card card-pad col" style={{ width: '100%', maxWidth: 420 }} onSubmit={submit}>
        <div className="row"><Logo size={28} /><h1 style={{ fontSize: 20 }}>Ganti password sementara</h1></div>
        <p className="small muted">
          {user.name}, Anda masuk dengan password sementara dari koordinator tim. Buat password baru untuk melanjutkan.
        </p>
        {error && <div className="alert bad" role="alert">{error}</div>}
        <Field label="Password sementara"><input className="input" type="password" autoComplete="current-password" required value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} /></Field>
        <Field label="Password baru (min. 8 karakter)"><input className="input" type="password" autoComplete="new-password" required minLength={8} value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password: e.target.value })} /></Field>
        <Field label="Ulangi password baru"><input className="input" type="password" autoComplete="new-password" required minLength={8} value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></Field>
        <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan password baru'}</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={logout}>Keluar</button>
      </form>
    </div>
  );
}

export default function Profile() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user.name);
  const [org, setOrg] = useState(user.organization || '');
  const [pw, setPw] = useState({ current_password: '', new_password: '', confirm: '' });
  const [run, busy] = useAction();
  const saveProfile = async () => {
    const r = await run(() => api.put('/auth/profile', { name, organization: org }), 'Profil disimpan');
    if (r) setUser((u) => ({ ...u, ...r.user }));
  };
  const savePw = async () => {
    if (pw.new_password !== pw.confirm) return run(() => Promise.reject(new Error('Konfirmasi password tidak cocok')));
    const r = await run(() => api.post('/auth/password', pw), 'Password diganti');
    if (r) setPw({ current_password: '', new_password: '', confirm: '' });
    return r;
  };
  return (
    <div className="page">
      <div className="page-head"><div className="grow"><h1>Profil</h1><p>{user.email} · {ROLE_LABEL[user.role]}</p></div></div>
      <div className="grid g2" style={{ maxWidth: 900 }}>
        <div className="card card-pad col">
          <h2>Data diri</h2>
          <Field label="Nama"><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Organisasi / unit"><input className="input" value={org} onChange={(e) => setOrg(e.target.value)} /></Field>
          <div><button className="btn btn-primary" disabled={busy} onClick={saveProfile}>Simpan</button></div>
        </div>
        <div className="card card-pad col">
          <h2>Ganti password</h2>
          <Field label="Password saat ini"><input className="input" type="password" autoComplete="current-password" value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} /></Field>
          <Field label="Password baru (min. 8 karakter)"><input className="input" type="password" autoComplete="new-password" value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password: e.target.value })} /></Field>
          <Field label="Ulangi password baru"><input className="input" type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></Field>
          <div><button className="btn btn-primary" disabled={busy || pw.new_password.length < 8} onClick={savePw}>Ganti password</button></div>
        </div>
      </div>
    </div>
  );
}
