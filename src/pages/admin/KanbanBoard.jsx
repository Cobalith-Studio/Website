import { usePreferences } from "../../components/grappe/Preferences";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { AlertTriangle, ChevronLeft, Layout, ListFilter, Plus, Settings, Trash2, X } from "lucide-react";
import { useDeleteStoredKanbanCard, useStoredKanbanCards, useStoredKanbanSettings } from "../../admin/useStoredAdminData";
import CardForm from "../../components/kanban/CardForm";
import KanbanCard from "../../components/kanban/KanbanCard";
import {
  KANBAN_COLUMNS,
  KANBAN_SORT_OPTIONS,
  sortKanbanCards
} from "../../components/kanban/kanbanConfig";
import KanbanSelect from "../../components/kanban/KanbanSelect";
import KanbanSettings from "../../components/kanban/KanbanSettings";

function KanbanColumn({ column, cards, priorities, tags, onAddCard, onEdit, onDelete, onQuickUpdate, onDropCard, draggingCardId, setDraggingCardId, quickEditCardId, onQuickEditOpenChange }) {
  const { t } = usePreferences();
  const hasQuickEditOpen = cards.some((card) => card.id === quickEditCardId);

  return (
    <section
      className={`kanban-column ${draggingCardId ? "is-drop-ready" : ""} ${hasQuickEditOpen ? "has-quick-edit-open" : ""}`}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        const cardId = event.dataTransfer.getData("text/plain") || draggingCardId;
        onDropCard(cardId, column.id);
      }}
    >
      <header className="kanban-column-head">
        <span className={column.className} aria-hidden="true" />
        <h2>{t(column.label)}</h2>
        <em>{cards.length}</em>
      </header>

      <div className="kanban-column-body">
        {cards.map((card) => (
          <KanbanCard
            key={card.id}
            card={card}
            priorities={priorities}
            tags={tags}
            onEdit={onEdit}
            onDelete={onDelete}
            onQuickUpdate={onQuickUpdate}
            onDragStart={(event, cardId) => {
              event.dataTransfer.effectAllowed = "move";
              event.dataTransfer.setData("text/plain", cardId);
              setDraggingCardId(cardId);
            }}
            onDragEnd={() => setDraggingCardId(null)}
            onQuickEditOpenChange={onQuickEditOpenChange}
          />
        ))}

        <button type="button" className="kanban-add-card" onClick={() => onAddCard(column.id)}>
          <Plus aria-hidden="true" /> {t("Ajouter")}
        </button>
      </div>
    </section>
  );
}

function DeleteCardDialog({ card, onCancel, onConfirm, isDeleting }) {
  const { t } = usePreferences();
  return (
    <div className="admin-modal-backdrop">
      <div className="admin-modal admin-modal--narrow">
        <div className="admin-modal-head">
          <div>
            <h2>{t("Supprimer la carte")}</h2>
            <span className="admin-modal-subtitle">{t("Cette action retire la carte du cloud.")}</span>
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
            <span>{t("Carte sélectionnée")}</span>
            <strong>{card.title}</strong>
            {card.description ? <em>{card.description}</em> : null}
          </div>
        </div>
        <div className="admin-modal-actions">
          <button className="admin-button admin-button--danger" type="button" onClick={onConfirm} disabled={isDeleting}>
            <Trash2 aria-hidden="true" /> {t(isDeleting ? "Suppression..." : "Supprimer")}
          </button>
          <button className="admin-button" type="button" onClick={onCancel} disabled={isDeleting}>{t("Annuler")}</button>
        </div>
      </div>
    </div>
  );
}

