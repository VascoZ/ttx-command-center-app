import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { useSocketEvent, useResync } from '../socket';
import { useAsync, useAction, useConfirm, useToast, Loading, Field, Icon, StatusPill, Empty, RoleTag, Countdown, Modal } from '../ui';
import { fmtDateTime } from '../format';

export function RoleOptions({ roles, value, onChange }) {
  return (
    <div className="col tight" role="radiogroup" aria-label="Peran">
      {roles.map((r) => (
        <label key={r.id} className={`option-pill ${value === String(r.id) ? 'selected' : ''}`} style={{ alignItems: 'flex-start', padding: 12 }}>
          <input type="radio" name="role" checked={value === String(r.id)} onChange={() => onChange(String(r.id))} style={{ marginTop: 4 }} />
          <span className="grow">
            <span className="row">
              <span className="dot" style={{ background: r.color }} />
              <strong>{r.name}</strong>
              {r.subtitle && <span className="small muted">{r.subtitle}</span>}
            </span>
            {r.description && <div className="small muted mt-s">{r.description}</div>}
            <div className="row tiny mt-s">
              {r.can_approve && <span className="badge info">menyetujui keputusan</span>}
              {r.can_statement && <span className="badge warn">pernyataan publik</span>}
              {r.can_escalate && <span className="badge bad">eskalasi</span>}
              <span className="muted">{r.holders.length ? `Diisi: ${r.holders.join(', ')}` : 'Belum diisi'}</span>
            </div>
          </span>
        </label>
      ))}
    </div>
  );
}

