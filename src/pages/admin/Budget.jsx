import { budgetBreakdown } from "../../admin/budgetBreakdown";
import { usePreferences } from "../../components/grappe/Preferences";
import TeamDialog, { DraftProvider, SaveShortcut, useDraft } from "../../components/layout/TeamDialog";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useToolView } from "../../components/layout/useToolView";
import ToolSearch from "../../components/layout/ToolSearch";
import {
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  Clock,
  ExternalLink,
  Eye,
  FileText,
  Filter,
  Plus,
  Receipt,
  RotateCcw,
  Save,
  Trash2,
  TrendingDown,
  TrendingUp,
  Upload,
  Wallet,
  X,
  XCircle,
  AlertTriangle
} from "lucide-react";
import { createBudgetInvoiceSignedUrl, deleteBudgetInvoice, uploadBudgetInvoice } from "../../admin/adminCloudStorage";
import { createAdminId } from "../../admin/adminStorage";
import { useStoredBudgetEntries } from "../../admin/useStoredAdminData";
import KanbanDatePicker from "../../components/kanban/KanbanDatePicker";

const EXPENSE_CATEGORIES = {
  assets_graphics: { label: "Assets et graphisme", color: "#bd9259" },
  audio_music: { label: "Audio/Musique", color: "#b87677" },
  software_license: { label: "Logiciel/Licence", color: "#8b9b74" },
  marketing: { label: "Marketing", color: "#a7654a" },
  legal: { label: "Juridique", color: "#a94355" },
  infrastructure: { label: "Infrastructure", color: "#887a69" }
};

const INCOME_CATEGORIES = {
  donation: { label: "Don", color: "#91995c" },
  game_revenue: { label: "Revenu jeu", color: "#ac8644" },
  personal_capital: { label: "Capital personnel", color: "#c68155" },
  external_funding: { label: "Financement externe", color: "#869777" },
  grant: { label: "Subvention", color: "#967149" }
};

const ALL_CATEGORIES = { ...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES };

const EXPENSE_STATUSES = {
  planned: { label: "Planifié", icon: Clock, className: "budget-status--planned" },
  paid: { label: "Payé", icon: CheckCircle2, className: "budget-status--paid" },
  cancelled: { label: "Annulé", icon: XCircle, className: "budget-status--cancelled" }
};

const INCOME_STATUSES = {
  pending: { label: "En attente", icon: Clock, className: "budget-status--planned" },
  received: { label: "Reçu", icon: CheckCircle2, className: "budget-status--paid" }
};

const PERSONAL_CAPITAL_STATUSES = {
  reimbursement_pending: { label: "En attente de remboursement", icon: Clock, className: "budget-status--planned" },
  refunded: { label: "Remboursé", icon: RotateCcw, className: "budget-status--refunded" }
};

const ALL_STATUSES = { ...EXPENSE_STATUSES, ...INCOME_STATUSES, ...PERSONAL_CAPITAL_STATUSES };

const DEFAULT_CATEGORY_BY_TYPE = {
  expense: "assets_graphics",
  income: "donation"
};

const LEGACY_CATEGORY_MAP = {
  assets_3d: "assets_graphics",
  audio: "audio_music",
  software: "software_license",
  outsourcing: "assets_graphics",
  infra: "infrastructure",
  revenue: "game_revenue",
  misc: "assets_graphics"
};


const formatFileSize = (size) => {
  const value = Number(size) || 0;
  if (!value) return "";
  if (value < 1024 * 1024) return `${Math.round(value / 1024)} Ko`;
  return `${(value / (1024 * 1024)).toFixed(1)} Mo`;
};

function getCategoriesForType(type) {
  return type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

function getStatusesForEntry(type, category) {
  if (type === "income" && category === "personal_capital") {
    return PERSONAL_CAPITAL_STATUSES;
  }
  return type === "income" ? INCOME_STATUSES : EXPENSE_STATUSES;
}

function getDefaultStatus(type, category) {
  if (type === "income" && category === "personal_capital") {
    return "reimbursement_pending";
  }
  return type === "income" ? "pending" : "planned";
}

function normalizeStatus(type, category, status) {
  const statuses = getStatusesForEntry(type, category);
  if (statuses[status]) return status;
  if (type === "income" && category === "personal_capital") {
    return status === "refunded" ? "refunded" : "reimbursement_pending";
  }
  if (type === "income") {
    return status === "paid" || status === "received" ? "received" : "pending";
  }
  return EXPENSE_STATUSES[status] ? status : "planned";
}

export function normalizeEntry(entry) {
  const type = entry?.type === "income" ? "income" : "expense";
  const categories = getCategoriesForType(type);
  const legacyCategory = LEGACY_CATEGORY_MAP[entry?.category] || entry?.category;
  const category = categories[legacyCategory] ? legacyCategory : DEFAULT_CATEGORY_BY_TYPE[type];
  const status = normalizeStatus(type, category, entry?.status);

  return {
    id: entry?.id || createAdminId("budget"),
    label: entry?.label || "",
    amount: entry?.amount ?? "",
    type,
    category,
    status,
    date: entry?.date || "",
    vendor: entry?.vendor || "",
    notes: entry?.notes || "",
    invoice_path: entry?.invoice_path || "",
    invoice_name: entry?.invoice_name || "",
    invoice_size: entry?.invoice_size || "",
    invoice_mime_type: entry?.invoice_mime_type || "",
    financed_expense_ids: Array.isArray(entry?.financed_expense_ids) ? entry.financed_expense_ids : []
  };
}

function SegmentedOptions({ label, value, options, onChange }) {
  const { t } = usePreferences();
  return (
    <div className="budget-field">
      <span>{t(label)}</span>
      <div className="budget-segment-row">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className={value === option.value ? "is-active" : ""}
              aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
          >
            {t(option.label)}
          </button>
        ))}
      </div>
    </div>
  );
}

