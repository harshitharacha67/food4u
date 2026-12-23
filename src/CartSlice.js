import { createSlice } from '@reduxjs/toolkit';

function loadCart() {
  try { return JSON.parse(localStorage.getItem('food4u_cart') || '[]'); }
  catch { return []; }
}

const cartSlice = createSlice({
  name: 'cart',
  initialState: loadCart(),
  reducers: {
    addToCart: (state, action) => {
      const item = state.find((product) => product.id === action.payload.id && product.category === action.payload.category);
      if (item) item.quantity += 1;
      else state.push({ ...action.payload, quantity: 1 });
    },
    removeFromCart: (state, action) => state.filter((item) => !(item.id === action.payload.id && item.category === action.payload.category)),
    decreaseQuantity: (state, action) => {
      const item = state.find((product) => product.id === action.payload.id && product.category === action.payload.category);
      if (item && item.quantity > 1) item.quantity -= 1;
      else return state.filter((product) => !(product.id === action.payload.id && product.category === action.payload.category));
    },
    clearCart: () => []
  }
});

export const { addToCart, removeFromCart, decreaseQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