/** Masukkan token → pilih peran → bergabung ke tim instansi. */
function JoinForm({ onJoined }) {
  const [token, setToken] = useState('');
  const [preview, setPreview] = useState(null);
  const [roleId, setRoleId] = useState('');
  const [run, busy] = useAction();

  const check = async (e) => {
    e.preventDefault();
    if (!token.trim()) return;
    const p = await run(() => api.post('/join/preview', { token }));
    if (p) {
      setPreview(p);
      setRoleId('');
    }
  };
  const join = async () => {
    const r = await run(() => api.post('/join', { token, player_role_id: roleId || null }), 'Berhasil bergabung ke tim');
    if (r) onJoined(r.applied || []);
  };

  return (
    <>
      <form className="card card-pad col" onSubmit={check}>
        <h2>Gabung ke tim instansi</h2>
        <Field label="Token tim dari admin" hint="Tidak membedakan huruf besar/kecil; tanda hubung boleh diabaikan.">
          <div className="row nowrap-row">
            <input className="input grow mono" value={token} onChange={(e) => { setToken(e.target.value); setPreview(null); }} placeholder="XXXX-XXXX" autoComplete="off" spellCheck={false} style={{ letterSpacing: '0.12em', textTransform: 'uppercase' }} aria-label="Token tim" />
            <button className="btn btn-primary" disabled={busy || !token.trim()}><Icon name="key" /> Periksa</button>
          </div>
        </Field>
      </form>
      {preview && (
        <div className="card">
          <div className="card-head">
            <span className="dot" style={{ background: preview.team.color }} />
            <div className="grow"><h2>{preview.team.name}</h2>{preview.team.preset_name && <div className="small muted">Set peran: {preview.team.preset_name}</div>}</div>
          </div>
          <div className="card-body col">
            <span className="field-label">Pilih peran Anda</span>
            {preview.roles.length === 0 ? <Empty>Tim ini belum punya set peran. Anda tetap bisa bergabung.</Empty> : <RoleOptions roles={preview.roles} value={roleId} onChange={setRoleId} />}
            <div className="row">
              <button className="btn btn-primary" disabled={busy || (preview.roles.length > 0 && !roleId)} onClick={join}><Icon name="check" /> Gabung ke tim</button>
              <button className="btn btn-ghost" onClick={() => setPreview(null)}>Batal</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/** Salin teks ke clipboard; di HTTP biasa (bukan HTTPS) clipboard API tidak tersedia, jadi pakai cara lama. */
function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
  const el = document.createElement('textarea');
  el.value = text;
  document.body.appendChild(el);
  el.select();
  document.execCommand('copy');
  el.remove();
  return Promise.resolve();
}
const fmtToken = (t) => (t && t.length === 8 ? `${t.slice(0, 4)}-${t.slice(4)}` : t);

/** Khusus koordinator: bagikan token dan tautan undangan tim tanpa perlu menghubungi admin. */
function InviteShare({ invite }) {
  const toast = useToast();
  const link = `${window.location.origin}/gabung/${fmtToken(invite.token)}`;
  const copy = (text, what) => copyText(text).then(() => toast({ title: `${what} disalin`, kind: 'good' })).catch(() => toast({ title: `${what} gagal disalin`, body: 'Salin manual dari kolom di atas.', kind: 'bad' }));
  if (!invite.enabled) return <div className="alert warn small">Token tim sedang dinonaktifkan admin. Anggota baru belum bisa bergabung.</div>;
  return (
    <div className="col tight">
      <div className="field-label">Undang anggota tim</div>
      <div className="small muted">Kirim tautan ini ke anggota tim. Mereka cukup mengisi data diri dan memilih peran; pendaftaran, keanggotaan tim, dan lamaran pelatihan dibuat sekaligus.</div>
      <div className="row nowrap-row">
        <input className="input grow mono small" readOnly value={link} onFocus={(e) => e.target.select()} aria-label="Tautan undangan tim" />
        <button type="button" className="btn" onClick={() => copy(link, 'Tautan undangan')}><Icon name="copy" /> Salin</button>
      </div>
      <div className="row small">
        <span className="muted">Token tim:</span> <span className="mono strong">{fmtToken(invite.token)}</span>
        <button type="button" className="btn btn-sm btn-ghost" onClick={() => copy(fmtToken(invite.token), 'Token')}><Icon name="copy" /> Salin token</button>
      </div>
    </div>
  );
}

/** Khusus koordinator: buat password sementara untuk anggota yang lupa password. */
function TempPassword({ member }) {
  const [run, busy] = useAction();
  const confirm = useConfirm();
  const [result, setResult] = useState(null);
  const make = async () => {
    if (!(await confirm(`Buat password sementara untuk ${member.name}? Password lamanya langsung tidak berlaku, dan ${member.name} wajib menggantinya saat login berikutnya.`, { confirmLabel: 'Buat password sementara' }))) return;
    const r = await run(() => api.post(`/join/members/${member.user_id}/temp-password`));
    if (r) setResult(r);
  };
  return (
    <>
      <button type="button" className="btn btn-sm btn-ghost" disabled={busy} onClick={make} aria-label={`Buat password sementara untuk ${member.name}`} title="Lupa password? Buat password sementara">
        <Icon name="key" />
      </button>
      {result && (
        <Modal title="Password sementara" onClose={() => setResult(null)} footer={<button className="btn btn-primary" onClick={() => setResult(null)}>Selesai</button>}>
          <p>Sampaikan password ini langsung kepada <strong>{result.name}</strong>. Password hanya ditampilkan sekali.</p>
          <input className="input mono" readOnly value={result.password} onFocus={(e) => e.target.select()} aria-label="Password sementara" style={{ fontSize: 18, letterSpacing: '0.08em' }} />
          <div className="small muted">Saat login dengan password ini, {result.name} langsung diminta membuat password baru.</div>
        </Modal>
      )}
    </>
  );
}

function TeamCard({ me }) {
  const { user } = useAuth();
  const role = me.roles.find((r) => r.id === me.player_role_id);
  const filled = me.roles.filter((r) => r.holders.length).length;
  // selama masih ada peran kosong, membagikan undangan adalah tugas utama koordinator: tampil paling atas
  const inviteFirst = !!me.invite && filled < me.roles.length;
  return (
    <div className="card">
      <div className="card-head">
        <span className="dot" style={{ background: me.team.color }} />
        <div className="grow"><h2>{me.team.name}</h2><div className="small muted">Tim instansi Anda{me.is_coordinator ? ' · Anda koordinator tim' : ''}</div></div>
      </div>
      <div className="card-body col">
        {inviteFirst && (
          <div className="col tight" style={{ paddingBottom: 12, borderBottom: '1px solid var(--line)' }}>
            <div className="alert warn small">{me.roles.length - filled} peran di tim Anda masih kosong. Bagikan tautan undangan ke calon anggota.</div>
            <InviteShare invite={me.invite} />
          </div>
        )}
        <div className="col tight">
          {role ? <span><RoleTag name={`Peran Anda: ${role.name}`} color={role.color} /></span> : <span className="badge warn">Belum ada peran</span>}
          {role && role.description && <div className="small" style={{ color: 'var(--text-2)' }}>{role.description}</div>}
        </div>
        {me.roles.length > 0 && (
          <div className="small">
            <span className="muted">Peran tim terisi {filled}/{me.roles.length}: </span>
            {me.roles.map((r) => <span key={r.id} className={`badge ${r.holders.length ? 'good' : ''}`} style={{ margin: '2px 4px 2px 0' }}>{r.name}</span>)}
          </div>
        )}
        <div>
          <div className="field-label">Anggota ({me.members.length})</div>
          <div className="member-list">
            {me.members.map((m) => (
              <div key={m.user_id} className="member-row">
                <div className="grow">
                  <div className="small strong">{m.name}{m.is_coordinator && <span className="badge info" style={{ marginLeft: 6 }}>koordinator</span>}</div>
                  <div className="tiny muted">{m.role_name || 'Belum memilih peran'}</div>
                </div>
                {me.is_coordinator && m.user_id !== user.id && !m.is_coordinator && <TempPassword member={m} />}
              </div>
            ))}
          </div>
        </div>
        {me.invite && !inviteFirst && <InviteShare invite={me.invite} />}
        <div className="tiny muted">Untuk pindah tim atau mengganti peran, hubungi admin.</div>
      </div>
    </div>
  );
}

const APP_STATUS = {
  pending: ['info', 'menunggu'],
  rejected: ['bad', 'ditolak'],
};

/** Ringkasan status anggota tim (khusus koordinator), dengan tombol mengingatkan yang belum siap. */
function TeamProgress({ members, exercise }) {
  const [run, busy] = useAction();
  const notReady = members.filter((m) => m.member_role === 'player' && !m.ready_at);
  const remind = () => run(() => api.post(`/exercises/${exercise.id}/remind-ready`), `Pengingat dikirim ke ${notReady.length} anggota`);
  return (
    <div className="col tight mt-s" style={{ borderTop: '1px dashed var(--line)', paddingTop: 6 }}>
      <div className="row">
        <span className="tiny muted grow">Status tim Anda</span>
        {exercise.status === 'draft' && notReady.length > 0 && (
          <button type="button" className="btn btn-sm" disabled={busy} onClick={remind}><Icon name="alert" /> Ingatkan {notReady.length} yang belum siap</button>
        )}
      </div>
      {members.map((m) => {
        let badge;
        if (m.member_role) badge = m.ready_at ? ['good', 'siap'] : ['warn', 'diterima · belum siap'];
        else badge = APP_STATUS[m.application_status] || ['', 'belum melamar'];
        return (
          <div key={m.user_id} className="row small nowrap-row">
            <span className="grow">{m.name} <span className="muted">· {m.role_name || 'belum memilih peran'}</span></span>
            <span className={`badge ${badge[0]}`}>{badge[1]}</span>
          </div>
        );
      })}
    </div>
  );
}

function OpenExercises({ canApply, coordinator }) {
  const resync = useResync();
  const { data, loading, reload } = useAsync(() => api.get('/exercises/open'), [resync]);
  const [run, busy] = useAction();
  const confirm = useConfirm();
  useSocketEvent('application:updated', () => reload());
  const applyTeam = async (e) => {
    if (await run(() => api.post(`/exercises/${e.id}/apply-team`), 'Anggota tim dilamarkan')) reload();
  };

  const apply = async (e) => {
    if (await run(() => api.post(`/exercises/${e.id}/apply`), 'Lamaran terkirim')) reload();
  };
  const withdraw = async (e) => {
    if (!(await confirm(`Tarik lamaran untuk "${e.title}"?`, { confirmLabel: 'Tarik lamaran' }))) return;
    if (await run(() => api.del(`/exercises/${e.id}/apply`), 'Lamaran ditarik')) reload();
  };

  const action = (e) => {
    if (e.member_role) {
      return (
        <>
          {e.member_role === 'player' && e.status === 'draft' && (e.ready_at ? <span className="badge good">Siap</span> : <span className="badge warn">Belum siap</span>)}
          <Link className="btn btn-sm btn-primary" to={`/exercises/${e.id}`}>Buka</Link>
        </>
      );
    }
    if (e.application_status === 'pending') {
      return <><span className="badge info">Menunggu persetujuan</span><button className="btn btn-sm btn-ghost" disabled={busy} onClick={() => withdraw(e)}>Tarik</button></>;
    }
    return (
      <>
        {e.application_status === 'rejected' && <span className="badge bad" title={e.review_note || ''}>Ditolak{e.review_note ? `: ${e.review_note}` : ''}</span>}
        <button className="btn btn-sm btn-primary" disabled={busy || !canApply} onClick={() => apply(e)}>{e.application_status === 'rejected' ? 'Lamar ulang' : 'Lamar'}</button>
      </>
    );
  };

  return (
    <div className="card">
      <div className="card-head"><h2 className="grow">Pelatihan tersedia</h2></div>
      {loading && !data ? <Loading /> : !data || data.length === 0 ? <Empty>Belum ada pelatihan yang dipublikasikan.</Empty> : (
        <div className="feed">
          {data.map((e) => (
            <div key={e.id} className="feed-item" style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <div className="grow" style={{ minWidth: 220 }}>
                <div className="row"><strong>{e.title}</strong><StatusPill status={e.status} /></div>
                <div className="small muted">
                  {e.scenario_title || 'Tanpa skenario'} · {e.duration_min} menit · {e.players} peserta
                  {e.scheduled_for ? ` · ${fmtDateTime(e.scheduled_for)}` : ''}
                </div>
                {e.scheduled_for && e.status === 'draft' && <Countdown to={e.scheduled_for} prefix="Dimulai" className="tiny" />}
                {e.description && <div className="small mt-s" style={{ color: 'var(--text-2)' }}>{e.description}</div>}
                {coordinator && e.team_members && <TeamProgress members={e.team_members} exercise={e} />}
              </div>
              <div className="col tight" style={{ alignItems: 'flex-end' }}>
                <div className="row nowrap-row">{action(e)}</div>
                {coordinator && e.team_members && e.team_members.some((m) => !m.member_role && m.application_status !== 'pending') && (
                  <button className="btn btn-sm" disabled={busy} onClick={() => applyTeam(e)}><Icon name="users" /> Lamarkan seluruh tim</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {!canApply && <div className="small muted" style={{ padding: '0 16px 14px' }}>Gabung ke tim instansi terlebih dahulu untuk bisa melamar.</div>}
    </div>
  );
}

function NotifyToggle() {
  const supported = typeof window !== 'undefined' && 'Notification' in window;
  const [perm, setPerm] = useState(supported ? Notification.permission : 'unsupported');
  if (!supported || perm === 'granted') return null;
  return (
    <div className="card card-pad row">
      <Icon name="alert" />
      <span className="grow small">Aktifkan notifikasi browser agar Anda diberi tahu saat lamaran diterima, jadwal latihan mendekat, dan latihan dimulai.</span>
      <button className="btn btn-sm" disabled={perm === 'denied'} onClick={() => Notification.requestPermission().then(setPerm)}>
        {perm === 'denied' ? 'Diblokir di browser' : 'Aktifkan'}
      </button>
    </div>
  );
}

export default function MyTeam() {
  const { data, loading, reload } = useAsync(() => api.get('/join/me'), []);
  const loc = useLocation();
  // jumlah lamaran otomatis setelah bergabung (dari tautan undangan atau form token)
  const [applied, setApplied] = useState(loc.state && loc.state.joined ? loc.state.applied : null);
  const [openKey, setOpenKey] = useState(0);
  useSocketEvent('orgteam:changed', () => reload());
  if (loading && !data) return <Loading />;
  const hasTeam = !!(data && data.team);
  const onJoined = (list) => {
    setApplied(list.length);
    setOpenKey((k) => k + 1);
    reload();
  };
  return (
    <div className="page">
      <div className="page-head">
        <div className="grow">
          <h1>Tim saya</h1>
          <p>Alur peserta: gabung ke tim instansi, lamar pelatihan, tunggu diterima, lalu nyatakan <strong>Siap</strong>. Pelatihan yang mengundang tim Anda dilamar otomatis saat Anda bergabung.</p>
        </div>
      </div>
      {applied !== null && (
        <div className="alert good small row">
          <span className="grow">
            Anda sudah bergabung ke tim.{' '}
            {applied > 0 ? `Lamaran ke ${applied} pelatihan yang mengundang tim Anda sudah dikirim otomatis.` : 'Lamar pelatihan yang tersedia di bawah ini.'}
          </span>
          <button type="button" className="btn btn-ghost icon-btn" aria-label="Tutup" onClick={() => setApplied(null)}><Icon name="x" /></button>
        </div>
      )}
      <div className="split">
        <div className="main-col">
          <NotifyToggle />
          <OpenExercises key={openKey} canApply={hasTeam} coordinator={hasTeam && data.is_coordinator} />
        </div>
        <div className="side-col">
          {hasTeam ? <TeamCard me={data} /> : <JoinForm onJoined={onJoined} />}
        </div>
      </div>
    </div>
  );
}
