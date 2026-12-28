import { usePreferences } from "../../components/grappe/Preferences";
import { Choice } from "../../components/ui/CustomSelect";
import TeamDialog, { useDraft } from "../../components/layout/TeamDialog";
import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useToolView } from "../../components/layout/useToolView";
import ToolSearch from "../../components/layout/ToolSearch";
import {
  ChevronLeft,
  Copy,
  ExternalLink,
  ImageIcon,
  Package,
  Plus,
  Save,
  SlidersHorizontal,
  Trash2,
  X
} from "lucide-react";
import {
  ASSET_CATEGORIES,
  MILESTONE_CONFIG,
  STATUS_CONFIG
} from "../../admin/adminConfig";
import { uploadAdminSprite } from "../../admin/adminCloudStorage";
import { createAdminId } from "../../admin/adminStorage";
import { useDeleteStoredAsset, useStoredAssets } from "../../admin/useStoredAdminData";

const CATEGORIES_ALL = ["Toutes", ...ASSET_CATEGORIES];
const STATUSES_ALL = ["Tous", "missing", "found_pack", "temporary", "done"];
const ASSET_SORTER = new Intl.Collator("fr", { numeric: true, sensitivity: "base" });

function normalizeSearch(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function sortAssets(left, right) {
  return (
    ASSET_SORTER.compare(left.category ?? "", right.category ?? "") ||
    ASSET_SORTER.compare(left.subcategory ?? "", right.subcategory ?? "") ||
    ASSET_SORTER.compare(left.name_en ?? "", right.name_en ?? "")
  );
}

function SpriteUploader({ value, assetId, onChange, isLoading, setIsLoading }) {
  const { t } = usePreferences();
  const inputRef = useRef(null);
  const [compressionInfo, setCompressionInfo] = useState(null);
  const [uploadError, setUploadError] = useState("");

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setCompressionInfo(null);
    setUploadError("");

    try {
      const upload = await uploadAdminSprite(file, assetId);
      onChange(upload);
      if (upload.sizeBefore && upload.sizeAfter) {
        const saved = Math.max(0, Math.round((1 - upload.sizeAfter / upload.sizeBefore) * 100));
        setCompressionInfo(`${Math.round(upload.sizeAfter / 1024)} Ko · -${saved}%`);
      }
    } catch (error) {
      console.error("Unable to process sprite", error);
      setUploadError(error.message || "Upload impossible.");
    } finally {
      setIsLoading(false);
      event.target.value = "";
    }
  }

  return (
    <div className="admin-sprite-uploader" inert={isLoading ? "" : undefined} aria-busy={isLoading}>
      <button aria-label={t("Charger le sprite")} className="admin-sprite-button" type="button" onClick={() => inputRef.current?.click()}>
        {isLoading ? (
          <span className="admin-sprite-loader" aria-hidden="true" />
        ) : value ? (
          <img src={value} alt={t("Sprite importé")} />
        ) : (
          <ImageIcon aria-hidden="true" />
        )}
      </button>
      <div className="admin-sprite-copy">
        <button type="button" onClick={() => inputRef.current?.click()}>
          {t(value ? "Changer l'image" : "Charger une image")}
        </button>
        {value ? (
          <button className="admin-sprite-remove" type="button" onClick={() => onChange(null)}>
            {t("Supprimer")}
          </button>
        ) : null}
        <p role={uploadError ? "alert" : "status"}>{uploadError || compressionInfo || t("PNG, JPG, WebP · compressé avant sauvegarde")}</p>
      </div>
      <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleFileChange} />
    </div>
  );
}

