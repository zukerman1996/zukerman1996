import React, { createContext, useContext, useReducer } from 'react'
import { Slot, EditorSettings, Template } from '../types'

// ── State ──────────────────────────────────────────────────────────────────

interface State {
  template: Template | null
  slots: Slot[]
  settings: EditorSettings
  selectedSlotId: number | null
  uploadedPhotos: string[]   // unassigned uploaded photos (data URLs)
  undoStack: Slot[][]
}

// ── Actions ────────────────────────────────────────────────────────────────

type Action =
  | { type: 'INIT_TEMPLATE'; template: Template }
  | { type: 'SET_SLOT_PHOTO'; slotId: number; photoUrl: string }
  | { type: 'UPDATE_SLOT'; slotId: number; changes: Partial<Slot> }
  | { type: 'REMOVE_SLOT_PHOTO'; slotId: number }
  | { type: 'SELECT_SLOT'; id: number | null }
  | { type: 'UPDATE_SETTINGS'; changes: Partial<EditorSettings> }
  | { type: 'ADD_PHOTOS'; photos: string[] }
  | { type: 'FILL_ALL_SLOTS' }
  | { type: 'CLEAR_ALL_PHOTOS' }
  | { type: 'FILL_ALL_WITH_SAME'; photoUrl: string }
  | { type: 'UNDO' }

// ── Helpers ────────────────────────────────────────────────────────────────

export function createDefaultSlot(id: number): Slot {
  return {
    id,
    photoUrl: null,
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    rotation: 0,
    text: '',
    textColor: '#ffffff',
    textSize: 14,
    textPosition: 'bottom',
    brightness: 100,
    contrast: 100,
  }
}

function createSlots(count: number): Slot[] {
  return Array.from({ length: count }, (_, i) => createDefaultSlot(i + 1))
}

const defaultSettings: EditorSettings = {
  printSize: 'letter',
  dpi: 300,
  cutGuide: 'scissors',
  lineColor: '#333333',
  borderColor: '#ffffff',
  outerTrimLine: true,
}

const initialState: State = {
  template: null,
  slots: [],
  settings: defaultSettings,
  selectedSlotId: null,
  uploadedPhotos: [],
  undoStack: [],
}

// ── Reducer ────────────────────────────────────────────────────────────────

function pushUndo(state: State): Slot[][] {
  return [...state.undoStack.slice(-19), JSON.parse(JSON.stringify(state.slots))]
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'INIT_TEMPLATE': {
      const count = action.template.cols * action.template.rows
      return {
        ...state,
        template: action.template,
        slots: createSlots(count),
        selectedSlotId: null,
        uploadedPhotos: [],
        undoStack: [],
      }
    }

    case 'SET_SLOT_PHOTO': {
      const newSlots = state.slots.map(s =>
        s.id === action.slotId ? { ...s, photoUrl: action.photoUrl } : s
      )
      return { ...state, slots: newSlots, undoStack: pushUndo(state) }
    }

    case 'UPDATE_SLOT': {
      const newSlots = state.slots.map(s =>
        s.id === action.slotId ? { ...s, ...action.changes } : s
      )
      return { ...state, slots: newSlots }
    }

    case 'REMOVE_SLOT_PHOTO': {
      const newSlots = state.slots.map(s =>
        s.id === action.slotId ? createDefaultSlot(s.id) : s
      )
      return { ...state, slots: newSlots, undoStack: pushUndo(state) }
    }

    case 'SELECT_SLOT':
      return { ...state, selectedSlotId: action.id }

    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.changes } }

    case 'ADD_PHOTOS':
      return { ...state, uploadedPhotos: [...state.uploadedPhotos, ...action.photos] }

    case 'FILL_ALL_SLOTS': {
      let photoIndex = 0
      const photos = state.uploadedPhotos
      const newSlots = state.slots.map(s => {
        if (!s.photoUrl && photoIndex < photos.length) {
          return { ...s, photoUrl: photos[photoIndex++] }
        }
        return s
      })
      return { ...state, slots: newSlots, undoStack: pushUndo(state) }
    }

    case 'CLEAR_ALL_PHOTOS': {
      return {
        ...state,
        slots: state.slots.map(s => createDefaultSlot(s.id)),
        undoStack: pushUndo(state),
      }
    }

    case 'FILL_ALL_WITH_SAME': {
      const newSlots = state.slots.map(s => ({ ...s, photoUrl: action.photoUrl }))
      return { ...state, slots: newSlots, undoStack: pushUndo(state) }
    }

    case 'UNDO': {
      if (state.undoStack.length === 0) return state
      const prev = state.undoStack[state.undoStack.length - 1]
      return {
        ...state,
        slots: prev,
        undoStack: state.undoStack.slice(0, -1),
      }
    }

    default:
      return state
  }
}

// ── Context ────────────────────────────────────────────────────────────────

interface CtxValue {
  state: State
  dispatch: React.Dispatch<Action>
}

const EditorContext = createContext<CtxValue | null>(null)

export function EditorProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  return (
    <EditorContext.Provider value={{ state, dispatch }}>
      {children}
    </EditorContext.Provider>
  )
}

export function useEditor() {
  const ctx = useContext(EditorContext)
  if (!ctx) throw new Error('useEditor must be used inside <EditorProvider>')
  return ctx
}
