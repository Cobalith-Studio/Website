import { useEffect, useRef, useState } from "react";
import {
  deleteAdminRecord,
  fetchAdminCollection,
  fetchAdminRecord,
  saveAdminCollection,
  saveAdminRecord
} from "./adminCloudStorage";
import { DEFAULT_KANBAN_SETTINGS } from "../components/kanban/kanbanConfig";

const DEFAULT_ADMIN_PREFERENCES = {
  id: "default",
  targetPhase: "vertical_slice"
};

function createSyncState(status, label) {
  return { status, label };
}

function useCloudCollection(collection, autoSave = true) {
  const [records, setRecords] = useState([]);
  const [isCloudReady, setIsCloudReady] = useState(false);
  const [syncState, setSyncState] = useState(createSyncState("loading", "Chargement…"));
  const didHydrateCloud = useRef(false);

  useEffect(() => {
    let isMounted = true;

    async function hydrateCloudRecords() {
      const result = await fetchAdminCollection(collection);

      if (!isMounted) return;

      if (result.ok) {
        didHydrateCloud.current = true;
        setRecords(result.records);
      }

      setIsCloudReady(result.ok);
      setSyncState(result.ok
        ? createSyncState("synced", "Synchronisé")
        : createSyncState("error", "Synchronisation indisponible"));
    }

    hydrateCloudRecords();

    return () => {
      isMounted = false;
    };
  }, [collection]);

  useEffect(() => {
    if (!isCloudReady || !autoSave) return;
    if (didHydrateCloud.current) {
      didHydrateCloud.current = false;
      return;
    }

    let isCurrent = true;
    setSyncState(createSyncState("saving", "Sauvegarde…"));
    saveAdminCollection(collection, records).then((result) => {
      if (!isCurrent) return;
      setSyncState(result.ok
        ? createSyncState("synced", "Synchronisé")
        : createSyncState("error", "Échec de la sauvegarde"));
    });

    return () => {
      isCurrent = false;
    };
  }, [collection, records, isCloudReady, autoSave]);

  return [records, setRecords, syncState];
}

// Assets and expenses are independent records. Wait for the write before changing the
// visible list, and never write every other row when one record changes.
function useRecordList(collection) {
  const [records, setRecords, sync] = useCloudCollection(collection, false);
  async function put(record) {
    try {
      const result = await saveAdminRecord(collection, record);
      if (!result.ok) return false;
      setRecords(list => list.some(item => item.id === record.id)
        ? list.map(item => item.id === record.id ? record : item)
        : [record, ...list]);
      return true;
    } catch { return false; }
  }
  async function remove(id) {
    try {
      const result = await deleteAdminRecord(collection, id);
      if (!result.ok) return false;
      setRecords(list => list.filter(item => item.id !== id));
      return true;
    } catch { return false; }
  }
  return [records, {put, remove}, sync];
}

export function useStoredAssets() {
  return useRecordList("assets");
}

export function useStoredNotes() {
  return useCloudCollection("notes");
}

export function useDeleteStoredNote() {
  return (id) => deleteAdminRecord("notes", id);
}

export function useStoredKanbanCards() {
  return useCloudCollection("kanban_cards");
}

export function useDeleteStoredKanbanCard() {
  return (id) => deleteAdminRecord("kanban_cards", id);
}

export function useStoredBudgetEntries() {
  return useRecordList("budget_entries");
}

export function useStoredKanbanSettings() {
  const [settings, setSettings] = useState(DEFAULT_KANBAN_SETTINGS);
  const [isCloudReady, setIsCloudReady] = useState(false);
  const [syncState, setSyncState] = useState(createSyncState("loading", "Chargement…"));
  const didHydrateCloud = useRef(false);

  useEffect(() => {
    let isMounted = true;

    async function hydrateCloudSettings() {
      const result = await fetchAdminRecord("kanban_settings", "default");

      if (!isMounted) return;

      if (result.ok) {
        didHydrateCloud.current = true;
        setSettings(result.record ? {
          ...DEFAULT_KANBAN_SETTINGS,
          ...result.record,
          priorities: result.record.priorities?.length ? result.record.priorities : DEFAULT_KANBAN_SETTINGS.priorities,
          tags: result.record.tags?.length ? result.record.tags : DEFAULT_KANBAN_SETTINGS.tags
        } : DEFAULT_KANBAN_SETTINGS);
      }

      setIsCloudReady(result.ok);
      setSyncState(result.ok
        ? createSyncState("synced", "Synchronisé")
        : createSyncState("error", "Synchronisation indisponible"));
    }

    hydrateCloudSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isCloudReady) return;
    if (didHydrateCloud.current) {
      didHydrateCloud.current = false;
      return;
    }

    let isCurrent = true;
    setSyncState(createSyncState("saving", "Sauvegarde…"));
    saveAdminRecord("kanban_settings", { ...settings, id: "default" }).then((result) => {
      if (!isCurrent) return;
      setSyncState(result.ok
        ? createSyncState("synced", "Synchronisé")
        : createSyncState("error", "Échec de la sauvegarde"));
    });

    return () => {
      isCurrent = false;
    };
  }, [settings, isCloudReady]);

  return [settings, setSettings, syncState];
}

export function useStoredAdminPreferences() {
  const [preferences, setPreferences] = useState(DEFAULT_ADMIN_PREFERENCES);
  const [isCloudReady, setIsCloudReady] = useState(false);
  const [syncState, setSyncState] = useState(createSyncState("loading", "Chargement…"));
  const didHydrateCloud = useRef(false);

  useEffect(() => {
    let isMounted = true;

    async function hydrateCloudPreferences() {
      const result = await fetchAdminRecord("admin_preferences", "default");

      if (!isMounted) return;

      if (result.ok) {
        didHydrateCloud.current = true;
        setPreferences(result.record ? { ...DEFAULT_ADMIN_PREFERENCES, ...result.record } : DEFAULT_ADMIN_PREFERENCES);
      }

      setIsCloudReady(result.ok);
      setSyncState(result.ok
        ? createSyncState("synced", "Synchronisé")
        : createSyncState("error", "Synchronisation indisponible"));
    }

    hydrateCloudPreferences();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isCloudReady) return;
    if (didHydrateCloud.current) {
      didHydrateCloud.current = false;
      return;
    }

    let isCurrent = true;
    setSyncState(createSyncState("saving", "Sauvegarde…"));
    saveAdminRecord("admin_preferences", { ...preferences, id: "default" }).then((result) => {
      if (!isCurrent) return;
      setSyncState(result.ok
        ? createSyncState("synced", "Synchronisé")
        : createSyncState("error", "Échec de la sauvegarde"));
    });

    return () => {
      isCurrent = false;
    };
  }, [preferences, isCloudReady]);

  return [preferences, setPreferences, syncState];
}
