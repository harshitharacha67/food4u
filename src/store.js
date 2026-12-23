import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './CartSlice.js';

const store = configureStore({ reducer: { cart: cartReducer } });
store.subscribe(() => localStorage.setItem('food4u_cart', JSON.stringify(store.getState().cart)));
export default store;
