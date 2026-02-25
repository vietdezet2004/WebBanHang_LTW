import api from './api';

export const addProductToCart = cartHelp => {
  return api.post('/cart/addproduct', cartHelp);
};

export const getCartByUser = () => {
  return api.get('/cart/0');
};

export const removeItemFromCart = productId => {
  return api.delete(`/cart/product/${productId}`);
};

export const updateCartQuantity = (productId, quantity) => {
  return api.put('/cart/updatequantity', null, {
    params: { productId, quantity }
  });
};