function InvoicePreviewModal({ invoice, onClose, onOpenBrowser }) {
  const { t } = usePreferences();
  if (!invoice?.url) return null;

  return (
    <TeamDialog label={t("Aperçu de facture")} onDismiss={onClose}>
      <div className="budget-invoice-modal">
        <div className="budget-modal-head">
          <div>
            <h2>{invoice.name || "Facture PDF"}</h2>
            <span className="budget-modal-subtitle">{t("Aperçu du document")}</span>
          </div>
          <div className="budget-invoice-modal-actions">
            <button type="button" onClick={onOpenBrowser} aria-label={t("Ouvrir dans le navigateur")}>
              <ExternalLink aria-hidden="true" />
            </button>
            <button type="button" onClick={onClose} aria-label={t("Fermer")}>
              <X aria-hidden="true" />
            </button>
          </div>
        </div>
        <iframe className="budget-invoice-frame" src={invoice.url} title={invoice.name || "Facture PDF"} />
      </div>
    </TeamDialog>
  );
}

function InvoiceUploader({ file, form, error, isRequired, onFileChange, onRemove, onPreview, onOpenBrowser }) {
  const { t } = usePreferences();
  const inputRef = useRef(null);
  const hasInvoice = Boolean(file || form.invoice_path);
  const name = file?.name || form.invoice_name;
  const size = file?.size || form.invoice_size;

  return (
    <div className={`budget-invoice-uploader ${isRequired && !hasInvoice ? "is-missing" : ""}`}>
      <button className="budget-invoice-tile" aria-invalid={!!error} type="button" onClick={() => inputRef.current?.click()} aria-label={t(hasInvoice ? "Remplacer la facture" : "Ajouter une facture")}>
        {hasInvoice ? <FileText aria-hidden="true" /> : <Upload aria-hidden="true" />}
      </button>
      <div className="budget-invoice-copy">
        <strong>{t(hasInvoice ? name : "Aucune facture PDF")}</strong>
        <p>{t(hasInvoice ? (formatFileSize(size) || "PDF enregistré") : (isRequired ? "Ajoute une facture pour compléter le suivi." : "PDF optionnel pour cette entrée."))}</p>
        <span className="budget-invoice-actions">
          <button type="button" onClick={() => inputRef.current?.click()}>{t(hasInvoice ? "Remplacer" : "Ajouter")}</button>
          {hasInvoice ? <button type="button" onClick={onPreview}>{t("Visualiser")}</button> : null}
          {form.invoice_path ? <button type="button" onClick={onOpenBrowser}>{t("Ouvrir dans le navigateur")}</button> : null}
          {hasInvoice ? <button className="budget-invoice-remove" type="button" onClick={onRemove}>{t("Supprimer")}</button> : null}
        </span>
        {error ? <small role="alert">{t(error)}</small> : null}
      </div>
      <input ref={inputRef} type="file" accept="application/pdf,.pdf" onChange={(event) => onFileChange(event.target.files?.[0] || null, event)} />
    </div>
  );
}

// Reserve the tab during the click, before the async URL request. Never replace the ledger.
async function openDocument(getUrl, t) {
  const tab = window.open("about:blank", "_blank");
  if (!tab) return t("Autorisez les fenêtres pour ouvrir la facture.");
  tab.opener = null;
  try {
    tab.document.title = t("Chargement…");
    const url = await getUrl();
    if (!url) throw new Error();
    if (!tab.closed) tab.location.replace(url);
    return "";
  } catch {
    tab.close();
    return t("Facture inaccessible. Réessayez.");
  }
}

