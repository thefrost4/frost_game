import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

const name = localStorage.getItem('user_name');
const user: { name: string } = localStorage.getItem('redux') ? JSON.parse(localStorage.getItem('redux')!).user : null;
export const userSlice = createSlice({
  name: 'user',
  initialState: user ? user : { name: name },
  reducers: {
    initiateUser: (state, action: PayloadAction<string>) => {
      state.name = action.payload;
      localStorage.setItem('user_name', action.payload);
    },
  },
});

export const { initiateUser } = userSlice.actions;

export default userSlice.reducer;

// export const pokerSlice = createSlice({
//   name: 'poker',
//   initialState: { name: '' },
//   reducers: {
//     initiate: (state,action:PayloadAction<string>) => {
//       state.name=action.payload
//     },
//   },
// });

/*
import {createSlice} from "@reduxjs/toolkit";
import type {PayloadAction} from "@reduxjs/toolkit"
export const userSlice = createSlice({
  name:'user',
  initialState,
  reducers:{
    change: (state)=>{
    state.value +=1;
    }
  }
}) 
export const {change}  = userSlice.actions
export default userSlice.reducer
*/