export default function KanbanBoard() {
  const { t, quantity } = usePreferences();
  const [cards, setCards, cardSync] = useStoredKanbanCards();
  const [settings, setSettings, settingsSync] = useStoredKanbanSettings();
  const deleteStoredKanbanCard = useDeleteStoredKanbanCard();
  const [showForm, setShowForm] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [deletingCard, setDeletingCard] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [defaultColumn, setDefaultColumn] = useState("todo");
  const [showSettings, setShowSettings] = useState(false);
  const [sortBy, setSortBy] = useState("start_date");
  const [sortDirection, setSortDirection] = useState("desc");
  const priorities = settings.priorities;
  const tags = settings.tags;
  const [draggingCardId, setDraggingCardId] = useState(null);
  const [quickEditCardId, setQuickEditCardId] = useState(null);

  const byColumn = useMemo(() => KANBAN_COLUMNS.reduce((acc, column) => {
    const columnCards = cards.filter((card) => card.column === column.id);
    acc[column.id] = sortKanbanCards(columnCards, sortBy, priorities, tags, sortDirection);
    return acc;
  }, {}), [cards, priorities, tags, sortBy, sortDirection]);

  const overdueCount = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return cards.filter((card) => (
      card.due_date
      && card.column !== "done"
      && new Date(`${card.due_date}T00:00:00`) < today
    )).length;
  }, [cards]);

  function openAdd(column) {
    setEditingCard(null);
    setDefaultColumn(column);
    setShowForm(true);
  }

  function openEdit(card) {
    setEditingCard(card);
    setShowForm(true);
  }

  function saveCard(form) {
    if (editingCard) {
      setCards((current) => current.map((card) => card.id === editingCard.id ? { ...card, ...form } : card));
    } else {
      setCards((current) => [{ ...form, order: form.order || Date.now() }, ...current]);
    }
    setShowForm(false);
    setEditingCard(null);
  }

  async function confirmDeleteCard() {
    if (!deletingCard) return;
    setIsDeleting(true);
    const result = await deleteStoredKanbanCard(deletingCard.id);
    if (result.ok) {
      setCards((current) => current.filter((card) => card.id !== deletingCard.id));
      setDeletingCard(null);
    }
    setIsDeleting(false);
  }

  function quickUpdate(id, patch) {
    setCards((current) => current.map((card) => card.id === id ? { ...card, ...patch } : card));
  }

  function handleQuickEditOpenChange(cardId, open) {
    setQuickEditCardId((current) => {
      if (open) return cardId;
      return current === cardId ? null : current;
    });
  }

  function dropCard(cardId, columnId) {
    if (!cardId) return;
    const columnCards = cards
      .filter((card) => card.column === columnId && card.id !== cardId)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
    const lastCard = columnCards[columnCards.length - 1];
    quickUpdate(cardId, {
      column: columnId,
      order: lastCard ? (lastCard.order || 0) + 500 : 1000
    });
    setDraggingCardId(null);
  }

  const unavailable = [cardSync, settingsSync].find(sync =>
    sync.status === "loading" || sync.status === "error");
  if (unavailable && !cards.length) {
    return <main className="work-page">
      <h1>{t("Kanban")}</h1>
      <p role="status">{t(unavailable.label)}</p>
    </main>;
  }

  return (
    <main className="kanban-shell">
      <header className="kanban-topbar">
        <Link to="/equipe" className="admin-back-link" aria-label={t("Retour")}>
          <ChevronLeft aria-hidden="true" />
        </Link>

        <div className="kanban-title">
          <span className="admin-tool-icon admin-tool-icon--blue">
            <Layout aria-hidden="true" />
          </span>
          <div>
            <h1>{t("Kanban")}</h1>
            <p role="status">{cards.length} {quantity("card", cards.length)}{unavailable && " · " + unavailable.label}</p>
          </div>
        </div>

        <div className="kanban-column-stats">
          {KANBAN_COLUMNS.map((column) => (
            <span key={column.id}>
              <i className={column.className} aria-hidden="true" />
              {byColumn[column.id]?.length || 0}
            </span>
          ))}
          {overdueCount > 0 ? (
            <span className="kanban-overdue-stat">
              <AlertTriangle aria-hidden="true" />
              {overdueCount} {t("en retard")}
            </span>
          ) : null}
        </div>

        <div className="kanban-sort">
          <button
            type="button"
            className={`kanban-sort-direction ${sortDirection === "desc" ? "is-desc" : ""}`}
            onClick={() => setSortDirection((current) => current === "asc" ? "desc" : "asc")}
            aria-label={sortDirection === "asc" ? "Inverser le tri" : "Remettre le tri initial"}
            title={sortDirection === "asc" ? "Tri normal" : "Tri inversé"}
          >
            <ListFilter aria-hidden="true" />
          </button>
          <KanbanSelect label="Trier par" value={sortBy} onChange={setSortBy} options={KANBAN_SORT_OPTIONS} />
        </div>

        <button className="kanban-icon-button" type="button" disabled={settingsSync.status !== "synced"} onClick={() => setShowSettings(true)} aria-label={t("Paramètres")}>
          <Settings aria-hidden="true" />
        </button>
        <button className="admin-button admin-button--primary" type="button" onClick={() => openAdd("todo")}>
          <Plus aria-hidden="true" /> {t("Nouvelle carte")}
        </button>
      </header>

      <div className="kanban-board-scroll">
        <div className={`kanban-board ${quickEditCardId ? "has-quick-edit-open" : ""}`}>
          {KANBAN_COLUMNS.map((column) => (
            <KanbanColumn
              key={column.id}
              column={column}
              cards={byColumn[column.id] || []}
              priorities={priorities}
              tags={tags}
              onAddCard={openAdd}
              onEdit={openEdit}
              onDelete={(id) => setDeletingCard(cards.find((card) => card.id === id))}
              onQuickUpdate={quickUpdate}
              onDropCard={dropCard}
              draggingCardId={draggingCardId}
              setDraggingCardId={setDraggingCardId}
              quickEditCardId={quickEditCardId}
              onQuickEditOpenChange={handleQuickEditOpenChange}
            />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {showForm ? (
          <CardForm
            card={editingCard}
            defaultColumn={defaultColumn}
            priorities={priorities}
            tags={tags}
            onClose={() => {
              setShowForm(false);
              setEditingCard(null);
            }}
            onSave={saveCard}
          />
        ) : null}
        {showSettings ? (
          <KanbanSettings
            priorities={priorities}
            tags={tags}
            onSave={(nextPriorities, nextTags) => {
              setSettings((current) => ({
                ...current,
                priorities: nextPriorities,
                tags: nextTags
              }));
              setShowSettings(false);
            }}
            onClose={() => setShowSettings(false)}
          />
        ) : null}
        {deletingCard ? (
          <DeleteCardDialog
            card={deletingCard}
            onCancel={() => setDeletingCard(null)}
            onConfirm={confirmDeleteCard}
            isDeleting={isDeleting}
          />
        ) : null}
      </AnimatePresence>
    </main>
  );
}