function EntryForm({ entry, entries, onClose:leave, onSave }) {
  const { t, lang, formatCurrency } = usePreferences();
  const [form, setForm] = useState(() => normalizeEntry(entry));
  const [invoiceFile, setInvoiceFile] = useState(null);
  const [previewInvoice, setPreviewInvoice] = useState(null);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const {onClose, confirmation, finish} = useDraft(form, leave, isSaving, invoiceFile);
  const uploaded = useRef(null);

  const categories = getCategoriesForType(form.type);
  const isPersonalCapital = form.type === "income" && form.category === "personal_capital";
  const expenseOptions = useMemo(() => entries
    .map(normalizeEntry)
    .filter((item) => item.type === "expense" && item.id !== form.id), [entries, form.id]);
  const statusOptions = Object.entries(getStatusesForEntry(form.type, form.category))
    .map(([value, status]) => ({ value, label: status.label }));

  function update(patch) {
    setErrors(current => Object.fromEntries(Object.entries(current).filter(([field]) => !(field in patch))));
    setForm((current) => ({ ...current, ...patch }));
  }

  function updateType(type) {
    const category = DEFAULT_CATEGORY_BY_TYPE[type];
    update({
      type,
      category,
      status: getDefaultStatus(type, category),
      vendor: type === "income" && category === "personal_capital" ? "" : form.vendor,
      financed_expense_ids: type === "income" && category === "personal_capital" ? form.financed_expense_ids : []
    });
  }

  function updateCategory(category) {
    update({
      category,
      status: normalizeStatus(form.type, category, form.status),
      vendor: form.type === "income" && category === "personal_capital" ? "" : form.vendor,
      financed_expense_ids: form.type === "income" && category === "personal_capital" ? form.financed_expense_ids : []
    });
  }

  function toggleFinancedExpense(expenseId) {
    setForm((current) => {
      const ids = new Set(current.financed_expense_ids || []);
      if (ids.has(expenseId)) {
        ids.delete(expenseId);
      } else {
        ids.add(expenseId);
      }
      return { ...current, financed_expense_ids: Array.from(ids) };
    });
  }

  function handleInvoiceFile(file, event) {
    setErrors((current) => ({ ...current, invoice: "" }));
    setInvoiceFile(file);
    if (event) event.target.value = "";
  }

  function removeInvoice() {
    setInvoiceFile(null);
    update({
      invoice_path: "",
      invoice_name: "",
      invoice_size: "",
      invoice_mime_type: ""
    });
  }

  async function previewCurrentInvoice() {
    setErrors((current) => ({ ...current, invoice: "" }));
    if (invoiceFile) {
      const url = URL.createObjectURL(invoiceFile);
      setPreviewInvoice({ url, name: invoiceFile.name, isLocal: true });
      return;
    }

    try {
      const url = await createBudgetInvoiceSignedUrl(form.invoice_path);
      if (!url) throw new Error();
      setPreviewInvoice({ url, name: form.invoice_name || "Facture PDF", isLocal: false });
    } catch {
      setErrors(current => ({ ...current, invoice:"Facture inaccessible. Réessayez." }));
    }
  }

  async function openInvoiceInBrowser() {
    const message = await openDocument(() => {
      if (previewInvoice) return previewInvoice.url;
      if (!invoiceFile) return createBudgetInvoiceSignedUrl(form.invoice_path);
      const url = URL.createObjectURL(invoiceFile);
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      return url;
    }, t);
    if (message) {
      closePreview();
      setErrors(current => ({ ...current, invoice:message }));
    }
  }

  function closePreview() {
    if (previewInvoice?.isLocal) {
      URL.revokeObjectURL(previewInvoice.url);
    }
    setPreviewInvoice(null);
  }

  useEffect(() => () => {
    if (previewInvoice?.isLocal) {
      URL.revokeObjectURL(previewInvoice.url);
    }
  }, [previewInvoice]);

  async function handleSave() {
    if (isSaving) return;
    const nextErrors = {};
    if (!form.label.trim()) nextErrors.label = "Intitulé requis.";
    if (form.amount === "" || !Number.isFinite(Number(form.amount))) nextErrors.amount = "Montant requis.";
    else if (Number(form.amount) < 0) nextErrors.amount = "Saisissez un montant positif et choisissez le type d’entrée.";
    if (invoiceFile && invoiceFile.type !== "application/pdf") nextErrors.invoice = "La facture doit être un PDF.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setIsSaving(true);
    try {
      // Reuse a completed upload if the record write failed and the user retries.
      if (invoiceFile && uploaded.current?.file !== invoiceFile) {
        uploaded.current = { file:invoiceFile, data:await uploadBudgetInvoice(invoiceFile, form.id) };
      }
      const invoiceData = invoiceFile ? uploaded.current.data : {};
      const saved = await onSave({
        ...form,
        ...invoiceData,
        label: form.label.trim(),
        amount: Number(form.amount),
        vendor: isPersonalCapital ? "" : form.vendor,
        financed_expense_ids: isPersonalCapital ? form.financed_expense_ids : []
      });
      if (saved) finish();
      else {
        setErrors({ save:true });
        setIsSaving(false);
      }
    } catch {
      setErrors({ invoice:"Échec de l’envoi du PDF. Vérifiez le fichier et réessayez." });
      setIsSaving(false);
    }
  }

  return (
    <TeamDialog label={t("Écriture du budget")} onDismiss={onClose} busy={isSaving} recordId={entry?.id} onSave={handleSave} errors={errors}>
      <div className="budget-modal">
        <div className="budget-modal-head">
          <h2>{t(entry ? "Modifier l'entrée" : "Nouvelle entrée")}</h2>
          <button type="button" onClick={onClose} aria-label={t("Fermer")}>
            <X aria-hidden="true" />
          </button>
        </div>

        <div className="budget-form" inert={isSaving ? "" : undefined}>
          <SegmentedOptions
            label={t("Type")}
            value={form.type}
            onChange={updateType}
            options={[
              { value: "expense", label: "Dépense" },
              { value: "income", label: t("Revenu") }
            ]}
          />

          <div className="budget-form-grid">
            <label className="budget-field">
              <span>{t("Intitulé *")}</span>
              <input aria-invalid={!!errors.label} aria-describedby={errors.label ? "error-label" : undefined} value={form.label} onChange={(event) => update({ label: event.target.value })} placeholder={t("ex: Pack POLYGON Farm")} />
              {errors.label ? <small role="alert" id="error-label">{t(errors.label)}</small> : null}
            </label>
            <label className="budget-field">
              <span>{t("Montant (€) *")}</span>
              <input type="number" aria-invalid={!!errors.amount} aria-describedby={errors.amount ? "error-amount" : undefined} value={form.amount} onChange={(event) => update({ amount: event.target.value })} placeholder={t("0.00")} min="0" step="0.01" />
              {errors.amount ? <small role="alert" id="error-amount">{t(errors.amount)}</small> : null}
            </label>
          </div>

          <SegmentedOptions
            label={t("Catégorie")}
            value={form.category}
            onChange={updateCategory}
            options={Object.entries(categories).map(([value, category]) => ({ value, label: category.label }))}
          />

          <SegmentedOptions
            label={t("Statut")}
            value={form.status}
            onChange={(status) => update({ status })}
            options={statusOptions}
          />

          <div className={`budget-form-grid ${isPersonalCapital ? "budget-form-grid--single" : ""}`}>
            <label className="budget-field">
              <span>{t("Date")}</span>
              <KanbanDatePicker value={form.date || ""} onChange={(date) => update({ date })} />
            </label>
            {!isPersonalCapital ? (
              <label className="budget-field">
                <span>{t("Fournisseur / Source")}</span>
                <input value={form.vendor} onChange={(event) => update({ vendor: event.target.value })} placeholder={t("ex: Unity Asset Store")} />
              </label>
            ) : null}
          </div>

          <div className="budget-field">
            <span>{t("Facture PDF")}</span>
            <InvoiceUploader
              file={invoiceFile}
              form={form}
              error={errors.invoice}
              isRequired={form.type === "expense"}
              onFileChange={handleInvoiceFile}
              onRemove={removeInvoice}
              onPreview={previewCurrentInvoice}
              onOpenBrowser={openInvoiceInBrowser}
            />
          </div>

          {isPersonalCapital ? (
            <div className="budget-field">
              <span>{t("Dépenses financées")}</span>
              {expenseOptions.length ? (
                <div className="budget-linked-expenses">
                  {expenseOptions.map((expense) => (
                    <label className="budget-linked-expense" key={expense.id}>
                      <input
                        type="checkbox"
                        checked={(form.financed_expense_ids || []).includes(expense.id)}
                        onChange={() => toggleFinancedExpense(expense.id)}
                      />
                      <span>
                        <strong>{expense.label || "Dépense sans intitulé"}</strong>
                        <em>{formatCurrency(expense.amount)}{expense.vendor ? ` · ${expense.vendor}` : ""}</em>
                      </span>
                    </label>
                  ))}
                </div>
              ) : (
                <small className="budget-field-hint">{t("Aucune dépense disponible à lier.")}</small>
              )}
            </div>
          ) : null}

          <label className="budget-field">
            <span>{t("Notes")}</span>
            <textarea value={form.notes} onChange={(event) => update({ notes: event.target.value })} placeholder={t("Annotations libres...")} />
          </label>
        </div>

        <div className="budget-modal-actions">
          {errors.save && <p className="write-error" role="alert">{t("Enregistrement refusé. Votre saisie est conservée. Réessayez.")}</p>}
          <button className="admin-button admin-button--primary" type="button" aria-keyshortcuts="Control+S Meta+S" onClick={handleSave} disabled={isSaving}>
            {isSaving ? <Upload aria-hidden="true" /> : <Save aria-hidden="true" />} {t(isSaving ? "Enregistrement..." : (entry ? "Enregistrer" : "Créer"))} <SaveShortcut />
          </button>
          <button className="admin-button" type="button" onClick={onClose} disabled={isSaving}>{t("Annuler")}</button>
        </div>
      </div>

      {previewInvoice ? (
        <InvoicePreviewModal invoice={previewInvoice} onClose={closePreview} onOpenBrowser={openInvoiceInBrowser} />
      ) : null}
      {confirmation}
    </TeamDialog>
  );
}