function AssetForm({ asset, onClose:leave, onSave }) {
  const { t } = usePreferences();
  const [form, setForm] = useState(
    asset
      ? { ...asset }
      : {
          id: createAdminId("asset"),
          name_en: "",
          name_fr: "",
          category: "Basics",
          subcategory: "",
          status: "missing",
          milestone: "vertical_slice",
          pack_url: "",
          pack_name: "",
          notes: "",
          icon_name: "",
          icon_path: ""
        }
  );
  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  const {onClose, confirmation} = useDraft(form, leave, uploading);

  function updateField(key, value) {
    setErrors(current => ({ ...current, [key]: undefined, ...(key === "status" ? { pack_url: undefined } : {}) }));
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateFields(fields) {
    setForm((current) => ({ ...current, ...fields }));
  }

  function handleSave() {
    const nextErrors = {};
    if (!form.name_en.trim()) nextErrors.name_en = "Nom requis.";
    if (!form.milestone) nextErrors.milestone = "Jalon requis.";
    if (form.status === "found_pack" && !form.pack_url?.trim()) nextErrors.pack_url = "Lien requis pour un pack trouvé.";
    if (form.pack_url !== asset?.pack_url && form.pack_url?.trim() && !/^https?:\/\/[^\s]+$/i.test(form.pack_url.trim())) nextErrors.pack_url = "Utilisez une adresse commençant par https:// ou http://.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    onSave(form);
  }

  return (
    <TeamDialog label={t("Fiche de l’asset")} onDismiss={onClose} onSave={handleSave} errors={errors} busy={uploading}>
      <div className="admin-modal">
        <div className="admin-modal-head">
          <h2>{t(asset ? "Modifier l'asset" : "Nouvel asset")}</h2>
          <button type="button" onClick={onClose} aria-label={t("Fermer")}>
            <X aria-hidden="true" />
          </button>
        </div>

        <div className="admin-form-grid">
          <label>
            <span>{t("Nom anglais *")}</span>
            <input aria-invalid={!!errors.name_en} aria-describedby={errors.name_en ? "error-name" : undefined} value={form.name_en} onChange={(event) => updateField("name_en", event.target.value)} placeholder={t("ex: Basket Press")} />
            {errors.name_en ? <small role="alert" id="error-name">{t(errors.name_en)}</small> : null}
          </label>
          <label>
            <span>{t("Nom français")}</span>
            <input value={form.name_fr} onChange={(event) => updateField("name_fr", event.target.value)} placeholder={t("ex: Pressoir à panier")} />
          </label>
          <label>
            <span>{t("Catégorie")}</span>
            <Choice value={form.category} onChange={(event) => updateField("category", event.target.value)}>
              {ASSET_CATEGORIES.map((category) => <option key={category}>{category}</option>)}
            </Choice>
          </label>
          <label>
            <span>{t("Sous-catégorie")}</span>
            <input value={form.subcategory} onChange={(event) => updateField("subcategory", event.target.value)} placeholder={t("ex: Pressing")} />
          </label>
          <label>
            <span>{t("Statut")}</span>
            <Choice value={form.status} onChange={(event) => updateField("status", event.target.value)}>
              {Object.entries(STATUS_CONFIG).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}
            </Choice>
          </label>
          <label>
            <span>{t("Jalon *")}</span>
            <Choice aria-invalid={!!errors.milestone} value={form.milestone} onChange={(event) => updateField("milestone", event.target.value)}>
              {Object.entries(MILESTONE_CONFIG).map(([key, value]) => <option key={key} value={key}>{value.fullLabel}</option>)}
            </Choice>
            {errors.milestone ? <small role="alert">{t(errors.milestone)}</small> : null}
          </label>
          <label className="admin-form-wide">
            <span>{t("Image / Sprite")}</span>
            <SpriteUploader isLoading={uploading} setIsLoading={setUploading}
              value={form.icon_name}
              assetId={form.id}
              onChange={(upload) => {
                if (!upload) {
                  updateFields({ icon_name: "", icon_path: "" });
                  return;
                }

                updateFields({ icon_name: upload.url, icon_path: upload.path ?? "" });
              }}
            />
          </label>
          <label>
            <span>{t("Nom du pack")}</span>
            <input value={form.pack_name} onChange={(event) => updateField("pack_name", event.target.value)} placeholder={t("ex: Synty POLYGON Farm")} />
          </label>
          <label>
            <span>{t("Lien pack")}</span>
            <input aria-invalid={!!errors.pack_url} aria-describedby={errors.pack_url ? "error-pack" : undefined} value={form.pack_url} onChange={(event) => updateField("pack_url", event.target.value)} placeholder={t("https://...")} />
            {errors.pack_url ? <small role="alert" id="error-pack">{t(errors.pack_url)}</small> : null}
          </label>
          <label className="admin-form-wide">
            <span>{t("Notes")}</span>
            <textarea value={form.notes} onChange={(event) => updateField("notes", event.target.value)} placeholder={t("Annotations libres...")} />
          </label>
        </div>

        <div className="admin-modal-actions">
          <button className="admin-button admin-button--primary" type="button" aria-keyshortcuts="Control+S Meta+S" onClick={handleSave} disabled={uploading}>
            <Save aria-hidden="true" /> {t(asset ? "Enregistrer" : "Créer")}
          </button>
          <button className="admin-button" type="button" onClick={onClose}>{t("Annuler")}</button>
        </div>
      </div>
      {confirmation}
    </TeamDialog>
  );
}

function AssetRow({ asset, order, onEdit, onDuplicate, onDelete }) {
  const { t } = usePreferences();
  const status = STATUS_CONFIG[asset.status] ?? STATUS_CONFIG.missing;
  const StatusIcon = status.icon;
  const milestone = asset.milestone ? MILESTONE_CONFIG[asset.milestone] : null;

  return (
    <article className="admin-row" onClick={event => {
      event.currentTarget.querySelector(".edit-name").focus({preventScroll:true});
      onEdit();
    }}>
      <span className="admin-row-thumb">
        {asset.icon_name ? <img src={asset.icon_name} alt={t("")} /> : <ImageIcon aria-hidden="true" />}
      </span>
      <span className="admin-row-main">
        <span className="admin-row-title-line">
          <button className="edit-name" type="button" onClick={event => {event.stopPropagation(); onEdit();}}>{asset[order] || asset.name_en}</button>
          {asset.name_fr ? <em>({order === "name_fr" ? asset.name_en : asset.name_fr})</em> : null}
        </span>
        <span className="admin-row-subline">
          <span>{asset.subcategory || t(asset.category)}</span>
          {milestone ? <span className={`admin-badge admin-badge--compact ${milestone.className}`}>{t(milestone.fullLabel)}</span> : null}
          {/^https?:\/\//i.test(asset.pack_url || "") ? (
            <a className="admin-pack-link" href={asset.pack_url} target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()}>
              {asset.pack_name || "Pack"} <ExternalLink aria-hidden="true" />
            </a>
          ) : null}
          {asset.notes ? <span className="admin-row-note">{asset.notes}</span> : null}
        </span>
      </span>
      <span className="admin-row-actions">
        <span className={`admin-badge ${status.className}`}>
          <StatusIcon aria-hidden="true" /> {t(status.label)}
        </span>
        <button className="admin-row-tool" type="button" onClick={(event) => { event.stopPropagation(); onDuplicate(asset); }} aria-label={t("Dupliquer")}>
          <Copy aria-hidden="true" />
        </button>
        <button className="admin-row-tool admin-row-tool--danger" type="button" onClick={(event) => { event.stopPropagation(); onDelete(asset.id); }} aria-label={t("Supprimer")}>
          <Trash2 aria-hidden="true" />
        </button>
      </span>
    </article>
  );
}

