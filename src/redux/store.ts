import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { astronApi } from '../server/client';

export const store = configureStore({
  reducer: {
    [astronApi.reducerPath]: astronApi.reducer,
  },
  middleware: (getDefault) => getDefault().concat(astronApi.middleware),
});
setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

/* Legacy aliases — pages typed against the old content slice.
   The canonical definitions live in src/types/api.ts (mirrors the backend types/index.ts). */
export type Job = import('../types/api').Job;
export type Application = import('../types/api').Application;
export type ApplicationStatus = import('../types/api').ApplicationStatus;
export type ContactMessage = import('../types/api').ContactMessage;
export type Activity = import('../types/api').Activity;
export type ActivityStatus = import('../types/api').ActivityStatus;