function BudgetStatCard({ label, value, sub, tone, icon: Icon, onFilter, active }) {
  const { t } = usePreferences();
  return (
    <article className="budget-stat-card">
      <div>
        {onFilter ? <button type="button" className="stat-filter" onClick={onFilter} aria-pressed={active}>
          {t(label)}<span aria-hidden="true"> ↓</span>
        </button> : <span>{t(label)}</span>}
        <Icon className={`budget-stat-icon budget-stat-icon--${tone}`} aria-hidden="true" />
      </div>
      <strong className={`budget-text--${tone}`}>{value}</strong>
      {sub ? <small>{t(sub)}</small> : null}
    </article>
  );
}

function EntryRow({ entry, entries, onEdit, onDelete }) {
  const { t, quantity, lang, formatCurrency } = usePreferences();
  const normalizedEntry = normalizeEntry(entry);
  const expenseLookup = useMemo(() => new Map(entries.map(normalizeEntry).filter((item) => item.type === "expense").map((item) => [item.id, item])), [entries]);
  const category = ALL_CATEGORIES[normalizedEntry.category] || EXPENSE_CATEGORIES.assets_graphics;
  const status = ALL_STATUSES[normalizedEntry.status] || EXPENSE_STATUSES.planned;
  const StatusIcon = status.icon;
  const isMissingInvoice = normalizedEntry.type === "expense" && normalizedEntry.status !== "cancelled" && !normalizedEntry.invoice_path;
  const financedExpenses = normalizedEntry.type === "income" && normalizedEntry.category === "personal_capital"
    ? (normalizedEntry.financed_expense_ids || []).map((id) => expenseLookup.get(id)).filter(Boolean)
    : [];
  const [invoiceError, setInvoiceError] = useState("");

  async function openInvoice(event) {
    event.stopPropagation();
    setInvoiceError("");
    setInvoiceError(await openDocument(() => createBudgetInvoiceSignedUrl(normalizedEntry.invoice_path), t));
  }

  return (
    <article data-record={normalizedEntry.id} className={`budget-row ${isMissingInvoice ? "is-missing-invoice" : ""}`} onClick={event => {
      event.currentTarget.querySelector(".edit-name").focus({preventScroll:true});
      onEdit(normalizedEntry);
    }}>
      <span className="budget-row-dot" style={{ background: category.color }} aria-hidden="true" />
      <span className="budget-row-main">
        <span className="budget-row-title">
          <button type="button" className="edit-name" onClick={event => {event.stopPropagation();onEdit(normalizedEntry);}}>{normalizedEntry.label}</button>
          {normalizedEntry.vendor ? <em>{normalizedEntry.vendor}</em> : null}
        </span>
        <span className="budget-row-meta">
          <span className="entry-category">{t(category.label)}</span>
          {normalizedEntry.date ? <span className="entry-date">{new Date(`${normalizedEntry.date}T00:00:00`).toLocaleDateString(lang)}</span> : null}
          {normalizedEntry.invoice_path ? (
            <button className="budget-invoice-link" aria-label={t("Facture") + " · " + normalizedEntry.label} type="button" onClick={openInvoice}>
              {t("Facture")} <ExternalLink aria-hidden="true" />
            </button>
          ) : isMissingInvoice ? (
            <span className="budget-missing-invoice-label" title={t("Dépenses sans facture")} data-planned={normalizedEntry.status==="planned"}>
                {normalizedEntry.status==="planned" ? <Clock aria-hidden="true"/> : <AlertTriangle aria-hidden="true"/>}
                {t(normalizedEntry.status==="planned" ? "À venir" : "Sans facture")}
              </span>
          ) : null}
          {financedExpenses.length ? (
            <span className="budget-financed-summary">
              {t("Finance")} {financedExpenses.length} {quantity("expense", financedExpenses.length)} · {formatCurrency(financedExpenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0))}
            </span>
          ) : null}
          {invoiceError ? <span role="alert" className="budget-row-error">{invoiceError}</span> : null}
          {normalizedEntry.notes ? <span className="entry-notes">{normalizedEntry.notes}</span> : null}
        </span>
      </span>
      <span className="budget-row-side">
        <span className={`budget-status ${status.className}`}>
          <StatusIcon aria-hidden="true" /> {t(status.label)}
        </span>
        <strong data-cancelled={normalizedEntry.status==="cancelled"} className={normalizedEntry.type === "income" ? "budget-amount--income" : ""}>
          {normalizedEntry.type === "income" ? "+" : "−"}{formatCurrency(normalizedEntry.amount)}
        </strong>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onDelete(normalizedEntry);
          }}
          aria-label={t("Supprimer") + " · " + normalizedEntry.label}
        >
          <Trash2 aria-hidden="true" />
        </button>
      </span>
    </article>
  );
}

