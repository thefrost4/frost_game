import { createSlice } from '@reduxjs/toolkit';
import { type PayloadAction } from '@reduxjs/toolkit';

const roomId = '';
const otherPlayer: string[] = [];
const room: { roomId: string; otherPlayer: string[] } = localStorage.getItem('redux') ? JSON.parse(localStorage.getItem('redux')!).room : null;
export const roomSlice = createSlice({
  name: 'room',
  initialState: room ? room : { roomId, otherPlayer },
  reducers: {
    initiateRoomId: (state, action: PayloadAction<string>) => {
      state.roomId = action.payload;
    },
    initiateOtherPlayer: (state, action: PayloadAction<Array<string>>) => {
      state.otherPlayer = action.payload;
    },
    addOtherPlayer: (state, action: PayloadAction<string>) => {
      state.otherPlayer = state.otherPlayer.concat(action.payload);
    },
    removeOtherPlayer: (state, action: PayloadAction<string>) => {
      state.otherPlayer = state.otherPlayer.filter((i) => i !== action.payload);
    },
  },
});
export const { initiateRoomId, initiateOtherPlayer, addOtherPlayer, removeOtherPlayer } = roomSlice.actions;
export default roomSlice.reducer;
