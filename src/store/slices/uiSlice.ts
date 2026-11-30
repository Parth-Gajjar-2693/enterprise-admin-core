import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface UIState {
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  pageTitle: string;
  breadcrumbs: BreadcrumbItem[];
  activeModal: string | null;
  modalPayload: unknown;
  activeDrawer: string | null;
  drawerPayload: unknown;
}

const initialState: UIState = {
  sidebarCollapsed: false,
  mobileSidebarOpen: false,
  pageTitle: 'Dashboard',
  breadcrumbs: [{ label: 'Home', href: '/' }],
  activeModal: null,
  modalPayload: null,
  activeDrawer: null,
  drawerPayload: null,
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
      state.sidebarCollapsed = action.payload;
    },
    toggleMobileSidebar: (state) => {
      state.mobileSidebarOpen = !state.mobileSidebarOpen;
    },
    setMobileSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.mobileSidebarOpen = action.payload;
    },
    setPageHeader: (
      state,
      action: PayloadAction<{ title: string; breadcrumbs?: BreadcrumbItem[] }>
    ) => {
      state.pageTitle = action.payload.title;
      if (action.payload.breadcrumbs) {
        state.breadcrumbs = action.payload.breadcrumbs;
      }
    },
    openModal: (
      state,
      action: PayloadAction<{ modalId: string; payload?: unknown }>
    ) => {
      state.activeModal = action.payload.modalId;
      state.modalPayload = action.payload.payload ?? null;
    },
    closeModal: (state) => {
      state.activeModal = null;
      state.modalPayload = null;
    },
    openDrawer: (
      state,
      action: PayloadAction<{ drawerId: string; payload?: unknown }>
    ) => {
      state.activeDrawer = action.payload.drawerId;
      state.drawerPayload = action.payload.payload ?? null;
    },
    closeDrawer: (state) => {
      state.activeDrawer = null;
      state.drawerPayload = null;
    },
  },
});

export const {
  toggleSidebar,
  setSidebarCollapsed,
  toggleMobileSidebar,
  setMobileSidebarOpen,
  setPageHeader,
  openModal,
  closeModal,
  openDrawer,
  closeDrawer,
} = uiSlice.actions;

export default uiSlice.reducer;