function FilterButton({ active, onClick, children }) {
  return (
    <button type="button" className={active ? "is-active" : ""} aria-pressed={active} onClick={onClick}>
      {children}
    </button>
  );
}

function DeleteBudgetEntryDialog({ entry, onCancel, onConfirm, isDeleting, error }) {
  const { t, lang, formatCurrency } = usePreferences();
  const normalizedEntry = normalizeEntry(entry);
  const category = ALL_CATEGORIES[normalizedEntry.category] || EXPENSE_CATEGORIES.assets_graphics;
  const status = ALL_STATUSES[normalizedEntry.status] || EXPENSE_STATUSES.planned;
  const StatusIcon = status.icon;

  return (
    <TeamDialog label={t("Supprimer une entrée")} onDismiss={onCancel} busy={isDeleting}>
      <div className="admin-modal admin-modal--narrow">
        <div className="admin-modal-head">
          <div>
            <h2>{t("Supprimer l'entrée")}</h2>
            <span className="admin-modal-subtitle">{t(normalizedEntry.invoice_path ? "Cette suppression inclut la facture jointe." : "Cette suppression est définitive.")}</span>
          </div>
          <button type="button" onClick={onCancel} disabled={isDeleting} aria-label={t("Fermer")}>
            <X aria-hidden="true" />
          </button>
        </div>
        <div className="admin-delete-body">
          <span className="admin-delete-icon">
            <Trash2 aria-hidden="true" />
          </span>
          <div className="admin-delete-copy">
            <span>{t("Entrée sélectionnée")}</span>
            <strong>{normalizedEntry.label || "Entrée sans intitulé"}</strong>
            <em>{normalizedEntry.type === "income" ? "+" : "-"}{formatCurrency(normalizedEntry.amount)}</em>
          </div>
        </div>
        <div className="admin-delete-meta">
          <span>{t(category.label)}</span>
          <span className={`budget-status ${status.className}`}>
            <StatusIcon aria-hidden="true" /> {t(status.label)}
          </span>
        </div>
        <div className="admin-modal-actions">
          {error && <p role="alert" className="write-error">{t("Suppression non confirmée. Réessayez.")}</p>}
          <button className="admin-button admin-button--danger" type="button" onClick={onConfirm} disabled={isDeleting}>
            <Trash2 aria-hidden="true" /> {t(isDeleting ? "Suppression..." : "Supprimer")}
          </button>
          <button className="admin-button" type="button" onClick={onCancel} disabled={isDeleting}>{t("Annuler")}</button>
        </div>
      </div>
    </TeamDialog>
  );
}

