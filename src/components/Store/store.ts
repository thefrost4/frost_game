import { configureStore } from '@reduxjs/toolkit';
import userReducer from '@/components/Store/userSlice';
import roomReducer from '@/components/Store/roomSlice';
// const persistedState:RootState = localStorage.getItem('redux') ? JSON.parse(localStorage.getItem('redux')!) : {};
export const store = configureStore({
  reducer: {
    user: userReducer,
    room: roomReducer,
  },
  // preloadedState: persistedState as any,
});
store.subscribe(() => {
  localStorage.setItem('redux', JSON.stringify(store.getState()));
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
