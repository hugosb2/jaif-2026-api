import { cardSoft, cardStrong, inputClass } from "../../data/constants";
import { request } from "../../lib/api";
import { AdminBackLink } from "./AdminBackLink";
import { Field } from "../Field";
import { LoaderCircle, Pencil, Plus, RefreshCw, Save, ShieldCheck, Trash2, UserCog, Users, X } from "lucide-react";
import React from "react";

const EMPTY_USER = { name: "", email: "", password: "", role: "editor", active: true };

function roleLabel(role) {
  return role === "admin" ? "Administrador" : "Editor de dados";
}

function formatLastLogin(value) {
  if (!value) return "Nunca acessou";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(date);
}

export function UsersPanel({ notify, currentUser, onCurrentUserChange }) {
  const [users, setUsers] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState("");
  const [form, setForm] = React.useState({ ...EMPTY_USER });
  const [editing, setEditing] = React.useState(null);
  const [formError, setFormError] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState(null);
  const [reloadKey, setReloadKey] = React.useState(0);
  const [formOpen, setFormOpen] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");
    request("/admin/users")
      .then((data) => {
        if (active) setUsers(data.users);
      })
      .catch((error) => {
        if (active) setLoadError(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  function reload() {
    setReloadKey((value) => value + 1);
  }

  function resetForm() {
    setEditing(null);
    setForm({ ...EMPTY_USER });
    setFormError("");
    setFormOpen(false);
  }

  function change(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
    if (formError) setFormError("");
  }

  function startEdit(user) {
    setEditing(user);
    setForm({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
      active: user.active,
    });
    setFormError("");
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openCreate() {
    resetForm();
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit(event) {
    event.preventDefault();
    setFormError("");
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    if (name.length < 2) {
      setFormError("Informe o nome completo do usuário.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError("Informe um e-mail válido.");
      return;
    }
    if (!editing && form.password.length < 8) {
      setFormError("A senha inicial deve ter pelo menos 8 caracteres.");
      return;
    }
    if (editing && form.password && form.password.length < 8) {
      setFormError("A nova senha deve ter pelo menos 8 caracteres.");
      return;
    }
    const payload = { name, email, role: form.role, active: form.active };
    if (form.password) payload.password = form.password;
    setSaving(true);
    try {
      const result = editing
        ? await request("/admin/users/" + editing.id, { method: "PATCH", body: payload })
        : await request("/admin/users", { method: "POST", body: payload });
      notify(editing ? "Usuário atualizado." : "Usuário cadastrado com sucesso.");
      if (editing && currentUser.id === editing.id && result.user) {
        onCurrentUserChange?.(result.user);
      }
      resetForm();
      reload();
    } catch (error) {
      setFormError(error.details && error.details.length ? error.details.join(" ") : error.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(user) {
    if (
      !window.confirm(
        "Excluir o usuário " + user.name + "? Ele perderá o acesso ao painel imediatamente.",
      )
    ) {
      return;
    }
    setDeletingId(user.id);
    try {
      await request("/admin/users/" + user.id, { method: "DELETE" });
      notify("Usuário excluído.");
      if (editing?.id === user.id) resetForm();
      reload();
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setDeletingId(null);
    }
  }

  const admins = users.filter((user) => user.role === "admin").length;
  const editors = users.filter((user) => user.role === "editor").length;
  const activeUsers = users.filter((user) => user.active).length;
  const editingSelf = editing && currentUser.id === editing.id;

  return (
    <section>
      {formOpen ? null : (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Usuários", value: users.length, tone: "bg-mint text-jungle" },
          { label: "Administradores", value: admins, tone: "bg-gold/20 text-gold-ink" },
          { label: "Editores de dados", value: editors, tone: "bg-[#e8f6e5] text-field" },
          { label: "Acessos ativos", value: activeUsers, tone: "bg-[#f7fff6] text-jungle" },
        ].map((item) => (
          <div key={item.label} className="rounded-[5px] bg-white p-4 shadow-soft">
            <span className={"inline-flex rounded-[3px] px-2 py-1 text-[8px] font-extrabold uppercase tracking-[0.08em] " + item.tone}>
              {item.label}
            </span>
            <p className="mt-2 text-[23px] font-extrabold leading-none text-jungle">{item.value}</p>
          </div>
        ))}
      </div>
      )}

      {formOpen ? (
        <>
        <AdminBackLink onClick={resetForm}>Voltar para os usuários</AdminBackLink>

      <form id="user-form" onSubmit={submit} className={cardSoft + " mt-5 scroll-mt-24 p-5 lg:scroll-mt-5"}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-field">
              Equipe de atualização
            </p>
            <h2 className="mt-1 text-[16px] font-extrabold text-jungle">
              {editing ? "Editar " + editing.name : "Novo usuário"}
            </h2>
          </div>
          {editing ? (
            <button type="button" onClick={resetForm} className="inline-flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-stone hover:text-jungle">
              <X size={12} /> Cancelar edição
            </button>
          ) : null}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label="Nome">
            <input
              aria-label="Nome do usuário"
              value={form.name}
              onChange={(event) => change("name", event.target.value)}
              placeholder="Nome e sobrenome"
              autoComplete="name"
              className={inputClass}
              required
            />
          </Field>
          <Field label="E-mail de acesso">
            <input
              aria-label="E-mail do usuário"
              type="email"
              value={form.email}
              onChange={(event) => change("email", event.target.value)}
              placeholder="pessoa@ifbaiano.edu.br"
              autoComplete="email"
              spellCheck={false}
              className={inputClass}
              required
            />
          </Field>
          <Field label={editing ? "Nova senha (opcional)" : "Senha inicial"}>
            <input
              aria-label="Senha do usuário"
              type="password"
              value={form.password}
              onChange={(event) => change("password", event.target.value)}
              placeholder={editing ? "Deixe em branco para manter" : "Mínimo de 8 caracteres"}
              autoComplete="new-password"
              className={inputClass}
              required={!editing}
            />
          </Field>
          <Field label="Perfil de acesso">
            <select
              aria-label="Perfil do usuário"
              value={form.role}
              onChange={(event) => change("role", event.target.value)}
              className={inputClass}
              disabled={editingSelf}
            >
              <option value="editor">Editor de dados</option>
              <option value="admin">Administrador</option>
            </select>
          </Field>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-[11px] font-semibold text-[#40543f]">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(event) => change("active", event.target.checked)}
              disabled={editingSelf}
              className="h-4 w-4 rounded border-[#cfe0cc] text-jungle"
            />
            Usuário ativo (pode entrar no painel)
          </label>
          <button type="submit" disabled={saving} className="btn-red w-full justify-center disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
            {saving ? <LoaderCircle size={14} className="animate-spin" /> : editing ? <Save size={14} /> : <Plus size={14} />}
            {saving ? "Salvando..." : editing ? "Salvar alterações" : "Cadastrar usuário"}
          </button>
        </div>

        {editingSelf ? (
          <p className="mt-3 text-[9.5px] leading-relaxed text-stone">
            Para evitar perder o acesso, você não pode alterar o próprio nível de acesso nem desativar a própria conta.
          </p>
        ) : (
          <p className="mt-3 text-[9.5px] leading-relaxed text-stone">
            Editores podem atualizar programação, resultados e delegações. Administradores também gerenciam usuários.
          </p>
        )}

        {formError ? (
          <div role="alert" className="mt-3 rounded-[4px] border-l-4 border-red bg-[#fff1f1] p-3 text-[11px] text-[#6b1d1d]">
            {formError}
          </div>
        ) : null}
      </form>
        </>
      ) : null}

      {formOpen ? null : (
      <>
      <div className="mb-4 mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[10.5px] text-stone">
          {users.length} {users.length === 1 ? "pessoa com acesso" : "pessoas com acesso"} ao painel
        </p>
        <button type="button" onClick={openCreate} className="btn-red">
          <Plus size={14} />
          Novo usuário
        </button>
      </div>

      {loadError ? (
        <div className="mt-4 rounded-[5px] border-l-4 border-red bg-white p-4 shadow-soft">
          <p className="text-[11px] font-bold text-red">Não foi possível carregar os usuários.</p>
          <p className="mt-1 text-[10.5px] text-stone">{loadError}</p>
          <button type="button" onClick={reload} className="mt-3 inline-flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-field hover:text-jungle">
            <RefreshCw size={12} /> Tentar novamente
          </button>
        </div>
      ) : null}

      <div className={cardStrong + " mt-5 overflow-hidden"}>
        <div className="flex items-center justify-between gap-3 border-b border-mint px-4 py-3">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-jungle">
            Pessoas com acesso
          </p>
          <span className="text-[9px] text-stone">
            {users.length} {users.length === 1 ? "usuário" : "usuários"}
          </span>
        </div>
        {loading && users.length === 0 ? (
          <div className="flex items-center justify-center py-14">
            <LoaderCircle size={20} className="animate-spin text-field" />
          </div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center">
            <Users size={22} className="mx-auto text-field" />
            <p className="mt-2 text-[13px] font-extrabold text-jungle">Nenhum usuário cadastrado</p>
            <p className="mt-1 text-[10.5px] text-stone">
              Clique em “Novo usuário” para autorizar a primeira pessoa.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left">
              <thead className="border-b border-mint bg-[#f7fff6]">
                <tr className="text-[8.5px] font-extrabold uppercase tracking-[0.08em] text-stone">
                  <th className="px-4 py-3">Usuário</th>
                  <th className="px-4 py-3">Perfil</th>
                  <th className="px-4 py-3">Situação</th>
                  <th className="px-4 py-3">Último acesso</th>
                  <th className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mint">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-[#fbfff9]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] bg-mint text-jungle">
                          <UserCog size={14} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[11.5px] font-bold text-jungle">
                            {user.name}
                            {user.id === currentUser.id ? (
                              <span className="ml-1.5 rounded-[3px] bg-gold/20 px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-[0.06em] text-gold-ink">
                                Você
                              </span>
                            ) : null}
                          </p>
                          <p className="truncate text-[9.5px] text-stone">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={"inline-flex rounded-[3px] px-2 py-1 text-[8px] font-extrabold uppercase tracking-[0.06em] " + (user.role === "admin" ? "bg-gold/20 text-gold-ink" : "bg-mint text-jungle")}>
                        {roleLabel(user.role)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={"inline-flex rounded-[3px] px-2 py-1 text-[8px] font-extrabold uppercase tracking-[0.06em] " + (user.active ? "bg-[#e8f6e5] text-field" : "bg-[#f7fff6] text-stone")}>
                        {user.active ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[10px] font-semibold text-stone">
                      {formatLastLogin(user.lastLoginAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button type="button" onClick={() => startEdit(user)} aria-label={"Editar " + user.name} className="flex h-8 w-8 items-center justify-center rounded-[3px] text-stone transition-colors hover:bg-mint hover:text-jungle">
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(user)}
                          disabled={user.id === currentUser.id || deletingId === user.id}
                          aria-label={"Excluir " + user.name}
                          title={user.id === currentUser.id ? "Você não pode excluir seu próprio usuário" : undefined}
                          className="flex h-8 w-8 items-center justify-center rounded-[3px] text-stone transition-colors hover:bg-[#fdecec] hover:text-red disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId === user.id ? (
                            <LoaderCircle size={13} className="animate-spin" />
                          ) : (
                            <Trash2 size={13} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-[4px] border border-mint bg-[#fbfff9] p-3">
        <ShieldCheck size={14} className="mt-0.5 shrink-0 text-field" />
        <p className="text-[9.5px] leading-relaxed text-stone">
          Contas desativadas ou excluídas perdem o acesso na próxima requisição. O sistema exige pelo menos um administrador ativo.
        </p>
      </div>
      </>
      )}
    </section>
  );
}