export default function Budget() {
  const { t, quantity, lang, formatCurrency } = usePreferences();
  const {params, option, update, query, setQuery} = useToolView();
  const [entries, storage, sync] = useStoredBudgetEntries();
  const [deleteFailed, setDeleteFailed] = useState(false);
  const [cleanupFailed, setCleanupFailed] = useState(false);
  const [creating, setCreating] = useState(false);
  const [entryToDelete, setEntryToDelete] = useState(null);
  const [isDeletingEntry, setIsDeletingEntry] = useState(false);
  const filterType = option("filter", ["all", "expense", "income", "due", "invoice"]);
  const view = option("view", ["list", "chart"]);
  const setFilterType = filter => update({filter:filter==="all" ? null : filter});
  const filters = useRef(null);
  function openEntries(filter) {
    update({filter}, "");
    requestAnimationFrame(() => {
      filters.current?.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
      filters.current?.scrollIntoView({block:"start",behavior:"instant"});
    });
  }
  function closeEditor() {
    setCreating(false);
    if (params.has("item")) update({item:null});
  }

  const normalizedEntries = useMemo(() => entries.map(normalizeEntry), [entries]);
  const editingEntry = normalizedEntries.find(entry => String(entry.id) === params.get("item"));
  const totalExpenses = normalizedEntries.filter((entry) => entry.type === "expense" && entry.status !== "cancelled").reduce((sum, entry) => sum + Number(entry.amount || 0), 0);
  const totalIncome = normalizedEntries.filter((entry) => entry.type === "income").reduce((sum, entry) => sum + Number(entry.amount || 0), 0);
  const paidExpenses = normalizedEntries.filter((entry) => entry.type === "expense" && entry.status === "paid").reduce((sum, entry) => sum + Number(entry.amount || 0), 0);
  const planned = normalizedEntries.filter((entry) => entry.type === "expense" && entry.status === "planned").reduce((sum, entry) => sum + Number(entry.amount || 0), 0);
  const missingInvoices = normalizedEntries.filter((entry) => entry.type === "expense" && entry.status !== "cancelled" && !entry.invoice_path).length;
  const personalCapitalDue = normalizedEntries
    .filter((entry) => entry.type === "income" && entry.category === "personal_capital" && entry.status === "reimbursement_pending")
    .reduce((sum, entry) => sum + Number(entry.amount || 0), 0);
  const balance = totalIncome - totalExpenses;

  const filteredEntries = normalizedEntries.filter((entry) => {
    const category = ALL_CATEGORIES[entry.category]?.label;
    if (query.trim() && ![entry.label, entry.vendor, entry.notes, category, t(category)].join(" ").toLowerCase().includes(query.trim().toLowerCase())) return false;
    if (filterType === "due") return entry.type === "expense" && entry.status === "planned";
    if (filterType === "invoice") return entry.type === "expense" && entry.status !== "cancelled" && !entry.invoice_path;
    if (filterType !== "all" && entry.type !== filterType) return false;
    return true;
  });

  const plot = budgetBreakdown(filteredEntries, filterType);
  const showingSubset = filterType !== "all" || Boolean(query.trim());
  const ready = sync.status !== "loading" && (sync.status !== "error" || normalizedEntries.length > 0);

  async function releaseInvoice(entry) {
    const path = entry?.invoice_path;
    if (!path || entries.some(row => row.id !== entry.id && row.invoice_path === path)) return;
    try {
      if (!(await deleteBudgetInvoice(path)).ok) setCleanupFailed(true);
    } catch { setCleanupFailed(true); }
  }

  async function saveEntry(form) {
    const record = entries.find(item => item.id === form.id);
    if (!await storage.put({ ...record, ...form })) return false;
    if (editingEntry?.invoice_path !== form.invoice_path) await releaseInvoice(editingEntry);
    return true;
  }

  async function confirmDeleteEntry() {
    if (!entryToDelete || isDeletingEntry) return;
    setIsDeletingEntry(true);
    setDeleteFailed(false);
    if (await storage.remove(entryToDelete.id)) {
      await releaseInvoice(entryToDelete);
      setEntryToDelete(null);
    } else setDeleteFailed(true);
    setIsDeletingEntry(false);
  }

  return (
    <main className="admin-shell budget-shell">
      <div className="admin-container">
        <header className="admin-page-head">
          <Link to="/equipe" className="admin-back-link" aria-label={t("Retour")}>
            <ChevronLeft aria-hidden="true" />
          </Link>
          <span className="admin-page-icon admin-tool-icon--green"><Wallet aria-hidden="true" /></span>
          <div>
            <h1>{t("Budget et dépenses")}</h1>
            <p role={sync.status === "error" ? "alert" : "status"}>{normalizedEntries.length} {quantity("entry", normalizedEntries.length)} · {t(sync.label)}</p>
          </div>
          <div className="admin-head-actions">
            <button className={`budget-view-button ${view === "chart" ? "is-active" : ""}`} type="button" onClick={() => update({view:view==="chart" ? null : "chart"})} aria-pressed={view==="chart"}>
              <BarChart3 aria-hidden="true" /> {t("Graphique")}
            </button>
            <button className="admin-button admin-button--primary" type="button" disabled={sync.status !== "synced"} onClick={() => setCreating(true)}>
              <Plus aria-hidden="true" /> {t("Nouvelle entrée")}
            </button>
          </div>
        </header>

        {cleanupFailed && <p className="write-error" role="alert">{t("Mise à jour enregistrée. La suppression de l’ancien PDF reste à vérifier.")}</p>}
        {params.has("item") && !editingEntry && sync.status==="synced" &&
          <p role="alert">{t("Fiche introuvable")} <button className="clean" onClick={closeEditor}>{t("Fermer")}</button></p>}
        {sync.status==="loading" && <div className="budget-pending" aria-hidden="true" />}
        {ready && <section className="budget-stats-grid" aria-label={t("Budget du projet")}>
          <BudgetStatCard label={t("Total dépenses")} value={formatCurrency(totalExpenses)} sub={`${t("dont")} ${formatCurrency(paidExpenses)} ${t("payés")}`} tone="red" icon={TrendingDown} />
          <BudgetStatCard label={t("Total recettes")} value={formatCurrency(totalIncome)} tone="green" icon={TrendingUp} />
          <BudgetStatCard label={t("Solde prévisionnel")} value={formatCurrency(balance)} tone={balance >= 0 ? "green" : "red"} icon={Wallet} />
          <BudgetStatCard onFilter={() => openEntries("due")} active={filterType==="due"} label={t("À payer")} value={formatCurrency(planned)} sub={`${normalizedEntries.filter((entry) => entry.status === "planned").length} ${quantity("entry", normalizedEntries.filter(entry => entry.status === "planned").length)}`} tone="amber" icon={Clock} />
          <BudgetStatCard onFilter={() => openEntries("invoice")} active={filterType==="invoice"} label={t("Dépenses sans facture")} value={missingInvoices} sub={missingInvoices ? "Entrées à compléter" : "Suivi complet"} tone={missingInvoices ? "red" : "green"} icon={AlertTriangle} />
          <BudgetStatCard label={t("Capital à rembourser")} value={formatCurrency(personalCapitalDue)} sub="Capital personnel non remboursé" tone="amber" icon={RotateCcw} />
        </section>}

        <section ref={filters} className="budget-filter-row">
          <ToolSearch label="Rechercher une écriture" placeholder="Libellé, fournisseur…" value={query} onChange={setQuery} />
          <FilterButton active={filterType === "all"} onClick={() => setFilterType("all")}>{t("Tout")}</FilterButton>
          <FilterButton active={filterType === "expense"} onClick={() => setFilterType("expense")}>{t("Dépenses")}</FilterButton>
          <FilterButton active={filterType === "income"} onClick={() => setFilterType("income")}>{t("Recettes")}</FilterButton>
          <FilterButton active={filterType === "due"} onClick={() => setFilterType("due")}>{t("À payer")}</FilterButton>
          <FilterButton active={filterType === "invoice"} onClick={() => setFilterType("invoice")}>{t("Sans facture")}</FilterButton>
          <span role="status">{filteredEntries.length} {quantity("result", filteredEntries.length)}</span>
        </section>

        {ready && (showingSubset || view === "chart") && <section className="ledger-totals" aria-live="polite">
          <h2>{t(plot.income ? "Recettes affichées" : "Dépenses affichées")}
            {filterType === "invoice" && filteredEntries.length>0 && <small>
              {t("Payé")} {filteredEntries.filter(row => row.status==="paid").length} · {t("Planifié")} {filteredEntries.filter(row => row.status==="planned").length}
            </small>}
            {!plot.income && filteredEntries.some(row => row.status==="cancelled") && <small>{t("Hors annulations")}</small>}
          </h2>
          <strong>{formatCurrency(plot.total)}</strong>
        </section>}

        {ready && view === "chart" && plot.byCategory.length > 0 && (
          <section className="budget-chart-card" aria-label={t("Répartition par catégorie")}>
            <div className="budget-chart-list">
              {plot.byCategory.map(({category:key, amount, share}) => {
                const category = ALL_CATEGORIES[key];
                return <div className="budget-chart-row" key={key}>
                  <span>{t(category.label)}</span>
                  <div className="budget-chart-track" aria-hidden="true">
                    <span style={{width:100*share+"%", background:category.color}} />
                  </div>
                  <em>{plot.total ? share.toLocaleString(lang,{style:"percent",maximumFractionDigits:1}) : "—"}</em>
                  <strong>{formatCurrency(amount)}</strong>
                </div>;
              })}
            </div>
          </section>
        )}

        {filteredEntries.length ? (
          <section className="budget-list">
            {filteredEntries.map((entry) => (
              <EntryRow key={entry.id} entry={entry} entries={normalizedEntries} onEdit={() => update({item:entry.id})} onDelete={item => {setDeleteFailed(false);setEntryToDelete(item);}} />
            ))}
          </section>
        ) : (
          <div className="admin-empty-state">
            <Receipt aria-hidden="true" />
            <p>{t(sync.status==="error" || sync.status==="loading" ? sync.label : "Aucune entrée trouvée")}</p>
            {(query || filterType!=="all") && <button className="clean" type="button" onClick={() => update({filter:null},"")}>{t("Effacer les filtres")}</button>}
          </div>
        )}
      </div>

      {creating || editingEntry ? (
        <DraftProvider>
          <EntryForm key={editingEntry?.id || "create"} entry={editingEntry} entries={normalizedEntries} onClose={closeEditor} onSave={saveEntry} />
        </DraftProvider>
      ) : null}
      {entryToDelete ? (
        <DeleteBudgetEntryDialog entry={entryToDelete} onCancel={() => setEntryToDelete(null)} onConfirm={confirmDeleteEntry} isDeleting={isDeletingEntry} error={deleteFailed} />
      ) : null}
    </main>
  );
}