function DeleteAssetDialog({ asset, onCancel, onConfirm, isDeleting }) {
  const { t } = usePreferences();
  const status = STATUS_CONFIG[asset.status] ?? STATUS_CONFIG.missing;
  const StatusIcon = status.icon;

  return (
    <TeamDialog label={t("Supprimer un asset")} onDismiss={onCancel} busy={isDeleting}>
      <div className="admin-modal admin-modal--narrow">
        <div className="admin-modal-head">
          <div>
            <h2>{t("Supprimer l'asset")}</h2>
            <span className="admin-modal-subtitle">{t("Cette action retire l'asset du cloud.")}</span>
          </div>
          <button type="button" onClick={onCancel} aria-label={t("Fermer")}>
            <X aria-hidden="true" />
          </button>
        </div>
        <div className="admin-delete-body">
          <span className="admin-delete-icon">
            <Trash2 aria-hidden="true" />
          </span>
          <div className="admin-delete-copy">
            <span>{t("Asset sélectionné")}</span>
            <strong>{asset.name_en}</strong>
            {asset.name_fr ? <em>{asset.name_fr}</em> : null}
          </div>
        </div>
        <div className="admin-delete-meta">
          <span>{asset.subcategory || t(asset.category)}</span>
          <span className={`admin-badge admin-badge--compact ${status.className}`}>
            <StatusIcon aria-hidden="true" /> {t(status.label)}
          </span>
        </div>
        <div className="admin-modal-actions">
          <button className="admin-button admin-button--danger" type="button" onClick={onConfirm} disabled={isDeleting}>
            <Trash2 aria-hidden="true" /> {t(isDeleting ? "Suppression..." : "Supprimer")}
          </button>
          <button className="admin-button" type="button" onClick={onCancel} disabled={isDeleting}>{t("Annuler")}</button>
        </div>
      </div>
    </TeamDialog>
  );
}

export default function AssetManager() {
  const { t } = usePreferences();
  const {params, option, update, query:search, setQuery:setSearch} = useToolView();
  const [assets, setAssets, sync] = useStoredAssets();
  const deleteStoredAsset = useDeleteStoredAsset();
  const order = option("sort", ["name_fr", "name_en"]);
  const missing = option("missing", ["", "icon_name", "pack_url", "name_fr"]);
  const filterCat = option("category", CATEGORIES_ALL);
  const filterStatus = option("status", STATUSES_ALL);
  const filterMilestone = option("phase", ["all", ...Object.keys(MILESTONE_CONFIG)]);
  const [expanded, setExpanded] = useState(false);
  const detailsCount = [filterCat!=="Toutes", filterMilestone!=="all", !!missing, order!=="name_fr"].filter(Boolean).length;
  const filteredView = detailsCount || filterStatus !== "Tous" || search;
  const editingAsset = assets.find(asset => String(asset.id) === params.get("item"));
  const [deletingAsset, setDeletingAsset] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [creating, setCreating] = useState(false);
  function closeEditor() {
    setCreating(false);
    if (params.has("item")) update({item:null});
  }
  function reset() {
    update({phase:null, category:null, status:null, missing:null, sort:null}, "");
  }

  const scope = useMemo(() => assets.filter((asset) => {
    const query = normalizeSearch(search.trim());
    const searchable = normalizeSearch([
      asset.name_en,
      asset.name_fr,
      asset.category,
      asset.subcategory, asset.pack_name, asset.notes
    ].filter(Boolean).join(" "));
    const matchSearch = !query || searchable.includes(query);
    const matchCat = filterCat === "Toutes" || asset.category === filterCat;
    const matchMilestone = filterMilestone === "all" || asset.milestone === filterMilestone;
    const incomplete = !missing || !String(asset[missing] || "").trim();
    return matchSearch && matchCat && matchMilestone && incomplete;
  }).sort((a,b) => String(a[order] || a.name_en).localeCompare(String(b[order] || b.name_en), order === "name_fr" ? "fr" : "en") || sortAssets(a,b)), [assets, filterCat, filterMilestone, search, order, missing]);
  const filtered = filterStatus === "Tous" ? scope : scope.filter(asset => asset.status === filterStatus);

  const grouped = filtered.reduce((acc, asset) => {
    const key = asset.subcategory || asset.category;
    if (!acc[key]) acc[key] = [];
    acc[key].push(asset);
    return acc;
  }, Object.create(null));
  const done = scope.filter((asset) => asset.status === "done").length;
  const progress = scope.length ? Math.round((done / scope.length) * 100) : 0;

  function saveAsset(form) {
    if (editingAsset) {
      setAssets((current) => current.map((asset) => asset.id === editingAsset.id ? { ...asset, ...form } : asset));
    } else {
      setAssets((current) => [{ ...form, id: form.id ?? createAdminId("asset") }, ...current]);
    }
    closeEditor();
  }

  function duplicateAsset(asset) {
    const nextAsset = {
      ...asset,
      id: createAdminId("asset"),
      name_en: `${asset.name_en || "Asset"} copy`,
      name_fr: asset.name_fr ? `${asset.name_fr} copie` : "",
      icon_path: asset.icon_path ?? ""
    };

    setAssets((current) => [nextAsset, ...current]);
  }

  async function confirmDeleteAsset() {
    if (!deletingAsset) return;

    setIsDeleting(true);
    const result = await deleteStoredAsset(deletingAsset.id);

    if (result.ok) {
      setAssets((current) => current.filter((asset) => asset.id !== deletingAsset.id));
      setDeletingAsset(null);
    }

    setIsDeleting(false);
  }

  return (
    <main className="admin-shell">
      <div className="admin-container">
        <header className="admin-page-head">
          <Link to="/equipe" className="admin-back-link" aria-label={t("Retour")}>
            <ChevronLeft aria-hidden="true" />
          </Link>
          <span className="admin-page-icon admin-tool-icon--blue"><Package aria-hidden="true" /></span>
          <div>
            <h1>{t("Inventaire des assets")}</h1>
            <p role="status">{filtered.length} {t("sur")} {assets.length} {t("assets ·")} {t(sync.label)}</p>
          </div>
          <button className="admin-button admin-button--primary admin-head-action" type="button" disabled={sync.status !== "synced"} onClick={() => setCreating(true)}>
            <Plus aria-hidden="true" /> {t("Nouvel asset")}
          </button>
        </header>

        {params.has("item") && !editingAsset && sync.status==="synced" &&
          <p role="alert">{t("Fiche introuvable")} <button className="clean" onClick={closeEditor}>{t("Fermer")}</button></p>}
        <section className="admin-progress-card">
          <div className="admin-progress-head">
            <span>{t("Progression")}</span>
            <strong>{done}/{scope.length} {t("terminés ·")} {progress} %</strong>
          </div>
          <div className="admin-progress-track">
            <span style={{width:progress+"%"}} />
          </div>
          <div className="state-filters" role="group" aria-label={t("État")}>
            {STATUSES_ALL.map(key => {
              const active = filterStatus === key;
              const all = key === "Tous";
              const count = all ? scope.length : scope.filter(item => item.status===key).length;
              return <button key={key} type="button" aria-pressed={active}
                onClick={() => update({status:active || all ? null : key})}>
                {!all && <i aria-hidden="true" className={key}/>}
                {t(all ? "Tout" : STATUS_CONFIG[key].label)} <strong>{count}</strong>
              </button>;
            })}
          </div>
        </section>

        <section className="admin-filter-row">
          <ToolSearch label="Rechercher dans les assets" placeholder="Nom, pack, note…" value={search} onChange={setSearch} />
          <button type="button" className="toggle-filters" aria-controls="asset-details" aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}>
            <SlidersHorizontal aria-hidden="true" />{t("Filtres")}{detailsCount ? " · " + detailsCount : ""}
          </button>
          <div id="asset-details" className="asset-details" data-open={expanded}>
            <Choice aria-label={t("Catégorie")} value={filterCat} onChange={(event) => update({category:event.target.value==="Toutes" ? null : event.target.value})}>
              {CATEGORIES_ALL.map((category) => <option key={category} value={category}>{category === "Toutes" ? "Toutes catégories" : category}</option>)}
            </Choice>
            <Choice aria-label={t("Jalon")} value={filterMilestone} onChange={(event) => update({phase:event.target.value==="all" ? null : event.target.value})}>
              <option value="all">Tous jalons</option>
              {Object.entries(MILESTONE_CONFIG).map(([key, milestone]) => <option key={key} value={key}>{t(milestone.fullLabel)}</option>)}
            </Choice>
            <Choice aria-label={t("Informations à compléter")} value={missing} onChange={e => update({missing:e.target.value})}>
              <option value="">Toutes les fiches</option><option value="icon_name">Sans sprite</option>
              <option value="pack_url">Sans lien de pack</option><option value="name_fr">Sans nom français</option>
            </Choice>
            <Choice aria-label={t("Langue du tri")} value={order} onChange={e => update({sort:e.target.value==="name_fr" ? null : e.target.value})}>
              <option value="name_fr">Tri français</option><option value="name_en">Tri anglais</option>
            </Choice>
          </div>
          {filteredView ? <div className="reset-filters">
            {!expanded && filterMilestone!=="all" && <span>{t(MILESTONE_CONFIG[filterMilestone].fullLabel)}</span>}
            <button type="button" className="clean" onClick={reset}>{t("Effacer les filtres")}</button>
          </div> : null}
        </section>

        <section className="admin-list-stack">
          {Object.keys(grouped).length ? Object.entries(grouped).map(([group, items]) => (
            <div key={group}>
              <h2 className="admin-group-title">{t(group)} <span>({items.length})</span></h2>
              <div className="admin-list-stack">
                {items.map((asset) => (
                  <AssetRow
                    order={order}
                    key={asset.id}
                    asset={asset}
                    onEdit={() => update({item:asset.id})}
                    onDuplicate={duplicateAsset}
                    onDelete={() => setDeletingAsset(asset)}
                  />
                ))}
              </div>
            </div>
          )) : (
            <div className="admin-empty-state">
              <Package aria-hidden="true" />
              <p>{t(sync.status === "error" ? "Inventaire indisponible" : sync.status === "synced" ? "Aucun asset trouvé" : sync.label)}</p>
            </div>
          )}
        </section>
      </div>

      {creating || editingAsset ? (
        <AssetForm key={editingAsset?.id || "create"} asset={editingAsset} onClose={closeEditor} onSave={saveAsset} />
      ) : null}
      {deletingAsset ? (
        <DeleteAssetDialog
          asset={deletingAsset}
          onCancel={() => setDeletingAsset(null)}
          onConfirm={confirmDeleteAsset}
          isDeleting={isDeleting}
        />
      ) : null}
    </main>
  );
}
